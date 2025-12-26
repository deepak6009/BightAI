# Lambda Functions Deployment Guide

This directory contains the AWS Lambda function for analyzing AI responses in parallel.

## Architecture

- **5 Lambda Functions** (identical code, different `LAMBDA_INDEX` env var)
- Each Lambda processes 40 AI responses: 20 ChatGPT + 20 Gemini (2 categories × 10 questions × 2 models)
- **⚡ Parallel Processing**: All 40 Gemini analyses run concurrently (~10 seconds vs 5+ minutes sequential)
- Triggered via AWS Step Functions (parallel orchestration)
- Uses Gemini 2.5 Pro for brand visibility analysis
- Stores results in DynamoDB `lambda_answer_analysis` table

## Category Mapping

| Lambda Index | Categories |
|-------------|-----------|
| 0 | Budget-Friendly / Price-Based, Comparison Queries |
| 1 | Best / Top List, Feature / Specification-Based |
| 2 | Alternative / Replacement, Use-Case / Audience-Specific |
| 3 | Problem-Solving / Pain-Point, Opinion / Recommendation |
| 4 | High Purchase Intent, Local / Region-Based |

## Deployment Steps

### 1. Install Dependencies

```bash
cd lambda-functions
npm install
```

### 2. Create Deployment Package

```bash
zip -r lambda-function.zip index.js package.json node_modules/
```

### 3. Create Lambda Functions in AWS Console

For each Lambda (0-4), create with:

**Function Settings:**
- Runtime: Node.js 18.x
- Handler: index.handler
- Timeout: 1 minute (optimized - was 5 minutes)
- Memory: 1024 MB

**Environment Variables:**
- `LAMBDA_INDEX`: 0, 1, 2, 3, or 4
- `GEMINI_API_KEY`: Your Gemini API key
- `AWS_REGION`: us-east-1 (or your region)

**IAM Permissions:**
- DynamoDB: GetItem, UpdateItem on `aeo_answers`, `aeo_questions`, `lambda_answer_analysis`
- S3: GetObject on `aeoforbuildthon` bucket

### 4. Create API Gateway

**Create REST API:**
1. Create new REST API in AWS API Gateway
2. Create resource `/analyze`
3. Create POST method
4. Integration type: Lambda Function
5. Enable Lambda Proxy Integration
6. Deploy to stage (e.g., `prod`)

**Repeat for all 5 Lambdas** or use a single endpoint with Step Functions

### 5. Alternative: Use Step Functions (Recommended)

Create a Step Functions state machine that triggers all 5 Lambdas in parallel:

```json
{
  "Comment": "Parallel Lambda Analysis",
  "StartAt": "ParallelAnalysis",
  "States": {
    "ParallelAnalysis": {
      "Type": "Parallel",
      "Branches": [
        {
          "StartAt": "Lambda0",
          "States": {
            "Lambda0": {
              "Type": "Task",
              "Resource": "arn:aws:lambda:REGION:ACCOUNT:function:aeo-analysis-0",
              "End": true
            }
          }
        },
        {
          "StartAt": "Lambda1",
          "States": {
            "Lambda1": {
              "Type": "Task",
              "Resource": "arn:aws:lambda:REGION:ACCOUNT:function:aeo-analysis-1",
              "End": true
            }
          }
        },
        {
          "StartAt": "Lambda2",
          "States": {
            "Lambda2": {
              "Type": "Task",
              "Resource": "arn:aws:lambda:REGION:ACCOUNT:function:aeo-analysis-2",
              "End": true
            }
          }
        },
        {
          "StartAt": "Lambda3",
          "States": {
            "Lambda3": {
              "Type": "Task",
              "Resource": "arn:aws:lambda:REGION:ACCOUNT:function:aeo-analysis-3",
              "End": true
            }
          }
        },
        {
          "StartAt": "Lambda4",
          "States": {
            "Lambda4": {
              "Type": "Task",
              "Resource": "arn:aws:lambda:REGION:ACCOUNT:function:aeo-analysis-4",
              "End": true
            }
          }
        }
      ],
      "End": true
    }
  }
}
```

### 6. Test Invocation

**Request Body:**
```json
{
  "scanId": "your-scan-uuid",
  "brandName": "YourBrandName"
}
```

**Expected Response:**
```json
{
  "success": true,
  "lambdaIndex": 0,
  "questionsAnalyzed": 20,
  "categories": ["Budget-Friendly", "Premium-Focused"]
}
```

## Backend Integration

Add this to your backend after scan completion:

```javascript
// Trigger Lambda analysis via API Gateway or Step Functions
const triggerLambdaAnalysis = async (scanId, brandName) => {
  const apiGatewayUrl = process.env.LAMBDA_ANALYSIS_URL;
  
  const response = await fetch(apiGatewayUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scanId, brandName }),
  });
  
  return response.json();
};
```

## Security Best Practices

1. **Use AWS Secrets Manager** for GEMINI_API_KEY
2. **Enable VPC** for Lambda functions (optional)
3. **Set up CloudWatch Logs** for monitoring
4. **Enable API Gateway API Keys** for authentication
5. **Use IAM roles** with least privilege

## Cost Estimation

- Lambda: ~$0.000016 per second (1024 MB)
- Gemini API: ~$0.00125 per 1K tokens
- DynamoDB: Pay-per-request
- **Per scan**: ~$0.50 - $1.00 (100 questions analyzed)

## Troubleshooting

**Timeout Errors:**
- Increase Lambda timeout to 5 minutes
- Check Gemini API rate limits

**DynamoDB Update Errors:**
- Verify table exists
- Check IAM permissions
- Use conditional updates if needed

**S3 Access Errors:**
- Verify bucket name and region
- Check IAM S3 read permissions
- Ensure files exist at expected paths
