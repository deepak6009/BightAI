import type { Express } from "express";
import { createServer, type Server } from "http";
import { finalStorage } from "./lib/final-storage";
import { getItem } from "./lib/dynamodb";
import { scrapeWebsite } from "./lib/scraper";
import { detectIndustry, generateQueries, generateWebsiteSummary, testQueryWithOpenAI, testQueryWithGemini, testBatchQueriesWithOpenAI, testBatchQueriesWithGemini } from "./lib/ai-services";
import * as bcrypt from "bcryptjs";

export async function registerRoutes(app: Express): Promise<Server> {
  // ========================================
  // AUTH ROUTES
  // ========================================
  
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password, name } = req.body;
      
      if (!email || !password || !name) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const existingUser = await finalStorage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }
      
      const user = await finalStorage.createUser(email, password, name);
      
      return res.json({
        userId: user.userUuid,
        email: user.email,
        name: user.name,
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      return res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Missing email or password" });
      }
      
      const user = await finalStorage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      return res.json({
        userId: user.userUuid,
        email: user.email,
        name: user.name,
      });
    } catch (error: any) {
      console.error("Login error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  // ========================================
  // WEBSITE & SCAN ROUTES
  // ========================================
  
  // Step 1: Extract website info (scraping + industry detection only)
  app.post("/api/websites/extract", async (req, res) => {
    try {
      const { companyName, websiteUrl } = req.body;
      
      if (!websiteUrl) {
        return res.status(400).json({ error: "Missing websiteUrl" });
      }
      
      console.log(`\n=== EXTRACTING: ${companyName || websiteUrl} ===`);
      
      const scrapedData = await scrapeWebsite(websiteUrl);
      const actualCompanyName = companyName || scrapedData.title.split(/[-|]/)[0].trim() || "Company";
      const industryData = await detectIndustry(scrapedData, actualCompanyName);
      const summary = await generateWebsiteSummary(scrapedData, actualCompanyName, industryData, websiteUrl);
      
      // IMPORTANT: Always use the user-provided company name as the brand name, not AI-generated name
      const userProvidedBrandName = companyName || actualCompanyName;
      
      return res.json({
        brandName: userProvidedBrandName,
        brandWebsite: summary.brandWebsite,
        category: summary.category,
        summary: summary.brandSummary,
        productsOrModels: summary.productsOrModels,
        coreServices: summary.coreServices,
        targetAudience: summary.targetAudience,
        uniqueSellingPoints: summary.uniqueSellingPoints,
        pricing: summary.priceAndSpecifications,
        specifications: summary.extraInfo,
        industry: industryData.primaryIndustry,
        subIndustries: industryData.subIndustries,
        competitors: industryData.competitors,
      });
    } catch (error: any) {
      console.error("Website extraction error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  // Step 2: Analyze website (generate questions after user verifies extraction)
  app.post("/api/websites/analyze", async (req, res) => {
    try {
      const { userId, companyName, websiteUrl, extractedData } = req.body;
      
      if (!userId || !websiteUrl) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      console.log(`\n🚀 Analyzing website for ${websiteUrl}...\n`);
      
      let summary: any;
      let industryData: any;
      let scrapedData: any = null;
      
      if (extractedData) {
        // Use pre-extracted data from Step 1
        console.log("Using pre-extracted data from verification step");
        
        // IMPORTANT: Always prioritize user-provided company name over scraped/AI-generated names
        const userBrandName = companyName || extractedData.brandName;
        
        industryData = {
          primaryIndustry: extractedData.industry,
          subIndustries: extractedData.subIndustries,
          competitors: extractedData.competitors,
        };
        summary = {
          brandName: userBrandName,
          brandWebsite: extractedData.brandWebsite || websiteUrl,
          category: extractedData.category,
          brandSummary: extractedData.summary,
          productsOrModels: extractedData.productsOrModels || [],
          coreServices: extractedData.coreServices || [],
          targetAudience: extractedData.targetAudience,
          uniqueSellingPoints: extractedData.uniqueSellingPoints || [],
          priceAndSpecifications: extractedData.pricing,
          extraInfo: extractedData.specifications,
          industry: extractedData.industry,
          subIndustries: extractedData.subIndustries,
          competitors: extractedData.competitors,
        };
        // For scraped data, use minimal info from extracted data
        scrapedData = {
          title: userBrandName || "",
          metaDescription: extractedData.summary || "",
          keywords: [],
          content: extractedData.summary || "",
        };
      } else {
        // Extract from scratch if no data provided
        console.log("No pre-extracted data, scraping from scratch...");
        scrapedData = await scrapeWebsite(websiteUrl);
        const actualCompanyName = companyName || scrapedData.title.split(/[-|]/)[0].trim() || "Company";
        industryData = await detectIndustry(scrapedData, actualCompanyName);
        summary = await generateWebsiteSummary(scrapedData, actualCompanyName, industryData, websiteUrl);
        
        // IMPORTANT: Override AI-generated brand name with user input if provided
        if (companyName) {
          summary.brandName = companyName;
        }
      }
      
      // Step 4: Generate questions
      console.log("💡 Step 4: Generating brand-agnostic test questions...");
      const queriesData = await generateQueries(summary, summary.brandName);
      console.log(`✓ Generated ${queriesData.allQuestions.length} questions`);
      
      // Step 5: Create scan
      const scan = await finalStorage.createScan(
        userId,
        summary.brandName,
        websiteUrl,
        summary.industry
      );
      console.log(`✓ Scan created: ${scan.scanUuid}`);
      
      // Step 6: Create summary record
      await finalStorage.createSummary(
        scan.scanUuid,
        userId,
        websiteUrl,
        summary.brandName,
        {
          scrapedTitle: scrapedData.title,
          scrapedDescription: scrapedData.metaDescription,
          scrapedKeywords: scrapedData.keywords,
          scrapedContent: scrapedData.content,
          industry: summary.industry,
          subIndustries: summary.subIndustries,
          competitors: summary.competitors,
          brandSummary: summary.brandSummary,
        }
      );
      
      // Step 7: Store questions
      const allQuestions: Array<{ qid: number; category: string; text: string }> = [];
      let qid = 1;
      queriesData.categories.forEach((cat: { id: number; name: string; questions: string[] }) => {
        cat.questions.forEach((questionText: string) => {
          allQuestions.push({
            qid: qid++,
            category: cat.name,
            text: questionText,
          });
        });
      });
      
      await finalStorage.createQuestions(scan.scanUuid, userId, allQuestions);
      
      // Update summary with categories
      await finalStorage.updateSummary(scan.scanUuid, {
        categorizedQueries: queriesData.categories.map((c: { id: number; name: string }) => ({ 
          id: c.id, 
          name: c.name 
        })),
      });
      
      // Step 8: Initialize answers
      await finalStorage.initializeAnswers(scan.scanUuid, userId);
      
      // Update scan progress
      await finalStorage.updateScanStatus(
        scan.scanUuid,
        "processing",
        20,
        "Questions generated, ready to test AI models..."
      );
      
      console.log("\n✅ Website analyzed successfully!\n");
      
      // Return website data for backward compatibility
      return res.json({
        websiteId: scan.scanUuid,
        userId,
        companyName: summary.brandName,
        websiteUrl,
        industry: summary.industry,
        subIndustries: summary.subIndustries,
        competitors: summary.competitors,
        coreServices: summary.coreServices,
        targetAudience: summary.targetAudience,
        uniqueSellingPoints: summary.uniqueSellingPoints,
        queries: allQuestions.map((q: any) => q.text),
        categorizedQueries: queriesData.categories,
        createdAt: scan.startedAt,
      });
      
    } catch (error: any) {
      console.error("Website analysis error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.post("/api/scans/start", async (req, res) => {
    try {
      const { websiteId } = req.body;
      
      if (!websiteId) {
        return res.status(400).json({ error: "Missing websiteId" });
      }
      
      // In new structure, websiteId IS the scanId
      const scan = await finalStorage.getScan(websiteId);
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }
      
      // Trigger background AI testing
      processQuestionsWithAI(scan.scanUuid, scan.brandName).catch(error => {
        console.error("Background AI testing error:", error);
      });
      
      // Return scan info immediately
      return res.json({
        scanId: scan.scanUuid,
        status: "processing",
        progress: scan.progress || 20,
      });
    } catch (error: any) {
      console.error("Scan start error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/scans/:scanId", async (req, res) => {
    try {
      const { scanId } = req.params;
      
      const scan = await finalStorage.getScan(scanId);
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }
      
      return res.json({
        scanId: scan.scanUuid,
        websiteId: scan.scanUuid,  // For backward compatibility
        userId: scan.userUuid,
        companyName: scan.brandName,
        status: scan.status,
        progress: scan.progress,
        totalQueries: scan.totalQuestions,
        startedAt: scan.startedAt,
        completedAt: scan.completedAt,
      });
    } catch (error: any) {
      console.error("Get scan error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/users/:userId/scans", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const scans = await finalStorage.getUserScans(userId);
      
      return res.json({
        scans: scans.map(s => ({
          scanId: s.scanUuid,
          websiteId: s.scanUuid,
          companyName: s.brandName,
          status: s.status,
          progress: s.progress,
          startedAt: s.startedAt,
          completedAt: s.completedAt,
        })),
      });
    } catch (error: any) {
      console.error("Get user scans error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/users/:userId/websites", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const scans = await finalStorage.getUserScans(userId);
      
      // Return scans as "websites" for backward compatibility
      const websites = scans.map(s => ({
        websiteId: s.scanUuid,
        companyName: s.brandName,
        websiteUrl: s.websiteUrl,
        industry: s.category,
        createdAt: s.startedAt,
      }));
      
      return res.json({ websites });
    } catch (error: any) {
      console.error("Get user websites error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/websites/:websiteId", async (req, res) => {
    try {
      const { websiteId } = req.params;
      
      const scan = await finalStorage.getScan(websiteId);
      if (!scan) {
        return res.status(404).json({ error: "Website not found" });
      }
      
      const summary = await finalStorage.getSummary(websiteId);
      const questions = await finalStorage.getQuestions(websiteId);
      
      return res.json({
        websiteId: scan.scanUuid,
        userId: scan.userUuid,
        companyName: scan.brandName,
        websiteUrl: scan.websiteUrl,
        industry: summary?.industry || scan.category,
        subIndustries: summary?.subIndustries || [],
        competitors: summary?.competitors || [],
        queries: questions?.questions.map(q => q.text) || [],
        categorizedQueries: summary?.categorizedQueries || [],
        createdAt: scan.startedAt,
      });
    } catch (error: any) {
      console.error("Get website error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/scans/:scanId/questions", async (req, res) => {
    try {
      const { scanId } = req.params;
      
      const questions = await finalStorage.getQuestions(scanId);
      if (!questions) {
        return res.status(404).json({ error: "Questions not found" });
      }
      
      const summary = await finalStorage.getSummary(scanId);
      const categorizedQueries = summary?.categorizedQueries || [];
      
      // Build categories with questions
      const categories = categorizedQueries.map((cat: { id: number; name: string }) => {
        const categoryQuestions = questions.questions
          .filter((q: any) => q.category === cat.name)
          .map((q: any, idx: number) => ({
            questionId: `${scanId}-${q.qid}`,
            index: q.qid - 1,
            text: q.text,
            category: q.category,
          }));
        
        return {
          id: cat.id,
          name: cat.name,
          questions: categoryQuestions,
        };
      });
      
      return res.json({
        questions: questions.questions,
        categories,
      });
    } catch (error: any) {
      console.error("Get questions error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  // Get Lambda analysis status
  app.get("/api/scans/:scanId/lambda-status", async (req, res) => {
    try {
      const { scanId } = req.params;
      const { userId } = req.query;
      
      if (!userId) {
        return res.status(400).json({ error: "Missing userId" });
      }
      
      // Verify scan ownership
      const scan = await finalStorage.getScan(scanId);
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }
      
      if (scan.userUuid !== userId) {
        return res.status(403).json({ error: "Unauthorized access to scan" });
      }
      
      // Check if analysis record exists
      const analysis = await finalStorage.getAnalysis(scanId);
      
      const defaultStatuses = {
        lambda0: "pending",
        lambda1: "pending",
        lambda2: "pending",
        lambda3: "pending",
        lambda4: "pending",
      };
      
      if (!analysis) {
        return res.json({
          exists: false,
          statuses: defaultStatuses,
        });
      }
      
      // Ensure all lambda keys are present
      const statuses = {
        ...defaultStatuses,
        ...(analysis.lambdaStatus || {}),
      };
      
      return res.json({
        exists: true,
        statuses,
        status: analysis.status,
      });
    } catch (error: any) {
      console.error("Lambda status check error:", error);
      return res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/questions/:questionId/answers", async (req, res) => {
    try {
      const { questionId } = req.params;
      
      // In new structure, questionId format is "scanUuid-qid"
      // Need to split from the right since UUID contains hyphens
      const lastHyphenIndex = questionId.lastIndexOf("-");
      if (lastHyphenIndex === -1) {
        return res.status(400).json({ error: "Invalid questionId format" });
      }
      
      const scanUuid = questionId.substring(0, lastHyphenIndex);
      const qid = parseInt(questionId.substring(lastHyphenIndex + 1));
      
      if (!scanUuid || isNaN(qid)) {
        return res.status(400).json({ error: "Invalid questionId format" });
      }
      
      const answers = await finalStorage.getAnswers(scanUuid);
      if (!answers) {
        return res.status(404).json({ error: "Answers not found" });
      }
      
      const chatgptAnswer = answers.chatgpt[qid.toString()];
      const geminiAnswer = answers.gemini[qid.toString()];
      
      // Get full text from S3 if available
      let chatgptText = "";
      let geminiText = "";
      
      if (chatgptAnswer?.s3Path) {
        chatgptText = await finalStorage.getFullAnswer(scanUuid, qid, "chatgpt") || "";
      }
      
      if (geminiAnswer?.s3Path) {
        geminiText = await finalStorage.getFullAnswer(scanUuid, qid, "gemini") || "";
      }
      
      return res.json({
        answers: [
          chatgptAnswer ? {
            ...chatgptAnswer,
            model: "ChatGPT",
            fullResponse: chatgptText,
          } : null,
          geminiAnswer ? {
            ...geminiAnswer,
            model: "Gemini",
            fullResponse: geminiText,
          } : null,
        ].filter(Boolean),
      });
    } catch (error: any) {
      console.error("Get answers error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/scans/:scanId/logs", async (req, res) => {
    try {
      const { scanId } = req.params;
      
      const scan = await finalStorage.getScan(scanId);
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }
      
      // Get real detailed logs from database
      const scanLogs = await finalStorage.getScanLogs(scanId);
      
      // Convert to frontend format
      const logs = scanLogs.map(log => ({
        logId: log.logId,
        scanId: log.scanUuid,
        stage: log.stage,
        message: log.message,
        timestamp: log.timestamp,
        error: log.error,
      }));
      
      return res.json({ logs });
    } catch (error: any) {
      console.error("Get logs error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/scans/:scanId/export", async (req, res) => {
    try {
      const { scanId } = req.params;
      
      const questions = await finalStorage.getQuestions(scanId);
      const answers = await finalStorage.getAnswers(scanId);
      
      if (!questions || !answers) {
        return res.status(404).json({ error: "Scan data not found" });
      }
      
      const csvHeader = "Question,Model,Brand Mentioned,Brand Rank,Competitors,Sentiment\n";
      const csvRows: string[] = [];
      
      questions.questions.forEach((q: any) => {
        const chatgptAnswer = answers.chatgpt[q.qid.toString()];
        const geminiAnswer = answers.gemini[q.qid.toString()];
        
        if (chatgptAnswer) {
          const competitors = chatgptAnswer.competitors?.map((c: any) => `${c.name} (#${c.rank})`).join("; ") || "None";
          csvRows.push(`"${q.text}","ChatGPT",${chatgptAnswer.brandMentioned},${chatgptAnswer.brandRank || "N/A"},"${competitors}",${chatgptAnswer.sentiment}`);
        }
        
        if (geminiAnswer) {
          const competitors = geminiAnswer.competitors?.map((c: any) => `${c.name} (#${c.rank})`).join("; ") || "None";
          csvRows.push(`"${q.text}","Gemini",${geminiAnswer.brandMentioned},${geminiAnswer.brandRank || "N/A"},"${competitors}",${geminiAnswer.sentiment}`);
        }
      });
      
      const csv = csvHeader + csvRows.join("\n");
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="visibility-report-${scanId}.csv"`);
      res.send(csv);
    } catch (error: any) {
      console.error("CSV export error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/dashboard/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const user = await finalStorage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const scans = await finalStorage.getUserScans(userId);
      
      return res.json({
        hasDashboardData: scans.length > 0,
        totalScans: scans.length,
        completedScans: scans.filter(s => s.status === "completed").length,
      });
    } catch (error: any) {
      console.error("Dashboard error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/scans/:scanId/analysis", async (req, res) => {
    try {
      const { scanId } = req.params;
      
      const analysis = await finalStorage.getAnalysis(scanId);
      
      if (!analysis) {
        return res.json({ 
          scanId, 
          chatgpt: {}, 
          gemini: {},
          status: "pending",
          message: "Analysis not yet available"
        });
      }
      
      return res.json(analysis);
    } catch (error: any) {
      console.error("Get analysis error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/scans/:scanId/detailed-analysis", async (req, res) => {
    try {
      const { scanId } = req.params;
      const { userId } = req.query;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      // Get all necessary data
      const [scan, questions, answers, lambdaAnalysis] = await Promise.all([
        finalStorage.getScan(scanId),
        finalStorage.getQuestions(scanId),
        finalStorage.getAnswers(scanId),
        finalStorage.getLambdaAnalysisFromS3(userId as string, scanId),
      ]);
      
      if (!scan || !questions || !answers) {
        return res.status(404).json({ error: "Scan data not found" });
      }
      
      // Combine all data: questions + AI answers + Lambda analysis
      const detailedResults = questions.questions.map((q: any) => {
        const qid = q.qid.toString();
        
        // Get original AI answer paths for fetching later
        const chatgptAnswer = answers.chatgpt[qid];
        const geminiAnswer = answers.gemini[qid];
        
        // Get Lambda analysis (from S3 lambda JSON files)
        const chatgptAnalysis = lambdaAnalysis.chatgpt[qid];
        const geminiAnalysis = lambdaAnalysis.gemini[qid];
        
        return {
          qid: q.qid,
          category: q.category,
          question: q.text,
          chatgpt: {
            // S3 path to fetch full answer
            s3Path: chatgptAnswer?.s3Path,
            // Lambda analysis results
            brandMentioned: chatgptAnalysis?.brandMentioned ?? false,
            brandRank: chatgptAnalysis?.brandRank ?? null,
            competitors: chatgptAnalysis?.competitors || [],
            sentiment: chatgptAnalysis?.sentiment || "neutral",
            summary: chatgptAnalysis?.summary || "",
          },
          gemini: {
            // S3 path to fetch full answer
            s3Path: geminiAnswer?.s3Path,
            // Lambda analysis results
            brandMentioned: geminiAnalysis?.brandMentioned ?? false,
            brandRank: geminiAnalysis?.brandRank ?? null,
            competitors: geminiAnalysis?.competitors || [],
            sentiment: geminiAnalysis?.sentiment || "neutral",
            summary: geminiAnalysis?.summary || "",
          },
        };
      });
      
      return res.json({
        scanId,
        brandName: scan.brandName,
        totalQuestions: questions.questions.length,
        results: detailedResults,
      });
    } catch (error: any) {
      console.error("Get detailed analysis error:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  app.get("/api/scans/:scanId/answer/:model/:qid", async (req, res) => {
    try {
      const { scanId, model, qid } = req.params;
      
      if (model !== "chatgpt" && model !== "gemini") {
        return res.status(400).json({ error: "Invalid model. Must be 'chatgpt' or 'gemini'" });
      }
      
      const fullAnswer = await finalStorage.getFullAnswer(scanId, parseInt(qid), model);
      
      if (!fullAnswer) {
        return res.status(404).json({ error: "Answer not found" });
      }
      
      return res.json({ answer: fullAnswer });
    } catch (error: any) {
      console.error("Get answer error:", error);
      return res.status(500).json({ error: error.message });
    }
  });

  // Get overall summary (AI Visibility Score and comprehensive analysis)
  app.get("/api/scans/:scanId/overall-summary", async (req, res) => {
    try {
      const { scanId } = req.params;
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      // Fetch overall summary from aeo_overall_summary table
      const overallSummary = await getItem("aeo_overall_summary", { scanUuid: scanId });

      if (!overallSummary) {
        return res.status(404).json({ 
          error: "Overall summary not found",
          message: "The AI Visibility Score has not been calculated yet. Please wait a few moments and try again."
        });
      }

      // Verify the user owns this scan
      if (overallSummary.userUuid !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      return res.json(overallSummary);
    } catch (error: any) {
      console.error("Error fetching overall summary:", error);
      return res.status(500).json({ error: error.message });
    }
  });

  // Get all unique brands from dashboard_analysis table
  app.get("/api/dashboard-brands", async (req, res) => {
    try {
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      // Fetch all brands from dashboard_analysis table for this user
      const brands = await finalStorage.getAllDashboardBrands(userId as string);

      // Return unique brands with their metadata
      const brandList = brands.map(b => ({
        brandName: b.brandName,
        totalScans: b.totalScans,
        lastUpdated: b.updatedAt
      }));

      return res.json({ brands: brandList });
    } catch (error: any) {
      console.error("Error fetching dashboard brands:", error);
      return res.status(500).json({ error: error.message });
    }
  });

  // Get dashboard analysis for a brand
  app.get("/api/dashboard-analysis/:brandName", async (req, res) => {
    try {
      const { brandName } = req.params;
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      // Fetch dashboard analysis from dashboard_analysis table using composite key
      const dashboardAnalysis = await finalStorage.getDashboardAnalysis(userId as string, brandName);

      if (!dashboardAnalysis) {
        return res.status(404).json({ 
          error: "Dashboard analysis not found",
          message: "No analytics data available for this brand yet."
        });
      }

      return res.json(dashboardAnalysis);
    } catch (error: any) {
      console.error("Error fetching dashboard analysis:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  // ========================================
  // RECOMMENDATIONS ROUTES
  // ========================================
  
  // Get all scans with recommendations for a user (for scan selector)
  app.get("/api/recommendations/scans", async (req, res) => {
    try {
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      // Get all scans for the user
      const scans = await finalStorage.getUserScans(userId as string);
      
      // Filter completed scans and format for display
      const completedScans = scans
        .filter(s => s.status === "completed")
        .sort((a, b) => new Date(b.completedAt || b.startedAt).getTime() - new Date(a.completedAt || a.startedAt).getTime())
        .map(scan => ({
          scanUuid: scan.scanUuid,
          brandName: scan.brandName,
          completedAt: scan.completedAt || scan.startedAt,
          websiteUrl: scan.websiteUrl,
        }));

      return res.json({ scans: completedScans });
    } catch (error: any) {
      console.error("Error fetching recommendation scans:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  // Get recommendations for a specific scan
  app.get("/api/recommendations/:userUuid/:scanUuid", async (req, res) => {
    try {
      const { userUuid, scanUuid } = req.params;

      if (!userUuid || !scanUuid) {
        return res.status(400).json({ error: "userUuid and scanUuid are required" });
      }

      // Fetch recommendations from aeo-recommendations table
      const recommendations = await finalStorage.getRecommendations(userUuid, scanUuid);

      if (!recommendations) {
        return res.status(404).json({ 
          error: "Recommendations not found",
          message: "No recommendations available for this scan yet. They may still be generating."
        });
      }

      return res.json(recommendations);
    } catch (error: any) {
      console.error("Error fetching recommendations:", error);
      return res.status(500).json({ error: error.message });
    }
  });
  
  const httpServer = createServer(app);
  return httpServer;
}

// ========================================
// OPTIMIZATION: Parallel Batch Processing
// ========================================

async function triggerLambdaAnalysis(scanId: string, brandName: string) {
  const lambdaUrl = process.env.LAMBDA_ANALYSIS_URL;
  
  if (!lambdaUrl) {
    console.log("⚠️  LAMBDA_ANALYSIS_URL not configured - skipping Lambda analysis trigger");
    return;
  }
  
  try {
    console.log(`\n🔥 Initializing Lambda analysis for scan: ${scanId}`);
    
    // Initialize analysis record
    await finalStorage.initializeAnalysis(scanId);
    console.log(`✅ Analysis record initialized`);
    
    console.log(`🚀 Triggering 5 Lambda functions in parallel...`);
    
    // Trigger all 5 Lambdas in parallel
    const lambdaPromises = Array.from({ length: 5 }, (_, index) => {
      return fetch(lambdaUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scanId, brandName, lambdaIndex: index }),
      }).then(async (response) => {
        if (!response.ok) {
          throw new Error(`Lambda ${index} failed: ${response.statusText}`);
        }
        const result = await response.json();
        console.log(`✅ Lambda ${index} triggered:`, result);
        return result;
      }).catch((error) => {
        console.error(`❌ Lambda ${index} error:`, error);
        return { success: false, lambdaIndex: index, error: error.message };
      });
    });
    
    const results = await Promise.allSettled(lambdaPromises);
    const successCount = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    console.log(`\n✅ Lambda analysis trigger complete: ${successCount}/5 successful\n`);
    
  } catch (error) {
    console.error("❌ Lambda trigger error:", error);
    // Don't fail the scan if Lambda trigger fails
  }
}

async function processQuestionsWithAI(scanUuid: string, brandName: string) {
  try {
    console.log(`\n🚀 Starting OPTIMIZED AI testing for scan: ${scanUuid}\n`);
    
    // Log scan start
    await finalStorage.appendLog(scanUuid, "start", `Started scan for ${brandName}`);
    
    // Get questions and summary
    const [questionsData, summary] = await Promise.all([
      finalStorage.getQuestions(scanUuid),
      finalStorage.getSummary(scanUuid),
    ]);
    
    if (!questionsData || !summary) {
      throw new Error("Questions or summary not found");
    }
    
    const questions = questionsData.questions;
    const categories = summary.categorizedQueries || [];
    const totalQuestions = questions.length;
    
    console.log(`📊 Testing ${totalQuestions} questions across ${categories.length} categories`);
    console.log(`⚡ OPTIMIZATION: Batch mode (10 questions per API call)`);
    console.log(`⚡ Total API calls: ${categories.length * 2} (${categories.length} ChatGPT + ${categories.length} Gemini)\n`);
    
    // Group questions by category
    const questionsByCategory: Record<string, Array<{ qid: number; text: string }>> = {};
    questions.forEach((q: any) => {
      if (!questionsByCategory[q.category]) {
        questionsByCategory[q.category] = [];
      }
      questionsByCategory[q.category].push({ qid: q.qid, text: q.text });
    });
    
    let completed = 0;
    let chatgptSuccess = 0;
    let geminiSuccess = 0;
    
    // OPTIMIZATION 2: Parallel processing - process all categories at once
    await Promise.all(categories.map(async (category: { id: number; name: string }) => {
      const categoryQuestions = questionsByCategory[category.name] || [];
      if (categoryQuestions.length === 0) return;
      
      try {
        console.log(`\n📂 Processing category: ${category.name} (${categoryQuestions.length} questions)`);
        
        // OPTIMIZATION 1: Batch LLM calls - test 10 questions in one API call
        const [chatgptResults, geminiResults] = await Promise.all([
          testBatchQueriesWithOpenAI(categoryQuestions, brandName),
          testBatchQueriesWithGemini(categoryQuestions, brandName),
        ]);
        
        // Extract answers for batch storage
        const chatgptAnswers = categoryQuestions.map(q => ({
          qid: q.qid,
          fullResponse: chatgptResults[q.qid.toString()]?.fullResponse || "",
          brandMentioned: chatgptResults[q.qid.toString()]?.brandMentioned || false,
          brandRank: chatgptResults[q.qid.toString()]?.brandRank || null,
          competitors: chatgptResults[q.qid.toString()]?.competitors || [],
          sentiment: chatgptResults[q.qid.toString()]?.sentiment || "neutral",
        }));
        
        const geminiAnswers = categoryQuestions.map(q => ({
          qid: q.qid,
          fullResponse: geminiResults[q.qid.toString()]?.fullResponse || "",
          brandMentioned: geminiResults[q.qid.toString()]?.brandMentioned || false,
          brandRank: geminiResults[q.qid.toString()]?.brandRank || null,
          competitors: geminiResults[q.qid.toString()]?.competitors || [],
          sentiment: geminiResults[q.qid.toString()]?.sentiment || "neutral",
        }));
        
        // OPTIMIZATION 3: Batch S3 uploads - 1 file per category per model
        await Promise.all([
          finalStorage.storeBatchAnswers(
            scanUuid,
            questionsData.userUuid,
            "chat-gpt",
            category.name,
            chatgptAnswers
          ),
          finalStorage.storeBatchAnswers(
            scanUuid,
            questionsData.userUuid,
            "gemini",
            category.name,
            geminiAnswers
          ),
        ]);
        
        chatgptSuccess += categoryQuestions.length;
        geminiSuccess += categoryQuestions.length;
        completed += categoryQuestions.length;
        
        // Update progress
        const progress = 20 + Math.floor((completed / totalQuestions) * 80);
        await finalStorage.updateScanStatus(
          scanUuid,
          "processing",
          progress,
          `Completed ${category.name} (${completed}/${totalQuestions})`
        );
        
        const logMessage = `✅ ${category.name}: ${categoryQuestions.length} questions complete (${progress}%)`;
        console.log(logMessage);
        
        // Store detailed log for frontend
        await finalStorage.appendLog(scanUuid, "category_complete", logMessage);
        
      } catch (error) {
        console.error(`Error processing category ${category.name}:`, error);
      }
    }));
    
    // Mark as completed
    const finalStatus = (chatgptSuccess + geminiSuccess) > 0 ? "completed" : "completed_with_errors";
    await finalStorage.updateScanStatus(
      scanUuid,
      finalStatus,
      100,
      "Scan completed"
    );
    
    // Log scan completion
    await finalStorage.appendLog(scanUuid, "complete", "Scan completed successfully");
    
    console.log(`\n✅ OPTIMIZED AI testing completed!`);
    console.log(`⚡ Performance: ${categories.length * 2} API calls (vs ${totalQuestions * 2} in old system)`);
    console.log(`📊 ChatGPT: ${chatgptSuccess}/${totalQuestions}`);
    console.log(`📊 Gemini: ${geminiSuccess}/${totalQuestions}\n`);
    
    // Trigger Lambda analysis if configured
    await triggerLambdaAnalysis(scanUuid, brandName);
    
  } catch (error) {
    console.error("AI testing error:", error);
    await finalStorage.updateScanStatus(
      scanUuid,
      "failed",
      0,
      `Error: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
