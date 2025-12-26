#!/bin/bash

# AI Visibility Score Calculator - AWS Deployment Script
# This script deploys the Lambda function and sets up EventBridge trigger

set -e

echo "🔥 Deploying AI Visibility Score Calculator Lambda..."

# Configuration
FUNCTION_NAME="aeo-score-calculator"
ROLE_NAME="aeo-lambda-execution-role"
RULE_NAME="aeo-score-calculator-trigger"
REGION="${AWS_REGION:-us-east-1}"
RUNTIME="nodejs20.x"
MEMORY="512"
TIMEOUT="60"

# Get AWS Account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "📋 AWS Account ID: $ACCOUNT_ID"

# Step 1: Create IAM Role (if doesn't exist)
echo "📝 Creating IAM Role..."
ROLE_ARN=$(aws iam get-role --role-name $ROLE_NAME --query 'Role.Arn' --output text 2>/dev/null || echo "")

if [ -z "$ROLE_ARN" ]; then
  echo "Creating new role: $ROLE_NAME"
  
  # Trust policy
  cat > /tmp/trust-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

  # Create role
  ROLE_ARN=$(aws iam create-role \
    --role-name $ROLE_NAME \
    --assume-role-policy-document file:///tmp/trust-policy.json \
    --query 'Role.Arn' \
    --output text)
  
  echo "✓ Role created: $ROLE_ARN"
  
  # Attach basic execution policy
  aws iam attach-role-policy \
    --role-name $ROLE_NAME \
    --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
  
  # Create and attach DynamoDB policy
  cat > /tmp/dynamodb-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:Scan",
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem"
      ],
      "Resource": [
        "arn:aws:dynamodb:${REGION}:${ACCOUNT_ID}:table/lambda_answer_analysis",
        "arn:aws:dynamodb:${REGION}:${ACCOUNT_ID}:table/aeo_questions",
        "arn:aws:dynamodb:${REGION}:${ACCOUNT_ID}:table/aeo_summary",
        "arn:aws:dynamodb:${REGION}:${ACCOUNT_ID}:table/aeo_overall_summary"
      ]
    }
  ]
}
EOF

  aws iam put-role-policy \
    --role-name $ROLE_NAME \
    --policy-name aeo-dynamodb-access \
    --policy-document file:///tmp/dynamodb-policy.json
  
  echo "✓ IAM policies attached"
  echo "⏳ Waiting 10 seconds for IAM propagation..."
  sleep 10
else
  echo "✓ Using existing role: $ROLE_ARN"
fi

# Step 2: Package Lambda function
echo "📦 Packaging Lambda function..."
cd "$(dirname "$0")"
zip -q score-calculator.zip score-calculator.js
echo "✓ Package created: score-calculator.zip"

# Step 3: Create or update Lambda function
echo "🚀 Deploying Lambda function..."
FUNCTION_EXISTS=$(aws lambda get-function --function-name $FUNCTION_NAME 2>/dev/null || echo "")

if [ -z "$FUNCTION_EXISTS" ]; then
  echo "Creating new Lambda function..."
  aws lambda create-function \
    --function-name $FUNCTION_NAME \
    --runtime $RUNTIME \
    --role $ROLE_ARN \
    --handler score-calculator.handler \
    --zip-file fileb://score-calculator.zip \
    --timeout $TIMEOUT \
    --memory-size $MEMORY \
    --environment "Variables={AWS_REGION=${REGION}}" \
    --description "Calculates AI Visibility Score for completed scans"
  echo "✓ Lambda function created"
else
  echo "Updating existing Lambda function..."
  aws lambda update-function-code \
    --function-name $FUNCTION_NAME \
    --zip-file fileb://score-calculator.zip
  echo "✓ Lambda function updated"
fi

# Get Lambda ARN
LAMBDA_ARN=$(aws lambda get-function --function-name $FUNCTION_NAME --query 'Configuration.FunctionArn' --output text)
echo "✓ Lambda ARN: $LAMBDA_ARN"

# Step 4: Create EventBridge Rule
echo "⏰ Creating EventBridge rule..."
RULE_ARN=$(aws events put-rule \
  --name $RULE_NAME \
  --schedule-expression "rate(10 seconds)" \
  --state ENABLED \
  --description "Triggers AI Visibility Score calculation every 10 seconds" \
  --query 'RuleArn' \
  --output text)

echo "✓ EventBridge rule created: $RULE_ARN"

# Step 5: Add Lambda permission for EventBridge
echo "🔐 Adding EventBridge invoke permission..."
aws lambda add-permission \
  --function-name $FUNCTION_NAME \
  --statement-id aeo-eventbridge-invoke \
  --action lambda:InvokeFunction \
  --principal events.amazonaws.com \
  --source-arn $RULE_ARN \
  2>/dev/null || echo "  (Permission already exists)"

# Step 6: Add target to EventBridge rule
echo "🎯 Connecting EventBridge to Lambda..."
aws events put-targets \
  --rule $RULE_NAME \
  --targets "Id"="1","Arn"="$LAMBDA_ARN"

echo "✓ Target added to EventBridge rule"

# Cleanup
rm -f score-calculator.zip
rm -f /tmp/trust-policy.json
rm -f /tmp/dynamodb-policy.json

echo ""
echo "✅ Deployment Complete!"
echo ""
echo "📊 Summary:"
echo "  Function Name: $FUNCTION_NAME"
echo "  Lambda ARN: $LAMBDA_ARN"
echo "  EventBridge Rule: $RULE_NAME"
echo "  Schedule: Every 10 seconds"
echo ""
echo "🔍 To monitor:"
echo "  CloudWatch Logs: /aws/lambda/$FUNCTION_NAME"
echo "  aws logs tail /aws/lambda/$FUNCTION_NAME --follow"
echo ""
echo "🧪 To test manually:"
echo "  aws lambda invoke --function-name $FUNCTION_NAME response.json"
echo ""
