const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand, GetCommand, UpdateCommand, PutCommand } = require("@aws-sdk/lib-dynamodb");
const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");

const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
});
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
});

const S3_BUCKET = "aeoforbuildthon";

const CATEGORY_NAMES = [
  "Budget-Friendly / Price-Based",
  "Comparison Queries",
  "Best / Top List",
  "Feature / Specification-Based",
  "Alternative / Replacement",
  "Use-Case / Audience-Specific",
  "Problem-Solving / Pain-Point",
  "Opinion / Recommendation",
  "High Purchase Intent",
  "Local / Region-Based"
];

/**
 * Helper function to convert stream to string
 */
async function streamToString(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}

/**
 * Fetch and parse lambda analysis JSON from S3
 */
async function fetchLambdaAnalysisFromS3(userUuid, scanUuid, lambdaIndex) {
  const key = `${userUuid}/${scanUuid}/analysis/lambda${lambdaIndex}.json`;
  
  try {
    const command = new GetObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
    });
    
    const response = await s3Client.send(command);
    const bodyString = await streamToString(response.Body);
    return JSON.parse(bodyString);
  } catch (error) {
    console.error(`Error fetching S3 file ${key}:`, error);
    return null;
  }
}

/**
 * Fetch and merge all 5 lambda analysis files from S3
 */
async function fetchAllLambdaAnalysis(userUuid, scanUuid) {
  console.log(`Fetching all lambda analysis files for scan ${scanUuid}`);
  
  const combinedAnalysis = {
    chatgpt: {},
    gemini: {}
  };
  
  // Fetch all 5 lambda files in parallel
  const lambdaPromises = [];
  for (let i = 0; i < 5; i++) {
    lambdaPromises.push(fetchLambdaAnalysisFromS3(userUuid, scanUuid, i));
  }
  
  const lambdaResults = await Promise.all(lambdaPromises);
  
  // Merge all results
  lambdaResults.forEach((lambdaData, index) => {
    if (!lambdaData) {
      console.warn(`Lambda ${index} data not found, skipping`);
      return;
    }
    
    // Merge chatgpt results
    if (lambdaData.chatgpt) {
      Object.assign(combinedAnalysis.chatgpt, lambdaData.chatgpt);
    }
    
    // Merge gemini results
    if (lambdaData.gemini) {
      Object.assign(combinedAnalysis.gemini, lambdaData.gemini);
    }
  });
  
  console.log(`Merged analysis: ${Object.keys(combinedAnalysis.chatgpt).length} ChatGPT + ${Object.keys(combinedAnalysis.gemini).length} Gemini answers`);
  
  return combinedAnalysis;
}

/**
 * Calculate AI Visibility Score based on the formula:
 * - Brand Mention Rate (40%)
 * - Average Rank Score (25%)
 * - Sentiment Score (20%)
 * - Category Coverage Score (15%)
 * 
 * IMPORTANT: This function combines both ChatGPT and Gemini responses.
 * Each question (1-100) is answered by BOTH models, creating 200 total answers.
 * This approach measures overall brand visibility across both AI platforms.
 * 
 * For per-model analysis, see modelScores in the return value.
 */
function calculateVisibilityScore(analysisData, questionsData) {
  const { chatgpt = {}, gemini = {} } = analysisData;
  const questions = questionsData.questions || [];
  
  // Combine both models for overall score (200 total answers: 100 ChatGPT + 100 Gemini)
  const allAnswers = [];
  
  // Process ChatGPT answers
  Object.entries(chatgpt).forEach(([qid, data]) => {
    if (data && typeof data === 'object') {
      const question = questions.find(q => q.qid === parseInt(qid));
      allAnswers.push({
        qid: parseInt(qid),
        category: question?.category || 'Unknown',
        brandMentioned: data.brandMentioned || false,
        brandRank: data.brandRank,
        sentiment: data.sentiment || 'neutral',
        competitors: data.competitors || [],
        model: 'chatgpt'
      });
    }
  });
  
  // Process Gemini answers
  Object.entries(gemini).forEach(([qid, data]) => {
    if (data && typeof data === 'object') {
      const question = questions.find(q => q.qid === parseInt(qid));
      allAnswers.push({
        qid: parseInt(qid),
        category: question?.category || 'Unknown',
        brandMentioned: data.brandMentioned || false,
        brandRank: data.brandRank,
        sentiment: data.sentiment || 'neutral',
        competitors: data.competitors || [],
        model: 'gemini'
      });
    }
  });
  
  if (allAnswers.length === 0) {
    return null;
  }
  
  // 1. Brand Mention Rate (40%)
  const totalAnswers = allAnswers.length;
  const mentionedCount = allAnswers.filter(a => a.brandMentioned).length;
  const brandMentionRate = mentionedCount / totalAnswers;
  const mentionRateScore = brandMentionRate * 40;
  
  // 2. Average Rank Score (25%)
  const mentionedAnswers = allAnswers.filter(a => a.brandMentioned && a.brandRank !== null);
  let avgRankScore = 0;
  if (mentionedAnswers.length > 0) {
    const rankScoreSum = mentionedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0);
    avgRankScore = (rankScoreSum / mentionedAnswers.length) * 25;
  }
  
  // 3. Sentiment Score (20%)
  const sentiments = allAnswers.filter(a => a.brandMentioned);
  let sentimentScore = 0;
  if (sentiments.length > 0) {
    const positiveCount = sentiments.filter(s => s.sentiment === 'positive').length;
    const neutralCount = sentiments.filter(s => s.sentiment === 'neutral').length;
    const negativeCount = sentiments.filter(s => s.sentiment === 'negative').length;
    
    const sentimentValue = (positiveCount * 1 + neutralCount * 0.5 + negativeCount * 0) / sentiments.length;
    sentimentScore = sentimentValue * 20;
  }
  
  // 4. Category Coverage Score (15%)
  const categoriesWithMentions = new Set();
  allAnswers.forEach(a => {
    if (a.brandMentioned) {
      categoriesWithMentions.add(a.category);
    }
  });
  const categoryCoverageRate = categoriesWithMentions.size / CATEGORY_NAMES.length;
  const categoryCoverageScore = categoryCoverageRate * 15;
  
  // Final Score
  const finalScore = Math.round(mentionRateScore + avgRankScore + sentimentScore + categoryCoverageScore);
  
  // Sentiment breakdown
  const posCount = allAnswers.filter(a => a.brandMentioned && a.sentiment === 'positive').length;
  const neuCount = allAnswers.filter(a => a.brandMentioned && a.sentiment === 'neutral').length;
  const negCount = allAnswers.filter(a => a.brandMentioned && a.sentiment === 'negative').length;
  
  // Category coverage details
  const categoryCoverage = {};
  CATEGORY_NAMES.forEach(cat => {
    categoryCoverage[cat] = allAnswers.some(a => a.category === cat && a.brandMentioned);
  });
  
  // Competitor analysis
  const competitorCounts = {};
  allAnswers.forEach(a => {
    if (a.competitors && Array.isArray(a.competitors)) {
      a.competitors.forEach(comp => {
        if (comp.name) {
          competitorCounts[comp.name] = (competitorCounts[comp.name] || 0) + 1;
        }
      });
    }
  });
  
  const topCompetitors = Object.entries(competitorCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  
  // Category performance analysis
  const categoryPerformance = {};
  CATEGORY_NAMES.forEach(cat => {
    const categoryAnswers = allAnswers.filter(a => a.category === cat);
    const categoryMentions = categoryAnswers.filter(a => a.brandMentioned).length;
    const categoryRate = categoryAnswers.length > 0 ? categoryMentions / categoryAnswers.length : 0;
    categoryPerformance[cat] = categoryRate;
  });
  
  const sortedCategories = Object.entries(categoryPerformance).sort((a, b) => b[1] - a[1]);
  const strongCategories = sortedCategories.filter(c => c[1] >= 0.5).map(c => c[0]);
  const weakCategories = sortedCategories.filter(c => c[1] < 0.3).map(c => c[0]);
  
  // 🔥 CATEGORY-LEVEL SCORING
  // Calculate detailed scores for each category
  const categoryScores = {};
  CATEGORY_NAMES.forEach(cat => {
    const categoryAnswers = allAnswers.filter(a => a.category === cat);
    const totalAnswers = categoryAnswers.length;
    
    if (totalAnswers === 0) {
      // No answers in this category
      categoryScores[cat] = {
        score: 0,
        brandMentionRate: 0,
        averageRank: 0,
        totalAnswers: 0,
        brandMentions: 0
      };
      return;
    }
    
    const brandMentionedAnswers = categoryAnswers.filter(a => a.brandMentioned);
    const brandMentions = brandMentionedAnswers.length;
    const brandMentionRate = brandMentions / totalAnswers;
    
    // Calculate average rank for this category
    const rankedAnswers = brandMentionedAnswers.filter(a => a.brandRank !== null && a.brandRank > 0);
    let averageRank = 0;
    let rankScore = 0;
    
    if (rankedAnswers.length > 0) {
      // Average actual rank (1, 2, 3, etc.)
      const totalRank = rankedAnswers.reduce((sum, a) => sum + a.brandRank, 0);
      averageRank = totalRank / rankedAnswers.length;
      
      // Rank score using 1/rank formula (same as overall score)
      const rankScoreSum = rankedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0);
      rankScore = rankScoreSum / rankedAnswers.length;
    }
    
    // Category Score Calculation (0-100)
    // 60% based on brand mention rate
    // 40% based on rank quality (1/rank)
    const mentionComponent = brandMentionRate * 60;
    const rankComponent = rankScore * 40;
    const categoryScore = Math.round(mentionComponent + rankComponent);
    
    categoryScores[cat] = {
      score: categoryScore,
      brandMentionRate: Math.round(brandMentionRate * 100) / 100,  // Round to 2 decimals
      averageRank: Math.round(averageRank * 100) / 100,  // Round to 2 decimals
      totalAnswers,
      brandMentions
    };
  });
  
  // Calculate model-specific scores
  const chatgptAnswers = allAnswers.filter(a => a.model === 'chatgpt');
  const geminiAnswers = allAnswers.filter(a => a.model === 'gemini');
  
  const calculateModelScore = (modelAnswers) => {
    if (modelAnswers.length === 0) return null;
    
    const mentions = modelAnswers.filter(a => a.brandMentioned).length;
    const mentionRate = mentions / modelAnswers.length;
    
    const rankedAnswers = modelAnswers.filter(a => a.brandMentioned && a.brandRank !== null);
    const avgRank = rankedAnswers.length > 0 
      ? rankedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0) / rankedAnswers.length 
      : 0;
    
    const modelSentiments = modelAnswers.filter(a => a.brandMentioned);
    let modelSentimentScore = 0;
    if (modelSentiments.length > 0) {
      const pos = modelSentiments.filter(s => s.sentiment === 'positive').length;
      const neu = modelSentiments.filter(s => s.sentiment === 'neutral').length;
      modelSentimentScore = (pos * 1 + neu * 0.5) / modelSentiments.length;
    }
    
    const modelCategories = new Set(modelAnswers.filter(a => a.brandMentioned).map(a => a.category));
    const modelCoverage = modelCategories.size / CATEGORY_NAMES.length;
    
    const score = Math.round(
      mentionRate * 40 +
      avgRank * 25 +
      modelSentimentScore * 20 +
      modelCoverage * 15
    );
    
    return {
      aiVisibilityScore: score,
      mentionRate,
      avgRank
    };
  };
  
  // Extract model-specific scores
  const chatgptModelData = calculateModelScore(chatgptAnswers);
  const geminiModelData = calculateModelScore(geminiAnswers);
  
  return {
    aiVisibilityScore: finalScore,  // Overall score (both models)
    chatgptScore: chatgptModelData?.aiVisibilityScore || 0,  // ChatGPT-only score
    geminiScore: geminiModelData?.aiVisibilityScore || 0,     // Gemini-only score
    brandMentionRate,
    brandRankScore: avgRankScore / 25, // Normalize to 0-1
    sentimentBreakdown: {
      positive: posCount,
      neutral: neuCount,
      negative: negCount
    },
    categoryCoverage,
    categoryScores,  // 🔥 NEW: Category-level scoring
    topCompetitorsMentioned: topCompetitors,
    weakCategories,
    strongCategories,
    modelScores: {
      chatgpt: chatgptModelData,
      gemini: geminiModelData
    }
  };
}

/**
 * Lambda handler - triggered by EventBridge every 10 seconds
 */
exports.handler = async (event) => {
  console.log("🔥 Score Calculator Lambda triggered");
  
  try {
    // 1. Scan lambda_answer_analysis table for unprocessed records (with pagination)
    let unprocessedRecords = [];
    let lastEvaluatedKey = null;
    
    do {
      const scanParams = {
        TableName: "lambda_answer_analysis",
        FilterExpression: "attribute_not_exists(processed) OR processed = :false",
        ExpressionAttributeValues: {
          ":false": false
        },
        Limit: 25  // Process max 25 records per invocation to avoid timeouts
      };
      
      if (lastEvaluatedKey) {
        scanParams.ExclusiveStartKey = lastEvaluatedKey;
      }
      
      const scanResult = await docClient.send(new ScanCommand(scanParams));
      unprocessedRecords = unprocessedRecords.concat(scanResult.Items || []);
      lastEvaluatedKey = scanResult.LastEvaluatedKey;
      
      // Stop if we have enough records for this invocation
      if (unprocessedRecords.length >= 25) {
        break;
      }
    } while (lastEvaluatedKey);
    
    console.log(`Found ${unprocessedRecords.length} unprocessed records`);
    
    if (unprocessedRecords.length === 0) {
      return {
        statusCode: 200,
        body: JSON.stringify({ message: "No unprocessed records found" })
      };
    }
    
    // 2. Process each record
    const processedCount = [];
    const skippedCount = [];
    const errorCount = [];
    
    for (const record of unprocessedRecords) {
      try {
        const { scanId, lambdaStatus = {} } = record;
        
        // Check if all 5 lambdas are completed
        const allCompleted = 
          lambdaStatus.lambda0 === "completed" &&
          lambdaStatus.lambda1 === "completed" &&
          lambdaStatus.lambda2 === "completed" &&
          lambdaStatus.lambda3 === "completed" &&
          lambdaStatus.lambda4 === "completed";
        
        if (!allCompleted) {
          console.log(`Scan ${scanId}: Not all lambdas completed, skipping`);
          skippedCount.push(scanId);
          continue;
        }
        
        console.log(`Processing scan ${scanId}`);
        
        // 3. Fetch all required data in parallel for efficiency
        const [questionsResult, summaryResult, answersResult] = await Promise.all([
          docClient.send(new GetCommand({
            TableName: "aeo_questions",
            Key: { scanUuid: scanId }
          })),
          docClient.send(new GetCommand({
            TableName: "aeo_summary",
            Key: { scanUuid: scanId }
          })),
          docClient.send(new GetCommand({
            TableName: "aeo_answers",
            Key: { scanUuid: scanId }
          }))
        ]);
        
        if (!questionsResult.Item) {
          console.error(`Questions not found for scan ${scanId}`);
          errorCount.push(scanId);
          continue;
        }
        
        if (!summaryResult.Item) {
          console.error(`Summary not found for scan ${scanId}`);
          errorCount.push(scanId);
          continue;
        }
        
        // Note: answersResult provides the raw answer metadata from aeo_answers table
        // record (from lambda_answer_analysis) contains the analysis data from all 5 lambdas
        // We use both sources for comprehensive scoring
        const { brandName, userUuid } = summaryResult.Item;
        
        // 5. Fetch actual analysis data from S3 (all 5 lambda files)
        const analysisData = await fetchAllLambdaAnalysis(userUuid, scanId);
        
        if (!analysisData.chatgpt || Object.keys(analysisData.chatgpt).length === 0) {
          console.error(`No analysis data found in S3 for scan ${scanId}`);
          errorCount.push(scanId);
          continue;
        }
        
        // 6. Calculate AI Visibility Score using S3 data
        const scoreData = calculateVisibilityScore(analysisData, questionsResult.Item);
        
        if (!scoreData) {
          console.error(`Failed to calculate score for scan ${scanId}`);
          errorCount.push(scanId);
          continue;
        }
        
        // 7. Store in aeo_overall_summary table
        await docClient.send(new PutCommand({
          TableName: "aeo_overall_summary",
          Item: {
            scanUuid: scanId,
            userUuid,
            brandName,
            ...scoreData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        }));
        
        // 8. Mark as processed in lambda_answer_analysis
        await docClient.send(new UpdateCommand({
          TableName: "lambda_answer_analysis",
          Key: { scanId },
          UpdateExpression: "SET processed = :true, processedAt = :timestamp",
          ExpressionAttributeValues: {
            ":true": true,
            ":timestamp": new Date().toISOString()
          }
        }));
        
        console.log(`✅ Successfully processed scan ${scanId} with score ${scoreData.aiVisibilityScore}/100`);
        processedCount.push(scanId);
        
      } catch (error) {
        console.error(`Error processing record ${record.scanId}:`, error);
        errorCount.push(record.scanId);
      }
    }
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Score calculation completed",
        processed: processedCount.length,
        skipped: skippedCount.length,
        errors: errorCount.length,
        details: {
          processedScans: processedCount,
          skippedScans: skippedCount,
          errorScans: errorCount
        }
      })
    };
    
  } catch (error) {
    console.error("Lambda error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
