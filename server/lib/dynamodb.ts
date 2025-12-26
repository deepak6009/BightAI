import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand, ScanCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export const docClient = DynamoDBDocumentClient.from(client);

// Table names
export const TABLES = {
  USERS: "aeo_users",
  WEBSITES: "aeo_websites",
  SCANS: "aeo_scans",
  QUERIES: "aeo_queries",
  QUESTIONS: "aeo_questions",
  QUESTION_ANSWERS: "aeo_question_answers",
  SCAN_LOGS: "aeo_scan_logs",
};

// Helper functions
export async function putItem(tableName: string, item: any) {
  const command = new PutCommand({
    TableName: tableName,
    Item: item,
  });
  return await docClient.send(command);
}

export async function getItem(tableName: string, key: any) {
  const command = new GetCommand({
    TableName: tableName,
    Key: key,
  });
  const result = await docClient.send(command);
  return result.Item;
}

export async function scanTable(tableName: string, filterExpression?: string, expressionAttributeValues?: any) {
  const command = new ScanCommand({
    TableName: tableName,
    FilterExpression: filterExpression,
    ExpressionAttributeValues: expressionAttributeValues,
  });
  const result = await docClient.send(command);
  return result.Items || [];
}

export async function queryTable(tableName: string, keyCondition: string, expressionAttributeValues: any) {
  const command = new QueryCommand({
    TableName: tableName,
    KeyConditionExpression: keyCondition,
    ExpressionAttributeValues: expressionAttributeValues,
  });
  const result = await docClient.send(command);
  return result.Items || [];
}

export async function queryByGSI(
  tableName: string,
  indexName: string,
  keyName: string,
  keyValue: any
) {
  const command = new QueryCommand({
    TableName: tableName,
    IndexName: indexName,
    KeyConditionExpression: `${keyName} = :value`,
    ExpressionAttributeValues: {
      ":value": keyValue,
    },
  });
  const result = await docClient.send(command);
  return result.Items || [];
}

export async function updateItem(
  tableName: string, 
  key: any, 
  updateExpression: string, 
  expressionAttributeValues: any,
  expressionAttributeNames?: any
) {
  const params: any = {
    TableName: tableName,
    Key: key,
    UpdateExpression: updateExpression,
    ExpressionAttributeValues: expressionAttributeValues,
    ReturnValues: "ALL_NEW",
  };
  
  // Only include ExpressionAttributeNames if it's provided and not empty
  if (expressionAttributeNames && Object.keys(expressionAttributeNames).length > 0) {
    params.ExpressionAttributeNames = expressionAttributeNames;
  }
  
  const command = new UpdateCommand(params);
  const result = await docClient.send(command);
  return result.Attributes;
}
