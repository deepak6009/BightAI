# AI Visibility Score Calculator Lambda

## Overview

This Lambda function automatically calculates the AI Visibility Score for completed scans. It runs every 10 seconds via EventBridge and processes scans where all 5 analysis lambdas have completed.

## Architecture

```
EventBridge (every 10s)
    ↓
Score Calculator Lambda
    ↓
Scan lambda_answer_analysis → Check if all lambdas completed
    ↓
Fetch data (questions, answers, summary)
    ↓
Calculate AI Visibility Score
    ↓
Store in aeo_overall_summary table
    ↓
Mark as processed
```

## AI Visibility Score Formula

### Components (Total: 100 points)

1. **Brand Mention Rate (40%)**
   - Percentage of questions where brand was mentioned
   - Formula: `(# mentions / total questions) × 40`

2. **Average Rank Score (25%)**
   - Quality of brand positioning when mentioned
   - Formula: `average(1 / brandRank) × 25`
   - Rank 1 = 1.0, Rank 2 = 0.5, Rank 3 = 0.33, etc.

3. **Sentiment Score (20%)**
   - Positive/neutral/negative sentiment analysis
   - Formula: `(pos×1 + neutral×0.5 + neg×0) / mentions × 20`

4. **Category Coverage Score (15%)**
   - Brand visibility across all 10 question categories
   - Formula: `(# categories with mentions / 10) × 15`

### Example Calculation

```javascript
// Given 200 answers (100 ChatGPT + 100 Gemini)
brandMentions: 136 out of 200
avgRank: 1.8 (mostly rank 1 or 2)
sentiment: 92 positive, 30 neutral, 14 negative
categoryCoverage: 8 out of 10 categories

// Score calculation:
mentionRate = 136/200 × 40 = 27.2
rankScore = (1/1.8) × 25 = 13.9
sentimentScore = (92×1 + 30×0.5 + 14×0) / 136 × 20 = 15.9
coverageScore = 8/10 × 15 = 12.0

// Final Score: 27.2 + 13.9 + 15.9 + 12.0 = 69/100
```

## Output Data Structure

```javascript
{
  "scanUuid": "scan-123",
  "userUuid": "user-456",
  "brandName": "Tesla",
  
  // Main Score
  "aiVisibilityScore": 73,
  "brandMentionRate": 0.68,
  "brandRankScore": 0.52,
  
  // Sentiment Breakdown
  "sentimentBreakdown": {
    "positive": 92,
    "neutral": 30,
    "negative": 14
  },
  
  // Category Coverage (10 categories)
  "categoryCoverage": {
    "Budget-Friendly / Price-Based": true,
    "Comparison Queries": false,
    "Best / Top List": true,
    // ... all 10 categories
  },
  
  // Competitor Analysis
  "topCompetitorsMentioned": [
    { "name": "Hyundai", "count": 45 },
    { "name": "Ford", "count": 38 },
    { "name": "Toyota", "count": 32 }
  ],
  
  // Category Performance
  "weakCategories": [
    "Comparison Queries",
    "Alternative / Replacement"
  ],
  "strongCategories": [
    "Best / Top List",
    "Feature / Specification-Based",
    "Opinion / Recommendation"
  ],
  
  // Model-Specific Scores
  "modelScores": {
    "chatgpt": {
      "aiVisibilityScore": 71,
      "mentionRate": 0.66,
      "avgRank": 0.54
    },
    "gemini": {
      "aiVisibilityScore": 75,
      "mentionRate": 0.70,
      "avgRank": 0.50
    }
  },
  
  "createdAt": "2025-11-22T10:30:00Z",
  "updatedAt": "2025-11-22T10:30:00Z"
}
```

## Deployment

### 1. Create Lambda Function

```bash
# Upload to AWS Lambda
zip -r score-calculator.zip score-calculator.js
aws lambda create-function \
  --function-name aeo-score-calculator \
  --runtime nodejs20.x \
  --handler score-calculator.handler \
  --role arn:aws:iam::YOUR_ACCOUNT:role/lambda-execution-role \
  --zip-file fileb://score-calculator.zip \
  --timeout 60 \
  --memory-size 512 \
  --environment Variables="{
    AWS_REGION=us-east-1
  }"
```

### 2. Create EventBridge Rule (Every 10 Seconds)

```bash
# Create rule
aws events put-rule \
  --name aeo-score-calculator-trigger \
  --schedule-expression "rate(10 seconds)" \
  --state ENABLED \
  --description "Triggers AI Visibility Score calculation every 10 seconds"

# Add Lambda permission
aws lambda add-permission \
  --function-name aeo-score-calculator \
  --statement-id aeo-eventbridge-invoke \
  --action lambda:InvokeFunction \
  --principal events.amazonaws.com \
  --source-arn arn:aws:events:us-east-1:YOUR_ACCOUNT:rule/aeo-score-calculator-trigger

# Add target
aws events put-targets \
  --rule aeo-score-calculator-trigger \
  --targets "Id"="1","Arn"="arn:aws:lambda:us-east-1:YOUR_ACCOUNT:function:aeo-score-calculator"
```

### 3. Alternative: AWS Console Setup

**EventBridge Console:**
1. Go to Amazon EventBridge → Rules
2. Click "Create rule"
3. Name: `aeo-score-calculator-trigger`
4. Rule type: Schedule
5. Schedule pattern: Rate-based schedule
6. Rate expression: `rate(10 seconds)` or use cron: `cron(0/10 * * * ? *)`
7. Target: Lambda function `aeo-score-calculator`
8. Create rule

## IAM Permissions Required

```json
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
        "arn:aws:dynamodb:us-east-1:*:table/lambda_answer_analysis",
        "arn:aws:dynamodb:us-east-1:*:table/aeo_questions",
        "arn:aws:dynamodb:us-east-1:*:table/aeo_summary",
        "arn:aws:dynamodb:us-east-1:*:table/aeo_overall_summary"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

## Testing

### Manual Invocation

```bash
# Test the lambda directly
aws lambda invoke \
  --function-name aeo-score-calculator \
  --payload '{}' \
  response.json

cat response.json
```

### Expected Output

```json
{
  "statusCode": 200,
  "body": {
    "message": "Score calculation completed",
    "processed": 3,
    "skipped": 2,
    "errors": 0,
    "details": {
      "processedScans": ["scan-123", "scan-456", "scan-789"],
      "skippedScans": ["scan-abc", "scan-def"],
      "errorScans": []
    }
  }
}
```

## Monitoring

### CloudWatch Logs

- Log group: `/aws/lambda/aeo-score-calculator`
- Key metrics:
  - Processed count per run
  - Skipped count (incomplete lambdas)
  - Error count
  - Average execution time

### CloudWatch Metrics

- Invocations (every 10 seconds)
- Duration (should be < 10s)
- Errors
- Concurrent executions

## Troubleshooting

### Common Issues

1. **No records processed**
   - Check if lambda_answer_analysis table has records with `processed: false`
   - Verify all 5 lambdas (lambda0-lambda4) have status "completed"

2. **Missing data errors**
   - Ensure aeo_questions and aeo_summary tables exist
   - Verify scanUuid matches across all tables

3. **Score calculation errors**
   - Check that chatgpt/gemini objects have valid data structure
   - Verify brandMentioned, brandRank, sentiment fields exist

4. **Timeout issues**
   - Increase Lambda timeout (default: 60s)
   - Consider batch processing if too many records

## Best Practices

1. **Error Handling**: Lambda continues processing even if one record fails
2. **Idempotency**: Re-running for same scan will update the score
3. **Performance**: Scans DynamoDB efficiently with FilterExpression
4. **Logging**: Detailed logs for debugging and monitoring

## Cost Optimization

- **EventBridge**: ~6 invocations/minute × 43,200 minutes/month = ~260K invocations/month (free tier: 1M/month)
- **Lambda**: Most invocations will be quick (no records) = minimal cost
- **DynamoDB**: Scan operation on small table = minimal cost
- **Total**: Should stay within free tier for moderate usage
