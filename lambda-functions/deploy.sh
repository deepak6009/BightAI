#!/bin/bash

echo "🚀 Building Lambda Deployment Package..."

if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
fi

echo "📦 Creating deployment package..."
zip -r lambda-function.zip index.js package.json node_modules/

echo "✅ Deployment package created: lambda-function.zip"
echo ""
echo "📋 Next Steps:"
echo "1. Upload lambda-function.zip to AWS Lambda (create 5 functions)"
echo "2. Set LAMBDA_INDEX environment variable (0, 1, 2, 3, 4)"
echo "3. Set GEMINI_API_KEY environment variable"
echo "4. Configure IAM permissions (DynamoDB + S3)"
echo "5. Create API Gateway trigger or Step Functions"
echo ""
echo "📖 See README.md for detailed instructions"
