# Category-Level Scoring Update

## 🎯 New Feature: Category-Level Performance Metrics

The AI Visibility Score Calculator now includes **detailed scoring for each of the 10 question categories**, providing granular insights into brand performance across different query types.

## 📊 What's New

### Category-Level Metrics

For each of the 10 categories, the system now calculates:

1. **Score (0-100)** - Overall category performance score
2. **Brand Mention Rate** - Percentage of times brand was mentioned in this category
3. **Average Rank** - Average position of brand when mentioned in this category
4. **Total Answers** - Number of questions in this category
5. **Brand Mentions** - Count of times brand was mentioned

### Category Score Formula

```javascript
// Category Score Calculation (0-100)
// 60% based on brand mention rate
// 40% based on rank quality (using 1/rank formula)

mentionComponent = (brandMentions / totalAnswers) × 60
rankComponent = average(1 / brandRank) × 40

categoryScore = mentionComponent + rankComponent
```

**Example:**
```
Category: "Budget-Friendly / Price-Based"
Total Answers: 20 (10 ChatGPT + 10 Gemini)
Brand Mentions: 16
Average Rank: 1.5

Mention Rate: 16/20 = 0.80
Mention Component: 0.80 × 60 = 48 points

Rank Score: average(1/1, 1/2, 1/1, ...) = 0.75
Rank Component: 0.75 × 40 = 30 points

Category Score: 48 + 30 = 78/100
```

## 🗂️ Data Structure

### Database Schema Update

The `aeo_overall_summary` table now includes:

```typescript
interface OverallSummary {
  // ... existing fields ...
  
  categoryScores: {
    [categoryName: string]: {
      score: number;              // Score out of 100 for this category
      brandMentionRate: number;   // Mention ratio for this category (0-1)
      averageRank: number;        // Average brand rank in this category
      totalAnswers: number;       // Total answers in this category
      brandMentions: number;      // Number of times brand mentioned
    };
  };
}
```

### Example Output

```json
{
  "scanUuid": "scan-123",
  "aiVisibilityScore": 73,
  
  "categoryScores": {
    "Budget-Friendly / Price-Based": {
      "score": 78,
      "brandMentionRate": 0.80,
      "averageRank": 1.5,
      "totalAnswers": 20,
      "brandMentions": 16
    },
    "Comparison Queries": {
      "score": 45,
      "brandMentionRate": 0.50,
      "averageRank": 2.3,
      "totalAnswers": 20,
      "brandMentions": 10
    },
    "Best / Top List": {
      "score": 92,
      "brandMentionRate": 0.95,
      "averageRank": 1.1,
      "totalAnswers": 20,
      "brandMentions": 19
    },
    "Feature / Specification-Based": {
      "score": 65,
      "brandMentionRate": 0.70,
      "averageRank": 1.8,
      "totalAnswers": 20,
      "brandMentions": 14
    },
    "Alternative / Replacement": {
      "score": 30,
      "brandMentionRate": 0.35,
      "averageRank": 3.2,
      "totalAnswers": 20,
      "brandMentions": 7
    },
    "Use-Case / Audience-Specific": {
      "score": 88,
      "brandMentionRate": 0.90,
      "averageRank": 1.2,
      "totalAnswers": 20,
      "brandMentions": 18
    },
    "Problem-Solving / Pain-Point": {
      "score": 55,
      "brandMentionRate": 0.60,
      "averageRank": 2.1,
      "totalAnswers": 20,
      "brandMentions": 12
    },
    "Opinion / Recommendation": {
      "score": 82,
      "brandMentionRate": 0.85,
      "averageRank": 1.4,
      "totalAnswers": 20,
      "brandMentions": 17
    },
    "High Purchase Intent": {
      "score": 70,
      "brandMentionRate": 0.75,
      "averageRank": 1.7,
      "totalAnswers": 20,
      "brandMentions": 15
    },
    "Local / Region-Based": {
      "score": 40,
      "brandMentionRate": 0.45,
      "averageRank": 2.8,
      "totalAnswers": 20,
      "brandMentions": 9
    }
  }
}
```

## 📈 Use Cases

### 1. Identify Strong Categories
```javascript
// Find categories where brand performs well
const strongCategories = Object.entries(summary.categoryScores)
  .filter(([_, data]) => data.score >= 70)
  .sort((a, b) => b[1].score - a[1].score);

console.log("Top performing categories:");
strongCategories.forEach(([category, data]) => {
  console.log(`${category}: ${data.score}/100`);
});
```

### 2. Identify Weak Categories
```javascript
// Find categories needing improvement
const weakCategories = Object.entries(summary.categoryScores)
  .filter(([_, data]) => data.score < 50)
  .sort((a, b) => a[1].score - b[1].score);

console.log("Categories needing optimization:");
weakCategories.forEach(([category, data]) => {
  console.log(`${category}: ${data.score}/100 (Mention: ${data.brandMentionRate*100}%, Rank: ${data.averageRank})`);
});
```

### 3. Category Comparison
```javascript
// Compare brand performance across categories
const categoryRankings = Object.entries(summary.categoryScores)
  .map(([category, data]) => ({
    category,
    score: data.score,
    mentionRate: data.brandMentionRate,
    avgRank: data.averageRank
  }))
  .sort((a, b) => b.score - a.score);

// Create visualization data
const chartData = categoryRankings.map(item => ({
  category: item.category.substring(0, 20), // Truncate for chart
  score: item.score,
  mentions: item.mentionRate * 100
}));
```

## 🎨 Frontend Visualization Ideas

### 1. Category Performance Bar Chart
```jsx
<BarChart data={categoryRankings}>
  <Bar dataKey="score" fill="#0088ff" />
  <XAxis dataKey="category" angle={-45} />
  <YAxis domain={[0, 100]} />
</BarChart>
```

### 2. Category Heatmap
```jsx
// Show all 10 categories with color-coded scores
<div className="grid grid-cols-2 gap-4">
  {Object.entries(categoryScores).map(([category, data]) => (
    <div 
      key={category}
      className={`p-4 rounded ${
        data.score >= 70 ? 'bg-green-100' :
        data.score >= 50 ? 'bg-yellow-100' :
        'bg-red-100'
      }`}
    >
      <h3>{category}</h3>
      <div className="text-3xl font-bold">{data.score}/100</div>
      <div className="text-sm">
        {data.brandMentions}/{data.totalAnswers} mentions
        (Avg Rank: {data.averageRank})
      </div>
    </div>
  ))}
</div>
```

### 3. Radar Chart
```jsx
<RadarChart data={categoryRankings}>
  <PolarGrid />
  <PolarAngleAxis dataKey="category" />
  <PolarRadiusAxis domain={[0, 100]} />
  <Radar dataKey="score" fill="#0088ff" fillOpacity={0.6} />
</RadarChart>
```

## 🧪 Testing

Test script output shows category-level scores:

```bash
cd lambda-functions
node test-score-calculator.js
```

**Output:**
```
📊 Category-Level Scores:
=========================

Budget-Friendly / Price-Based:
  Score: 100/100
  Mention Rate: 100% (2/2)
  Avg Rank: 1.00

Comparison Queries:
  Score: 90/100
  Mention Rate: 100% (2/2)
  Avg Rank: 1.50

Feature / Specification-Based:
  Score: 90/100
  Mention Rate: 100% (2/2)
  Avg Rank: 1.50

Alternative / Replacement:
  Score: 87/100
  Mention Rate: 100% (2/2)
  Avg Rank: 2.00
```

## 📋 Updated Files

1. ✅ `server/lib/final-schema.ts` - Added `categoryScores` field to OverallSummary interface
2. ✅ `lambda-functions/score-calculator.js` - Added category-level scoring calculation
3. ✅ `lambda-functions/test-score-calculator.js` - Added category score display in tests

## 🚀 Deployment

**No additional deployment needed!** 

The updated Lambda function will automatically:
1. Calculate category-level scores for all new scans
2. Store the data in the existing `aeo_overall_summary` table
3. Make the data available immediately for frontend queries

If you've already deployed the Lambda, simply redeploy with:
```bash
cd lambda-functions
./score-calculator-deploy.sh
```

## 🔍 Querying Category Scores

```javascript
// Fetch overall summary with category scores
const summary = await docClient.send(new GetCommand({
  TableName: "aeo_overall_summary",
  Key: { scanUuid: scanId }
}));

// Access category-level data
const budgetScore = summary.Item.categoryScores["Budget-Friendly / Price-Based"];
console.log(`Budget category score: ${budgetScore.score}/100`);
console.log(`Mention rate: ${budgetScore.brandMentionRate}`);
console.log(`Average rank: ${budgetScore.averageRank}`);
```

## 💡 Insights & Optimization

### Interpreting Category Scores

**High Score (70-100):**
- Strong brand visibility in this category
- Frequently mentioned and ranked highly
- **Action:** Maintain momentum, consider content amplification

**Medium Score (40-69):**
- Moderate visibility, room for improvement
- May need better content or SEO optimization
- **Action:** Create targeted content for this category

**Low Score (0-39):**
- Weak visibility, significant opportunity
- Brand rarely mentioned or ranked poorly
- **Action:** Investigate competitor strategies, create comprehensive content

### Category-Specific Optimization

Based on category scores, you can:
1. **Create targeted content** for weak categories
2. **Optimize existing content** for medium-performing categories
3. **Analyze competitor strategies** in categories where brand ranks poorly
4. **Double down on strengths** in high-performing categories
5. **Track improvement** over time by comparing scans

## 🎯 Benefits

1. **Granular Insights** - Understand performance at category level, not just overall
2. **Targeted Optimization** - Focus efforts on specific weak areas
3. **Competitive Analysis** - See where competitors dominate each category
4. **Content Strategy** - Data-driven decisions about content creation
5. **Progress Tracking** - Monitor category-level improvements over time

---

**Note:** Category-level scoring uses the same data as the overall score but provides deeper visibility into performance across different query types. This enables more strategic optimization and content planning.
