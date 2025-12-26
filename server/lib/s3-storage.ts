import { S3Client, PutObjectCommand, GetObjectCommand, CreateBucketCommand, HeadBucketCommand } from "@aws-sdk/client-s3";

const BUCKET_NAME = "aeo";
const REGION = process.env.AWS_REGION || "us-east-1";

const s3Client = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function ensureBucketExists() {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
    console.log(`S3 bucket '${BUCKET_NAME}' exists`);
  } catch (error: any) {
    if (error.name === "NotFound") {
      console.log(`Creating S3 bucket '${BUCKET_NAME}'...`);
      await s3Client.send(new CreateBucketCommand({ Bucket: BUCKET_NAME }));
      console.log(`S3 bucket '${BUCKET_NAME}' created successfully`);
    } else {
      console.error("Error checking bucket:", error);
      throw error;
    }
  }
}

export async function storeAnswerInS3(
  userId: string,
  scanId: string,
  model: "chatgpt" | "gemini",
  questionNumber: number,
  answer: string
): Promise<string> {
  const key = `${userId}/${scanId}/${model}/question-${questionNumber}.txt`;
  
  await s3Client.send(new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: answer,
    ContentType: "text/plain",
  }));

  return key;
}

export async function getAnswerFromS3(s3Path: string): Promise<string> {
  const response = await s3Client.send(new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Path,
  }));

  return await response.Body!.transformToString();
}

export function getS3Url(s3Path: string): string {
  return `https://${BUCKET_NAME}.s3.${REGION}.amazonaws.com/${s3Path}`;
}
