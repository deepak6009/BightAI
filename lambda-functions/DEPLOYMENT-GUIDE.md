# Score Calculator Lambda - Quick Deployment Guide

## What Was Created

✅ **New DynamoDB Table**: `aeo_overall_summary`
  - Stores AI Visibility Scores and performance summaries
  - Already initialized and ready to use

✅ **Lambda Function**: `score-calculator.js`
  - Calculates AI Visibility Score (0-100)
  - Processes completed scans automatically
  - Updates every 10 seconds via EventBridge

✅ **Deployment Files**:
  - `score-calculator-deploy.sh` - One-command deployment script
  - `eventbridge-config.json` - EventBridge configuration
  - `test-score-calculator.js` - Local testing script

## Quick Start (3 Steps)

### Step 1: Test Locally (Optional)

```bash
cd lambda-functions
node test-score-calculator.js
```

Expected output:
```
🧪 Testing Score Calculator...

📊 Test Results:
================

Brand: Tesla
Scan ID: test-scan-123

🎯 AI Visibility Score: 72/100

Score Breakdown:
  • Brand Mention Rate: 32.00/40
  • Average Rank Score: 21.25/25
  • Sentiment Score: 13.33/20
  • Category Coverage: 7.50/15

✅ Test completed successfully!
```

### Step 2: Deploy to AWS

```bash
cd lambda-functions
./score-calculator-deploy.sh
```

This script will:
1. ✅ Create IAM role with DynamoDB permissions
2. ✅ Package and deploy Lambda function
3. ✅ Create EventBridge rule (triggers every 10 seconds)
4. ✅ Connect EventBridge to Lambda

**Requirements**:
- AWS CLI configured (`aws configure`)
- AWS credentials with Lambda, IAM, and EventBridge permissions
- Environment variables: `AWS_REGION` (defaults to us-east-1)

### Step 3: Monitor & Verify

**View CloudWatch Logs:**
```bash
aws logs tail /aws/lambda/aeo-score-calculator --follow
```

**Test Manual Invocation:**
```bash
aws lambda invoke \
  --function-name aeo-score-calculator \
  --payload '{}' \
  response.json

cat response.json
```

**Expected response:**
```json
{
  "statusCode": 200,
  "body": {
    "message": "Score calculation completed",
    "processed": 2,
    "skipped": 1,
    "errors": 0
  }
}
```

## How It Works

```
┌─────────────────────────────────────────────────┐
│  EventBridge (every 10 seconds)                 │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  Lambda: aeo-score-calculator                   │
│  1. Scan lambda_answer_analysis                 │
│  2. Find records with processed: false          │
│  3. Check if all 5 lambdas completed            │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  Data Collection                                │
│  • aeo_questions (100 questions)                │
│  • aeo_summary (brand name, userUuid)           │
│  • lambda_answer_analysis (all analysis data)   │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  Score Calculation                              │
│  • Brand Mention Rate (40%)                     │
│  • Average Rank Score (25%)                     │
│  • Sentiment Score (20%)                        │
│  • Category Coverage (15%)                      │
│  = AI Visibility Score (0-100)                  │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  Store Results in aeo_overall_summary           │
│  • scanUuid, userUuid, brandName                │
│  • aiVisibilityScore                            │
│  • sentimentBreakdown                           │
│  • topCompetitorsMentioned                      │
│  • weakCategories, strongCategories             │
│  • modelScores (ChatGPT vs Gemini)              │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  Mark as Processed                              │
│  lambda_answer_analysis.processed = true        │
└─────────────────────────────────────────────────┘
```

## Verification Checklist

After deployment, verify:

- [ ] Lambda function exists: `aws lambda get-function --function-name aeo-score-calculator`
- [ ] EventBridge rule exists: `aws events describe-rule --name aeo-score-calculator-trigger`
- [ ] Rule is ENABLED and triggers every 10 seconds
- [ ] Lambda has permissions to read/write DynamoDB tables
- [ ] CloudWatch logs show successful invocations
- [ ] Test scan gets processed and score appears in `aeo_overall_summary`

## Data Flow Example

**Input (lambda_answer_analysis):**
```json
{
  "scanId": "scan-123",
  "processed": false,
  "lambdaStatus": {
    "lambda0": "completed",
    "lambda1": "completed",
    "lambda2": "completed",
    "lambda3": "completed",
    "lambda4": "completed"
  },
  "chatgpt": {
    "1": { "brandMentioned": true, "brandRank": 1, "sentiment": "positive", ... },
    "2": { "brandMentioned": true, "brandRank": 2, "sentiment": "neutral", ... },
    ...
  },
  "gemini": { ... }
}
```

**Output (aeo_overall_summary):**
```json
{
  "scanUuid": "scan-123",
  "userUuid": "user-456",
  "brandName": "Tesla",
  "aiVisibilityScore": 73,
  "brandMentionRate": 0.68,
  "brandRankScore": 0.52,
  "sentimentBreakdown": {
    "positive": 92,
    "neutral": 30,
    "negative": 14
  },
  "topCompetitorsMentioned": [
    { "name": "Ford", "count": 45 },
    { "name": "Toyota", "count": 32 }
  ],
  "weakCategories": ["Comparison Queries"],
  "strongCategories": ["Best / Top List", "Feature / Specification-Based"],
  "modelScores": {
    "chatgpt": { "aiVisibilityScore": 71, "mentionRate": 0.66 },
    "gemini": { "aiVisibilityScore": 75, "mentionRate": 0.70 }
  },
  "createdAt": "2025-11-22T10:30:00Z",
  "updatedAt": "2025-11-22T10:30:00Z"
}
```

## Troubleshooting

### Lambda not triggering

**Check EventBridge rule:**
```bash
aws events describe-rule --name aeo-score-calculator-trigger
```

**Verify target:**
```bash
aws events list-targets-by-rule --rule aeo-score-calculator-trigger
```

### No scans processed

**Check if records exist:**
```bash
aws dynamodb scan --table-name lambda_answer_analysis --filter-expression "attribute_not_exists(processed)" --limit 5
```

**Verify lambda status:**
- All 5 lambdas (lambda0-lambda4) must have status "completed"

### Permission errors

**Check IAM role:**
```bash
aws iam get-role-policy --role-name aeo-lambda-execution-role --policy-name aeo-dynamodb-access
```

**Required tables:**
- lambda_answer_analysis (read, update)
- aeo_questions (read)
- aeo_summary (read)
- aeo_overall_summary (write)

## Cost Estimate

**Free Tier Coverage:**
- EventBridge: 1M events/month (free) - Uses ~260K/month ✅
- Lambda: 1M requests/month (free) - Most return immediately ✅
- DynamoDB: 25GB storage (free), 25 RCU + 25 WCU (free) ✅

**Expected Monthly Cost:** $0.00 - $1.00 (within free tier for moderate usage)

## Next Steps

1. ✅ Deploy Lambda function
2. ✅ Verify EventBridge trigger is working
3. ✅ Monitor first few invocations in CloudWatch
4. ✅ Test with a real scan completion
5. ✅ Query `aeo_overall_summary` to see results
6. 🔄 Integrate score display in your frontend

## Support

For issues or questions:
- Check CloudWatch Logs: `/aws/lambda/aeo-score-calculator`
- Review README: `score-calculator-README.md`
- Test locally: `node test-score-calculator.js`
