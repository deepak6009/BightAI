import { DynamoDBClient, CreateTableCommand, DescribeTableCommand } from "@aws-sdk/client-dynamodb";
import { NEW_TABLES } from "./new-tables";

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

export async function initializeNewTables() {
  console.log("Initializing new DynamoDB table structure...");

  // Users Table
  if (!(await tableExists(NEW_TABLES.USERS))) {
    console.log(`Creating table: ${NEW_TABLES.USERS}`);
    await client.send(new CreateTableCommand({
      TableName: NEW_TABLES.USERS,
      KeySchema: [{ AttributeName: "userId", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "userId", AttributeType: "S" },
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
  } else {
    console.log(`Table ${NEW_TABLES.USERS} already exists`);
  }

  // Questions Table
  if (!(await tableExists(NEW_TABLES.QUESTIONS))) {
    console.log(`Creating table: ${NEW_TABLES.QUESTIONS}`);
    await client.send(new CreateTableCommand({
      TableName: NEW_TABLES.QUESTIONS,
      KeySchema: [{ AttributeName: "questionRecordId", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "questionRecordId", AttributeType: "S" },
        { AttributeName: "scanId", AttributeType: "S" },
        { AttributeName: "userId", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "ScanIndex",
          KeySchema: [{ AttributeName: "scanId", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
        {
          IndexName: "UserIndex",
          KeySchema: [{ AttributeName: "userId", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
  } else {
    console.log(`Table ${NEW_TABLES.QUESTIONS} already exists`);
  }

  // Answers Table
  if (!(await tableExists(NEW_TABLES.ANSWERS))) {
    console.log(`Creating table: ${NEW_TABLES.ANSWERS}`);
    await client.send(new CreateTableCommand({
      TableName: NEW_TABLES.ANSWERS,
      KeySchema: [{ AttributeName: "answerId", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "answerId", AttributeType: "S" },
        { AttributeName: "scanId", AttributeType: "S" },
        { AttributeName: "userId", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "ScanIndex",
          KeySchema: [{ AttributeName: "scanId", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
        {
          IndexName: "UserIndex",
          KeySchema: [{ AttributeName: "userId", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
  } else {
    console.log(`Table ${NEW_TABLES.ANSWERS} already exists`);
  }

  // Summary Table
  if (!(await tableExists(NEW_TABLES.SUMMARY))) {
    console.log(`Creating table: ${NEW_TABLES.SUMMARY}`);
    await client.send(new CreateTableCommand({
      TableName: NEW_TABLES.SUMMARY,
      KeySchema: [{ AttributeName: "summaryId", KeyType: "HASH" }],
      AttributeDefinitions: [
        { AttributeName: "summaryId", AttributeType: "S" },
        { AttributeName: "scanId", AttributeType: "S" },
        { AttributeName: "userId", AttributeType: "S" },
        { AttributeName: "websiteId", AttributeType: "S" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "ScanIndex",
          KeySchema: [{ AttributeName: "scanId", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
        {
          IndexName: "UserIndex",
          KeySchema: [{ AttributeName: "userId", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
        {
          IndexName: "WebsiteIndex",
          KeySchema: [{ AttributeName: "websiteId", KeyType: "HASH" }],
          Projection: { ProjectionType: "ALL" },
        },
      ],
      BillingMode: "PAY_PER_REQUEST",
    }));
  } else {
    console.log(`Table ${NEW_TABLES.SUMMARY} already exists`);
  }

  console.log("New table structure initialized successfully");
}
