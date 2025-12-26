import { S3Client, PutObjectCommand, GetObjectCommand, CreateBucketCommand, HeadBucketCommand } from "@aws-sdk/client-s3";

// S3 bucket name for AEO platform
const BUCKET_NAME = process.env.S3_BUCKET_NAME || "aeoforbuildthon";
const REGION = process.env.AWS_REGION || "us-east-1";

if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
  throw new Error("AWS credentials not configured. Please set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.");
}

const s3Client = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export async function ensureBucketExists(): Promise<void> {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
    console.log(`✓ S3 bucket '${BUCKET_NAME}' exists`);
  } catch (error: any) {
    if (error.name === "NotFound" || error.name === "NoSuchBucket") {
      console.log(`Creating S3 bucket '${BUCKET_NAME}'...`);
      try {
        const createParams: any = { Bucket: BUCKET_NAME };
        
        // Only add LocationConstraint if region is not us-east-1
        if (REGION !== "us-east-1") {
          createParams.CreateBucketConfiguration = {
            LocationConstraint: REGION,
          };
        }
        
        await s3Client.send(new CreateBucketCommand(createParams));
        console.log(`✓ S3 bucket '${BUCKET_NAME}' created successfully`);
      } catch (createError: any) {
        console.error("Error creating bucket:", createError.message);
        throw createError;
      }
    } else if (error.$metadata?.httpStatusCode === 403) {
      console.warn(`⚠ Access denied to bucket '${BUCKET_NAME}' - it may already exist in another account`);
      console.warn(`⚠ Try setting S3_BUCKET_NAME environment variable to a unique name`);
      throw new Error(`S3 bucket access denied. Please use a unique bucket name via S3_BUCKET_NAME env var.`);
    } else {
      console.error("Error checking bucket:", error.message);
      throw error;
    }
  }
}

/**
 * Store answer text in S3
 * Path: aeo/userUuid/scanUuid/chat-gpt|gemini/questionNumber.txt
 */
export async function storeAnswerInS3(
  userUuid: string,
  scanUuid: string,
  model: "chat-gpt" | "gemini",
  questionNumber: number,
  answerText: string
): Promise<string> {
  const key = `${userUuid}/${scanUuid}/${model}/${questionNumber}.txt`;
  
  await s3Client.send(new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: answerText,
    ContentType: "text/plain",
  }));

  console.log(`✓ Stored ${model} answer #${questionNumber} at: ${key}`);
  return key;
}

/**
 * Retrieve answer text from S3
 */
export async function getAnswerFromS3(s3Path: string): Promise<string> {
  try {
    const response = await s3Client.send(new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Path,
    }));

    const text = await response.Body!.transformToString();
    return text;
  } catch (error: any) {
    console.error(`Error fetching from S3: ${s3Path}`, error.message);
    throw error;
  }
}

/**
 * Get public S3 URL for answer
 */
export function getS3Url(s3Path: string): string {
  return `https://${BUCKET_NAME}.s3.${REGION}.amazonaws.com/${s3Path}`;
}

// ========================================
// OPTIMIZATION: Batch S3 Storage
// ========================================

/**
 * Store multiple answers in a single JSON file
 */
export async function storeBatchAnswersInS3(
  s3Path: string,
  answers: Record<string, any>
): Promise<void> {
  await s3Client.send(new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Path,
    Body: JSON.stringify(answers, null, 2),
    ContentType: "application/json",
  }));
  
  console.log(`✓ Stored batch answers at: ${s3Path}`);
}
