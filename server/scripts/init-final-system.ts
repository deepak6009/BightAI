import { initializeFinalTables } from "../lib/init-final-db";
import { ensureBucketExists } from "../lib/s3-service";

async function initializeFinalSystem() {
  try {
    console.log("🚀 Initializing Final Storage Architecture...\n");
    
    // Initialize S3 bucket
    console.log("📦 Setting up S3 bucket...");
    await ensureBucketExists();
    
    // Initialize DynamoDB tables
    console.log("\n🗄️  Setting up DynamoDB tables...");
    await initializeFinalTables();
    
    console.log("\n✅ Final storage architecture ready!");
    console.log("\n📊 Summary:");
    console.log("   - 5 DynamoDB tables created");
    console.log("   - 1 S3 bucket configured");
    console.log("   - Ready to process scans\n");
    
  } catch (error) {
    console.error("\n❌ Initialization failed:", error);
    process.exit(1);
  }
}

initializeFinalSystem();
