# S3 Category Naming Fix

## Problem Identified
Some categories weren't returning answers because S3 was treating forward slashes `/` in category names as directory separators.

### Root Cause
Category names like:
- `Budget-Friendly / Price-Based`
- `Best / Top List`
- `Feature / Specification-Based`

Were being transformed to:
```
.replace(/\s+/g, "_").toLowerCase()
```

Resulting in S3 keys like:
```
budget-friendly_/_price-based.json
best_/_top_list.json
```

**S3 interpreted these as nested folders:**
```
budget-friendly_/
  _/
    price-based.json
```

But Lambda was looking for:
```
budget-friendly_/_price-based.json  ← Single file (doesn't exist!)
```

## Solution
Changed the transformation to replace **both spaces AND slashes** with hyphens:
```javascript
// OLD (BROKEN)
categoryName.replace(/\s+/g, "_").toLowerCase()

// NEW (FIXED)
categoryName.replace(/[\s/]+/g, "-").toLowerCase()
```

### New S3 File Names
| Category Name | Old S3 Key (Broken) | New S3 Key (Fixed) |
|---------------|---------------------|-------------------|
| Budget-Friendly / Price-Based | `budget-friendly_/_price-based.json` | `budget-friendly-price-based.json` ✅ |
| Comparison Queries | `comparison_queries.json` | `comparison-queries.json` ✅ |
| Best / Top List | `best_/_top_list.json` | `best-top-list.json` ✅ |
| Feature / Specification-Based | `feature_/_specification-based.json` | `feature-specification-based.json` ✅ |
| Alternative / Replacement | `alternative_/_replacement.json` | `alternative-replacement.json` ✅ |
| Use-Case / Audience-Specific | `use-case_/_audience-specific.json` | `use-case-audience-specific.json` ✅ |
| Problem-Solving / Pain-Point | `problem-solving_/_pain-point.json` | `problem-solving-pain-point.json` ✅ |
| Opinion / Recommendation | `opinion_/_recommendation.json` | `opinion-recommendation.json` ✅ |
| High Purchase Intent | `high_purchase_intent.json` | `high-purchase-intent.json` ✅ |
| Local / Region-Based | `local_/_region-based.json` | `local-region-based.json` ✅ |

## Files Updated

### Backend (server/lib/final-storage.ts)
**Line 287:** Changed S3 path construction in `storeBatchAnswers()`
```javascript
const s3Path = `${userUuid}/${scanUuid}/${model}/${categoryName.replace(/[\s/]+/g, "-").toLowerCase()}.json`;
```

### Lambda (lambda-functions/index.js)
**Line 47:** Changed S3 path construction in `getS3JsonFile()`
```javascript
const formattedCategoryName = categoryName.replace(/[\s/]+/g, "-").toLowerCase();
```

## Deployment Required

### 1. Backend (Already Running)
✅ Server restarted automatically - new scans will use correct format

### 2. Lambda Functions (Manual Deployment)
❌ **You must redeploy all 5 Lambda functions** with the updated code

**Steps:**
1. Download `lambda-functions/index.js` from Replit
2. For each Lambda (aeo-analysis-0 through aeo-analysis-4):
   - Open in AWS Lambda Console
   - Replace `index.js` content
   - Click **Deploy**

## Testing
After deployment:
1. Run a **new scan** (old scans used wrong S3 structure)
2. All 10 categories should now return answers
3. Lambda should complete in ~10-15 seconds (not 5+ minutes)

## Expected S3 Structure (New Scans)
```
aeoforbuildthon/
  {userUuid}/
    {scanUuid}/
      chat-gpt/
        budget-friendly-price-based.json ✅
        comparison-queries.json ✅
        best-top-list.json ✅
        feature-specification-based.json ✅
        alternative-replacement.json ✅
        use-case-audience-specific.json ✅
        problem-solving-pain-point.json ✅
        opinion-recommendation.json ✅
        high-purchase-intent.json ✅
        local-region-based.json ✅
      gemini/
        (same 10 files)
```

## Note on Old Scans
Scans created **before this fix** have data in the old nested folder structure and **won't work** with the new code. Only **new scans** created after deploying this fix will work correctly.
