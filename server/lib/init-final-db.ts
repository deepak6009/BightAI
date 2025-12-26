import { DynamoDBClient, CreateTableCommand, DescribeTableCommand } from "@aws-sdk/client-dynamodb";
import { FINAL_TABLES } from "./final-schema";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

async function tableExists(tableName: string): Promise<boolean> {
  try {
    await client.send(new DescribeTableCommand({ TableName: tableName }));
    return true;
  } catch (error) {
    return false;
  }
}

export async function initializeFinalTables() {
  console.log("\n🔥 Initializing FINAL DynamoDB Tables...\n");

  // 🟦 TABLE 1 — Users
  if (!(await tableExists(FINAL_TABLES.USERS))) {
    console.log(`Creating table: ${FINAL_TABLES.USERS}`);
    await client.send(new CreateTableCommand({
      TableName: FINAL_TABLES.USERS,
      KeySchema: [{ AttributeName: "userUuid", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "userUuid", AttributeType: "S" },
        { AttributeName: "email", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "EmailIndex",
          KeySchema: [{ AttributeName: "email", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
    console.log(`✓ Created ${FINAL_TABLES.USERS}`);
  } else {
    console.log(`✓ ${FINAL_TABLES.USERS} already exists`);
  }

  // 🟩 TABLE 2 — Scans
  if (!(await tableExists(FINAL_TABLES.SCANS))) {
    console.log(`Creating table: ${FINAL_TABLES.SCANS}`);
    await client.send(new CreateTableCommand({
      TableName: FINAL_TABLES.SCANS,
      KeySchema: [{ AttributeName: "scanUuid", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "scanUuid", AttributeType: "S" },
        { AttributeName: "userUuid", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "UserIndex",
          KeySchema: [{ AttributeName: "userUuid", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
    console.log(`✓ Created ${FINAL_TABLES.SCANS}`);
  } else {
    console.log(`✓ ${FINAL_TABLES.SCANS} already exists`);
  }

  // 🟨 TABLE 3 — Questions
  if (!(await tableExists(FINAL_TABLES.QUESTIONS))) {
    console.log(`Creating table: ${FINAL_TABLES.QUESTIONS}`);
    await client.send(new CreateTableCommand({
      TableName: FINAL_TABLES.QUESTIONS,
      KeySchema: [{ AttributeName: "scanUuid", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "scanUuid", AttributeType: "S" },
        { AttributeName: "userUuid", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "UserIndex",
          KeySchema: [{ AttributeName: "userUuid", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
    console.log(`✓ Created ${FINAL_TABLES.QUESTIONS}`);
  } else {
    console.log(`✓ ${FINAL_TABLES.QUESTIONS} already exists`);
  }

  // 🟧 TABLE 4 — Answers
  if (!(await tableExists(FINAL_TABLES.ANSWERS))) {
    console.log(`Creating table: ${FINAL_TABLES.ANSWERS}`);
    await client.send(new CreateTableCommand({
      TableName: FINAL_TABLES.ANSWERS,
      KeySchema: [{ AttributeName: "scanUuid", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "scanUuid", AttributeType: "S" },
        { AttributeName: "userUuid", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "UserIndex",
          KeySchema: [{ AttributeName: "userUuid", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
    console.log(`✓ Created ${FINAL_TABLES.ANSWERS}`);
  } else {
    console.log(`✓ ${FINAL_TABLES.ANSWERS} already exists`);
  }

  // 🟪 TABLE 5 — Summary
  if (!(await tableExists(FINAL_TABLES.SUMMARY))) {
    console.log(`Creating table: ${FINAL_TABLES.SUMMARY}`);
    await client.send(new CreateTableCommand({
      TableName: FINAL_TABLES.SUMMARY,
      KeySchema: [{ AttributeName: "scanUuid", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "scanUuid", AttributeType: "S" },
        { AttributeName: "userUuid", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "UserIndex",
          KeySchema: [{ AttributeName: "userUuid", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
    console.log(`✓ Created ${FINAL_TABLES.SUMMARY}`);
  } else {
    console.log(`✓ ${FINAL_TABLES.SUMMARY} already exists`);
  }

  // 🟥 TABLE 6 — Scan Logs
  if (!(await tableExists(FINAL_TABLES.SCAN_LOGS))) {
    console.log(`Creating table: ${FINAL_TABLES.SCAN_LOGS}`);
    await client.send(new CreateTableCommand({
      TableName: FINAL_TABLES.SCAN_LOGS,
      KeySchema: [
        { AttributeName: "scanUuid", KeyType: "HASH" },
        { AttributeName: "timestamp", KeyType: "RANGE" },
      ],
      AttributeDefinitions: [
        { AttributeName: "scanUuid", AttributeType: "S" },
        { AttributeName: "timestamp", AttributeType: "S" },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
    console.log(`✓ Created ${FINAL_TABLES.SCAN_LOGS}`);
  } else {
    console.log(`✓ ${FINAL_TABLES.SCAN_LOGS} already exists`);
  }

  // 🟦 TABLE 7 — Lambda Answer Analysis
  const LAMBDA_ANALYSIS_TABLE = "lambda_answer_analysis";
  if (!(await tableExists(LAMBDA_ANALYSIS_TABLE))) {
    console.log(`Creating table: ${LAMBDA_ANALYSIS_TABLE}`);
    await client.send(new CreateTableCommand({
      TableName: LAMBDA_ANALYSIS_TABLE,
      KeySchema: [{ AttributeName: "scanId", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "scanId", AttributeType: "S" },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
    console.log(`✓ Created ${LAMBDA_ANALYSIS_TABLE}`);
  } else {
    console.log(`✓ ${LAMBDA_ANALYSIS_TABLE} already exists`);
  }

  // 🟧 TABLE 8 — Overall Summary (AI Visibility Score)
  if (!(await tableExists(FINAL_TABLES.OVERALL_SUMMARY))) {
    console.log(`Creating table: ${FINAL_TABLES.OVERALL_SUMMARY}`);
    await client.send(new CreateTableCommand({
      TableName: FINAL_TABLES.OVERALL_SUMMARY,
      KeySchema: [{ AttributeName: "scanUuid", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "scanUuid", AttributeType: "S" },
        { AttributeName: "userUuid", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "UserIndex",
          KeySchema: [{ AttributeName: "userUuid", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
    console.log(`✓ Created ${FINAL_TABLES.OVERALL_SUMMARY}`);
  } else {
    console.log(`✓ ${FINAL_TABLES.OVERALL_SUMMARY} already exists`);
  }

  console.log("\n✅ All tables initialized successfully!\n");
}
