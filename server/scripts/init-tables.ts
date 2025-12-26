import {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand,
  ResourceNotFoundException,
} from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const TABLES = [
  {
    TableName: "aeo_users",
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
        ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 },
      },
    ],
    ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 },
  },
  {
    TableName: "aeo_websites",
    KeySchema: [{ AttributeName: "websiteId", KeyType: "HASH" }],
    AttributeDefinitions: [
      { AttributeName: "websiteId", AttributeType: "S" },
      { AttributeName: "userId", AttributeType: "S" },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "UserIdIndex",
        KeySchema: [{ AttributeName: "userId", KeyType: "HASH" }],
        Projection: { ProjectionType: "ALL" },
        ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 },
      },
    ],
    ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 },
  },
  {
    TableName: "aeo_scans",
    KeySchema: [{ AttributeName: "scanId", KeyType: "HASH" }],
    AttributeDefinitions: [
      { AttributeName: "scanId", AttributeType: "S" },
      { AttributeName: "userId", AttributeType: "S" },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "UserIdIndex",
        KeySchema: [{ AttributeName: "userId", KeyType: "HASH" }],
        Projection: { ProjectionType: "ALL" },
        ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 },
      },
    ],
    ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 },
  },
  {
    TableName: "aeo_queries",
    KeySchema: [{ AttributeName: "queryId", KeyType: "HASH" }],
    AttributeDefinitions: [
      { AttributeName: "queryId", AttributeType: "S" },
      { AttributeName: "scanId", AttributeType: "S" },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "ScanIdIndex",
        KeySchema: [{ AttributeName: "scanId", KeyType: "HASH" }],
        Projection: { ProjectionType: "ALL" },
        ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 },
      },
    ],
    ProvisionedThroughput: { ReadCapacityUnits: 1, WriteCapacityUnits: 1 },
  },
];

async function tableExists(tableName: string): Promise<boolean> {
  try {
    await client.send(new DescribeTableCommand({ TableName: tableName }));
    return true;
  } catch (error) {
    if (error instanceof ResourceNotFoundException) {
      return false;
    }
    throw error;
  }
}

async function initializeTables() {
  console.log("🚀 Initializing DynamoDB tables...\n");

  for (const tableConfig of TABLES) {
    try {
      const exists = await tableExists(tableConfig.TableName);

      if (exists) {
        console.log(`✓ Table ${tableConfig.TableName} already exists`);
      } else {
        console.log(`→ Creating table ${tableConfig.TableName}...`);
        await client.send(new CreateTableCommand(tableConfig as any));
        console.log(`✓ Table ${tableConfig.TableName} created successfully`);
      }
    } catch (error) {
      console.error(`✗ Error with table ${tableConfig.TableName}:`, error);
    }
  }

  console.log("\n✅ Table initialization complete!");
}

initializeTables().catch(console.error);
