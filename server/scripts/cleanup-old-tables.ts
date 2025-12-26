import { DynamoDBClient, DeleteTableCommand, ListTablesCommand } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const OLD_TABLES = [
  "aeo_users",
  "aeo_websites",
  "aeo_scans",
  "aeo_queries",
  "aeo_questions",
  "aeo_question_answers",
  "aeo_scan_logs",
];

async function deleteOldTables() {
  console.log("\n🗑️  Deleting old DynamoDB tables...\n");
  
  // List all tables first
  const listResponse = await client.send(new ListTablesCommand({}));
  const existingTables = listResponse.TableNames || [];
  
  for (const tableName of OLD_TABLES) {
    if (existingTables.includes(tableName)) {
      try {
        console.log(`Deleting: ${tableName}`);
        await client.send(new DeleteTableCommand({ TableName: tableName }));
        console.log(`✓ Deleted ${tableName}`);
      } catch (error: any) {
        console.error(`✗ Failed to delete ${tableName}:`, error.message);
      }
    } else {
      console.log(`⊘ ${tableName} does not exist (already deleted)`);
    }
  }
  
  console.log("\n✅ Old tables cleanup complete!\n");
}

deleteOldTables();
