import { randomUUID } from "crypto";
import { putItem, getItem, scanTable, updateItem, queryByGSI, queryTable } from "./dynamodb";
import { FINAL_TABLES, User, Scan, Questions, Answers, Summary, ScanLog, DashboardAnalysis, getS3PathForAnswer } from "./final-schema";
import { storeAnswerInS3, getAnswerFromS3, storeBatchAnswersInS3 } from "./s3-service";
import * as bcrypt from "bcryptjs";

class FinalStorage {
  // ========================================
  // USER OPERATIONS
  // ========================================
  
  async createUser(email: string, password: string, name: string): Promise<User> {
    const userUuid = randomUUID();
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user: User = {
      userUuid,
      email,
      password: hashedPassword,
      name,
      createdAt: new Date().toISOString(),
      plan: "free",
      totalScans: 0,
    };
    
    await putItem(FINAL_TABLES.USERS, user);
    return user;
  }
  
  async getUserByEmail(email: string): Promise<User | null> {
    const users = await queryByGSI(FINAL_TABLES.USERS, "EmailIndex", "email", email);
    return users.length > 0 ? (users[0] as User) : null;
  }
  
  async getUser(userUuid: string): Promise<User | null> {
    const user = await getItem(FINAL_TABLES.USERS, { userUuid });
    return user as User | null;
  }
  
  async incrementUserScans(userUuid: string): Promise<void> {
    const user = await this.getUser(userUuid);
    if (user) {
      await updateItem(
        FINAL_TABLES.USERS,
        { userUuid },
        "SET totalScans = :totalScans",
        { ":totalScans": (user.totalScans || 0) + 1 }
      );
    }
  }
  
  // ========================================
  // SCAN OPERATIONS
  // ========================================
  
  async createScan(
    userUuid: string,
    brandName: string,
    websiteUrl: string,
    category?: string
  ): Promise<Scan> {
    const scanUuid = randomUUID();
    
    const scan: Scan = {
      scanUuid,
      userUuid,
      brandName,
      websiteUrl,
      category,
      startedAt: new Date().toISOString(),
      totalQuestions: 100,
      modelUsed: ["gpt", "gemini"],
      status: "processing",
      progress: 0,
      currentStage: "Initializing...",
    };
    
    await putItem(FINAL_TABLES.SCANS, scan);
    await this.incrementUserScans(userUuid);
    
    return scan;
  }
  
  async getScan(scanUuid: string): Promise<Scan | null> {
    const scan = await getItem(FINAL_TABLES.SCANS, { scanUuid });
    return scan as Scan | null;
  }
  
  async getUserScans(userUuid: string): Promise<Scan[]> {
    const scans = await queryByGSI(FINAL_TABLES.SCANS, "UserIndex", "userUuid", userUuid);
    return scans as Scan[];
  }
  
  async updateScanStatus(
    scanUuid: string,
    status: "completed" | "processing" | "failed" | "completed_with_errors",
    progress?: number,
    currentStage?: string
  ): Promise<void> {
    const updateExpr: string[] = ["SET #status = :status"];
    const exprAttrNames: Record<string, string> = { "#status": "status" };
    const exprAttrValues: Record<string, any> = { ":status": status };
    
    if (progress !== undefined) {
      updateExpr.push("progress = :progress");
      exprAttrValues[":progress"] = progress;
    }
    
    if (currentStage !== undefined) {
      updateExpr.push("currentStage = :currentStage");
      exprAttrValues[":currentStage"] = currentStage;
    }
    
    if (status === "completed" || status === "completed_with_errors") {
      updateExpr.push("completedAt = :completedAt");
      exprAttrValues[":completedAt"] = new Date().toISOString();
    }
    
    await updateItem(
      FINAL_TABLES.SCANS,
      { scanUuid },
      updateExpr.join(", "),
      exprAttrValues,
      exprAttrNames
    );
  }
  
  // ========================================
  // SUMMARY OPERATIONS
  // ========================================
  
  async createSummary(
    scanUuid: string,
    userUuid: string,
    websiteUrl: string,
    brandName: string,
    summaryData: Partial<Omit<Summary, "scanUuid" | "userUuid" | "websiteUrl" | "brandName" | "createdAt">>
  ): Promise<Summary> {
    const summary: Summary = {
      scanUuid,
      userUuid,
      websiteUrl,
      brandName,
      brandWebsite: websiteUrl,
      ...summaryData,
      createdAt: new Date().toISOString(),
    };
    
    await putItem(FINAL_TABLES.SUMMARY, summary);
    return summary;
  }
  
  async getSummary(scanUuid: string): Promise<Summary | null> {
    const summary = await getItem(FINAL_TABLES.SUMMARY, { scanUuid });
    return summary as Summary | null;
  }
  
  async updateSummary(
    scanUuid: string,
    updates: Partial<Omit<Summary, "scanUuid" | "userUuid" | "createdAt">>
  ): Promise<void> {
    const updateExprs: string[] = [];
    const exprAttrValues: Record<string, any> = {};
    const exprAttrNames: Record<string, string> = {};
    
    let nameCounter = 0;
    Object.entries(updates).forEach(([key, value]) => {
      const attrName = `#attr${nameCounter++}`;
      updateExprs.push(`${attrName} = :${key}`);
      exprAttrNames[attrName] = key;
      exprAttrValues[`:${key}`] = value;
    });
    
    if (updateExprs.length > 0) {
      await updateItem(
        FINAL_TABLES.SUMMARY,
        { scanUuid },
        `SET ${updateExprs.join(", ")}`,
        exprAttrValues,
        exprAttrNames
      );
    }
  }
  
  // ========================================
  // QUESTIONS OPERATIONS
  // ========================================
  
  async createQuestions(
    scanUuid: string,
    userUuid: string,
    questions: Array<{ qid: number; category: string; text: string }>
  ): Promise<Questions> {
    const questionsRecord: Questions = {
      scanUuid,
      userUuid,
      questions,
      createdAt: new Date().toISOString(),
    };
    
    await putItem(FINAL_TABLES.QUESTIONS, questionsRecord);
    return questionsRecord;
  }
  
  async getQuestions(scanUuid: string): Promise<Questions | null> {
    const questions = await getItem(FINAL_TABLES.QUESTIONS, { scanUuid });
    return questions as Questions | null;
  }
  
  // ========================================
  // ANSWERS OPERATIONS (with S3 integration)
  // ========================================
  
  async initializeAnswers(scanUuid: string, userUuid: string): Promise<Answers> {
    const answers: Answers = {
      scanUuid,
      userUuid,
      chatgpt: {},
      gemini: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await putItem(FINAL_TABLES.ANSWERS, answers);
    return answers;
  }
  
  async storeAnswer(
    scanUuid: string,
    userUuid: string,
    questionNumber: number,
    model: "chat-gpt" | "gemini",
    answerText: string,
    metadata: {
      brandMentioned: boolean;
      brandRank: number | null;
      competitors: Array<{ name: string; rank: number }>;
      sentiment: string;
    }
  ): Promise<void> {
    // Store full answer text in S3
    const s3Path = await storeAnswerInS3(userUuid, scanUuid, model, questionNumber, answerText);
    
    // Update DynamoDB with S3 path and metadata
    const modelField = model === "chat-gpt" ? "chatgpt" : "gemini";
    
    await updateItem(
      FINAL_TABLES.ANSWERS,
      { scanUuid },
      `SET ${modelField}.#qid = :answer, updatedAt = :updatedAt`,
      {
        ":answer": {
          s3Path,
          ...metadata,
        },
        ":updatedAt": new Date().toISOString(),
      },
      {
        "#qid": questionNumber.toString(),
      }
    );
  }
  
  // ========================================
  // OPTIMIZATION: Batch Answer Storage
  // ========================================
  
  async storeBatchAnswers(
    scanUuid: string,
    userUuid: string,
    model: "chat-gpt" | "gemini",
    categoryName: string,
    answers: Array<{
      qid: number;
      fullResponse: string;
      brandMentioned: boolean;
      brandRank: number | null;
      competitors: Array<{ name: string; rank: number }>;
      sentiment: string;
    }>
  ): Promise<void> {
    // Store all answers in a single S3 file
    // Replace both spaces AND slashes with hyphens to avoid S3 treating "/" as folder separator
    const s3Path = `${userUuid}/${scanUuid}/${model}/${categoryName.replace(/[\s/]+/g, "-").toLowerCase()}.json`;
    const answersData: Record<string, any> = {};
    
    answers.forEach(answer => {
      answersData[answer.qid.toString()] = {
        fullResponse: answer.fullResponse,
        brandMentioned: answer.brandMentioned,
        brandRank: answer.brandRank,
        competitors: answer.competitors,
        sentiment: answer.sentiment,
      };
    });
    
    // Upload to S3
    await storeBatchAnswersInS3(s3Path, answersData);
    
    // Build DynamoDB update expression for all answers in this batch
    const modelField = model === "chat-gpt" ? "chatgpt" : "gemini";
    const exprAttrValues: Record<string, any> = {};
    const exprAttrNames: Record<string, string> = {};
    const updates: string[] = [];
    
    answers.forEach((answer, idx) => {
      const attrName = `#qid${idx}`;
      exprAttrNames[attrName] = answer.qid.toString();
      exprAttrValues[`:answer${idx}`] = {
        s3Path, // Same file for all answers in category
        s3Key: answer.qid.toString(), // Key within the JSON file
        brandMentioned: answer.brandMentioned,
        brandRank: answer.brandRank,
        competitors: answer.competitors,
        sentiment: answer.sentiment,
      };
      updates.push(`${modelField}.${attrName} = :answer${idx}`);
    });
    
    exprAttrValues[":updatedAt"] = new Date().toISOString();
    updates.push("updatedAt = :updatedAt");
    
    await updateItem(
      FINAL_TABLES.ANSWERS,
      { scanUuid },
      `SET ${updates.join(", ")}`,
      exprAttrValues,
      exprAttrNames
    );
  }
  
  async getAnswers(scanUuid: string): Promise<Answers | null> {
    const answers = await getItem(FINAL_TABLES.ANSWERS, { scanUuid });
    return answers as Answers | null;
  }
  
  async getFullAnswer(scanUuid: string, questionNumber: number, model: "chatgpt" | "gemini"): Promise<string | null> {
    const answers = await this.getAnswers(scanUuid);
    if (!answers) return null;
    
    const answerMetadata = answers[model][questionNumber.toString()] as any;
    if (!answerMetadata) return null;
    
    try {
      const fullText = await getAnswerFromS3(answerMetadata.s3Path);
      
      // Check if it's a JSON file (batched answers)
      if (answerMetadata.s3Path.endsWith('.json') && answerMetadata.s3Key) {
        const batchData = JSON.parse(fullText);
        return batchData[answerMetadata.s3Key]?.fullResponse || null;
      }
      
      // Otherwise it's a text file (legacy single answer)
      return fullText;
    } catch (error) {
      console.error(`Error fetching answer from S3: ${answerMetadata.s3Path}`, error);
      return null;
    }
  }
  
  async initializeAnalysis(scanId: string): Promise<void> {
    try {
      await putItem("lambda_answer_analysis", {
        scanId,
        chatgpt: {},
        gemini: {},
        lambdaStatus: {
          lambda0: "pending",
          lambda1: "pending",
          lambda2: "pending",
          lambda3: "pending",
          lambda4: "pending",
        },
        status: "processing",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error(`Error initializing analysis for ${scanId}:`, error);
      throw error;
    }
  }
  
  async getAnalysis(scanId: string): Promise<any | null> {
    try {
      const analysis = await getItem("lambda_answer_analysis", { scanId });
      return analysis;
    } catch (error) {
      console.error(`Error fetching analysis for ${scanId}:`, error);
      return null;
    }
  }
  
  async getLambdaAnalysisFromS3(userId: string, scanId: string): Promise<any> {
    try {
      const combinedAnalysis = {
        chatgpt: {} as Record<string, any>,
        gemini: {} as Record<string, any>,
      };
      
      // Fetch all 5 lambda JSON files
      for (let i = 0; i < 5; i++) {
        const s3Path = `${userId}/${scanId}/analysis/lambda${i}.json`;
        
        try {
          const jsonContent = await getAnswerFromS3(s3Path);
          const lambdaData = JSON.parse(jsonContent);
          
          // Merge chatgpt results
          if (lambdaData.chatgpt) {
            Object.assign(combinedAnalysis.chatgpt, lambdaData.chatgpt);
          }
          
          // Merge gemini results
          if (lambdaData.gemini) {
            Object.assign(combinedAnalysis.gemini, lambdaData.gemini);
          }
        } catch (error) {
          console.error(`Error fetching lambda${i}.json:`, error);
          // Continue with other files even if one fails
        }
      }
      
      return combinedAnalysis;
    } catch (error) {
      console.error(`Error fetching Lambda analysis from S3:`, error);
      return { chatgpt: {}, gemini: {} };
    }
  }
  
  // ========================================
  // SCAN LOGS OPERATIONS
  // ========================================
  
  async appendLog(
    scanUuid: string,
    stage: string,
    message: string,
    error: boolean = false
  ): Promise<void> {
    const timestamp = new Date().toISOString();
    const logId = `${scanUuid}-${Date.now()}`;
    
    const log: ScanLog = {
      scanUuid,
      timestamp,
      logId,
      stage,
      message,
      error,
    };
    
    await putItem(FINAL_TABLES.SCAN_LOGS, log);
  }
  
  async getScanLogs(scanUuid: string): Promise<ScanLog[]> {
    try {
      // Query logs for this scan, sorted by timestamp descending (most recent first)
      const logs = await scanTable(FINAL_TABLES.SCAN_LOGS);
      const scanLogs = logs.filter((log: any) => log.scanUuid === scanUuid);
      // Sort by timestamp descending
      scanLogs.sort((a: any, b: any) => b.timestamp.localeCompare(a.timestamp));
      return scanLogs as ScanLog[];
    } catch (error) {
      console.error(`Error fetching logs for ${scanUuid}:`, error);
      return [];
    }
  }
  
  // ========================================
  // DASHBOARD ANALYSIS OPERATIONS
  // ========================================
  
  async getDashboardAnalysis(userUuid: string, brandName: string): Promise<DashboardAnalysis | null> {
    const analysis = await getItem(FINAL_TABLES.DASHBOARD_ANALYSIS, { userUuid, brandName });
    return analysis as DashboardAnalysis | null;
  }
  
  async getAllDashboardBrands(userUuid: string): Promise<DashboardAnalysis[]> {
    const brands = await queryTable(
      FINAL_TABLES.DASHBOARD_ANALYSIS,
      "userUuid = :userUuid",
      { ":userUuid": userUuid }
    );
    return brands as DashboardAnalysis[];
  }
  
  // ========================================
  // RECOMMENDATIONS OPERATIONS
  // ========================================
  
  async getRecommendations(userUuid: string, scanUuid: string): Promise<any | null> {
    const recommendations = await getItem(FINAL_TABLES.RECOMMENDATIONS, { userUuid, scanUuid });
    return recommendations;
  }
  
  async getUserRecommendations(userUuid: string): Promise<any[]> {
    const recommendations = await queryTable(
      FINAL_TABLES.RECOMMENDATIONS,
      "userUuid = :userUuid",
      { ":userUuid": userUuid }
    );
    return recommendations;
  }
}

// Export singleton instance
export const finalStorage = new FinalStorage();
