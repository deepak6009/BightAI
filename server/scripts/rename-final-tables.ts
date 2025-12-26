import { DynamoDBClient, DeleteTableCommand, ListTablesCommand } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const FINAL_TABLES_TO_DELETE = [
  "aeo_users_final",
  "aeo_scans_final",
  "aeo_questions_final",
  "aeo_answers_final",
  "aeo_summary_final",
];

async function deleteFinalTables() {
  console.log("\n🗑️  Deleting old '_final' tables...\n");
  
  const listResponse = await client.send(new ListTablesCommand({}));
  const existingTables = listResponse.TableNames || [];
  
  for (const tableName of FINAL_TABLES_TO_DELETE) {
    if (existingTables.includes(tableName)) {
      try {
        console.log(`Deleting: ${tableName}`);
        await client.send(new DeleteTableCommand({ TableName: tableName }));
        console.log(`✓ Deleted ${tableName}`);
      } catch (error: any) {
        console.error(`✗ Failed to delete ${tableName}:`, error.message);
      }
    } else {
      console.log(`⊘ ${tableName} does not exist`);
    }
  }
  
  console.log("\n✅ Final tables deleted!\n");
  console.log("📝 Note: New tables with standard names will be created on next server start.\n");
}

deleteFinalTables();
