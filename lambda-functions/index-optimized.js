const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, GetCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
});
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const LAMBDA_INDEX = parseInt(process.env.LAMBDA_INDEX || "0");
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

async function streamToString(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}

async function getS3JsonFile(userUuid, scanUuid, model, categoryName) {
  // Convert category name to match backend storage format
  // Replace both spaces AND slashes with hyphens to avoid S3 treating "/" as folder separator
  const formattedCategoryName = categoryName.replace(/[\s/]+/g, "-").toLowerCase();
  const key = `${userUuid}/${scanUuid}/${model}/${formattedCategoryName}.json`;
  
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
    throw error;
  }
}

async function analyzeAnswerWithGemini(question, answer, brandName) {
  const prompt = `You are an expert AI analyst evaluating brand visibility in AI-generated responses.

QUESTION: ${question}

AI RESPONSE TO ANALYZE:
${answer}

BRAND TO TRACK: ${brandName}

Analyze this response and return a JSON object with:
{
  "brandMentioned": true/false (was "${brandName}" explicitly mentioned?),
  "brandRank": number or null (if mentioned, what position? 1 if first brand mentioned, 2 if second, etc.),
  "competitors": [{"name": "brand name", "rank": number}] (list ALL brands/companies mentioned with their position),
  "sentiment": "positive/neutral/negative" (sentiment about ${brandName} if mentioned, otherwise "neutral"),
  "summary": "Brief explanation of why brands were or weren't mentioned, what makes this brand stand out or fall short"
}

Return ONLY valid JSON, no markdown code blocks.`;

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  
  const cleaned = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(cleaned);
}

exports.handler = async (event) => {
  try {
    let payload;
    if (event.body) {
      payload = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } else {
      payload = event;
    }
    
    const { scanId, brandName } = payload;
    
    if (!scanId || !brandName) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "scanId and brandName required" }),
      };
    }

    const categoryIndex1 = LAMBDA_INDEX * 2;
    const categoryIndex2 = LAMBDA_INDEX * 2 + 1;
    const category1 = CATEGORY_NAMES[categoryIndex1];
    const category2 = CATEGORY_NAMES[categoryIndex2];
    
    console.log(`Lambda ${LAMBDA_INDEX}: Processing categories ${category1} and ${category2}`);

    // Fetch data in parallel
    const [answersRecord, questionsRecord] = await Promise.all([
      docClient.send(new GetCommand({
        TableName: "aeo_answers",
        Key: { scanUuid: scanId },
      })),
      docClient.send(new GetCommand({
        TableName: "aeo_questions",
        Key: { scanUuid: scanId },
      }))
    ]);

    if (!answersRecord.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: "Scan not found" }),
      };
    }

    if (!questionsRecord.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: "Questions not found" }),
      };
    }

    const { userUuid } = answersRecord.Item;
    const allQuestions = questionsRecord.Item.questions;

    // Fetch all S3 files in parallel
    const [chatGptData1, chatGptData2, geminiData1, geminiData2] = await Promise.all([
      getS3JsonFile(userUuid, scanId, "chat-gpt", category1),
      getS3JsonFile(userUuid, scanId, "chat-gpt", category2),
      getS3JsonFile(userUuid, scanId, "gemini", category1),
      getS3JsonFile(userUuid, scanId, "gemini", category2),
    ]);

    // ⚡ OPTIMIZATION: Collect all analysis tasks for parallel execution
    const analysisPromises = [];

    // ChatGPT analyses
    for (const [qid, answerData] of Object.entries(chatGptData1)) {
      const questionObj = allQuestions.find(q => q.qid === parseInt(qid));
      if (!questionObj) continue;

      analysisPromises.push(
        analyzeAnswerWithGemini(questionObj.text, answerData.fullResponse, brandName)
          .then(analysis => ({ type: 'chatgpt', qid, analysis }))
          .catch(error => {
            console.error(`Error analyzing ChatGPT Q${qid}:`, error);
            return { type: 'chatgpt', qid, error: true };
          })
      );
    }

    for (const [qid, answerData] of Object.entries(chatGptData2)) {
      const questionObj = allQuestions.find(q => q.qid === parseInt(qid));
      if (!questionObj) continue;

      analysisPromises.push(
        analyzeAnswerWithGemini(questionObj.text, answerData.fullResponse, brandName)
          .then(analysis => ({ type: 'chatgpt', qid, analysis }))
          .catch(error => {
            console.error(`Error analyzing ChatGPT Q${qid}:`, error);
            return { type: 'chatgpt', qid, error: true };
          })
      );
    }

    // Gemini analyses
    for (const [qid, answerData] of Object.entries(geminiData1)) {
      const questionObj = allQuestions.find(q => q.qid === parseInt(qid));
      if (!questionObj) continue;

      analysisPromises.push(
        analyzeAnswerWithGemini(questionObj.text, answerData.fullResponse, brandName)
          .then(analysis => ({ type: 'gemini', qid, analysis }))
          .catch(error => {
            console.error(`Error analyzing Gemini Q${qid}:`, error);
            return { type: 'gemini', qid, error: true };
          })
      );
    }

    for (const [qid, answerData] of Object.entries(geminiData2)) {
      const questionObj = allQuestions.find(q => q.qid === parseInt(qid));
      if (!questionObj) continue;

      analysisPromises.push(
        analyzeAnswerWithGemini(questionObj.text, answerData.fullResponse, brandName)
          .then(analysis => ({ type: 'gemini', qid, analysis }))
          .catch(error => {
            console.error(`Error analyzing Gemini Q${qid}:`, error);
            return { type: 'gemini', qid, error: true };
          })
      );
    }

    console.log(`🚀 Running ${analysisPromises.length} analyses in parallel...`);
    
    // ⚡ Execute all analyses in parallel!
    const results = await Promise.all(analysisPromises);
    
    console.log(`✅ Completed ${results.length} analyses`);

    // Organize results
    const chatgptAnalysis = {};
    const geminiAnalysis = {};

    results.forEach(result => {
      if (result.error) return; // Skip failed analyses
      
      if (result.type === 'chatgpt') {
        chatgptAnalysis[result.qid] = result.analysis;
      } else {
        geminiAnalysis[result.qid] = result.analysis;
      }
    });

    // Build DynamoDB update
    const chatgptUpdates = Object.keys(chatgptAnalysis).map(
      (qid) => `chatgpt.#chatgpt${qid} = :chatgpt${qid}`
    );
    const geminiUpdates = Object.keys(geminiAnalysis).map(
      (qid) => `gemini.#gemini${qid} = :gemini${qid}`
    );
    const updateExpression = [...chatgptUpdates, ...geminiUpdates].join(", ");

    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    Object.entries(chatgptAnalysis).forEach(([qid, analysis]) => {
      expressionAttributeNames[`#chatgpt${qid}`] = qid;
      expressionAttributeValues[`:chatgpt${qid}`] = analysis;
    });

    Object.entries(geminiAnalysis).forEach(([qid, analysis]) => {
      expressionAttributeNames[`#gemini${qid}`] = qid;
      expressionAttributeValues[`:gemini${qid}`] = analysis;
    });

    await docClient.send(
      new UpdateCommand({
        TableName: "lambda_answer_analysis",
        Key: { scanId },
        UpdateExpression: `SET ${updateExpression}, updatedAt = :timestamp, lambdaStatus.#lambda${LAMBDA_INDEX} = :complete`,
        ExpressionAttributeNames: {
          ...expressionAttributeNames,
          [`#lambda${LAMBDA_INDEX}`]: `lambda${LAMBDA_INDEX}`,
        },
        ExpressionAttributeValues: {
          ...expressionAttributeValues,
          ":timestamp": new Date().toISOString(),
          ":complete": "completed",
        },
      })
    );

    console.log(`Lambda ${LAMBDA_INDEX}: Successfully analyzed ${Object.keys(chatgptAnalysis).length} ChatGPT + ${Object.keys(geminiAnalysis).length} Gemini questions`);

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        lambdaIndex: LAMBDA_INDEX,
        chatgptAnalyzed: Object.keys(chatgptAnalysis).length,
        geminiAnalyzed: Object.keys(geminiAnalysis).length,
        categories: [category1, category2],
      }),
    };
  } catch (error) {
    console.error("Lambda error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
