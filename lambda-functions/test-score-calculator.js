/**
 * Local test script for Score Calculator Lambda
 * Run with: node test-score-calculator.js
 */

// Mock AWS SDK for local testing
const mockData = {
  unprocessedScans: [
    {
      scanId: "test-scan-123",
      lambdaStatus: {
        lambda0: "completed",
        lambda1: "completed",
        lambda2: "completed",
        lambda3: "completed",
        lambda4: "completed"
      },
      chatgpt: {
        "1": { brandMentioned: true, brandRank: 1, sentiment: "positive", competitors: [{ name: "Ford", rank: 2 }] },
        "2": { brandMentioned: true, brandRank: 2, sentiment: "neutral", competitors: [{ name: "Ford", rank: 1 }] },
        "3": { brandMentioned: false, brandRank: null, sentiment: "neutral", competitors: [{ name: "Ford", rank: 1 }] },
        "4": { brandMentioned: true, brandRank: 1, sentiment: "positive", competitors: [{ name: "Toyota", rank: 2 }] },
        "5": { brandMentioned: true, brandRank: 3, sentiment: "neutral", competitors: [{ name: "Ford", rank: 1 }] }
      },
      gemini: {
        "1": { brandMentioned: true, brandRank: 1, sentiment: "positive", competitors: [{ name: "Ford", rank: 2 }] },
        "2": { brandMentioned: true, brandRank: 1, sentiment: "positive", competitors: [{ name: "Ford", rank: 2 }] },
        "3": { brandMentioned: false, brandRank: null, sentiment: "neutral", competitors: [{ name: "Ford", rank: 1 }] },
        "4": { brandMentioned: true, brandRank: 2, sentiment: "neutral", competitors: [{ name: "Toyota", rank: 1 }] },
        "5": { brandMentioned: true, brandRank: 1, sentiment: "positive", competitors: [{ name: "Ford", rank: 2 }] }
      }
    }
  ],
  questions: {
    scanUuid: "test-scan-123",
    userUuid: "user-456",
    questions: [
      { qid: 1, category: "Budget-Friendly / Price-Based", text: "What are the best budget electric cars?" },
      { qid: 2, category: "Comparison Queries", text: "Tesla vs Ford comparison" },
      { qid: 3, category: "Best / Top List", text: "Top 10 electric cars" },
      { qid: 4, category: "Feature / Specification-Based", text: "Electric cars with autopilot" },
      { qid: 5, category: "Alternative / Replacement", text: "Alternatives to Tesla Model 3" }
    ]
  },
  summary: {
    scanUuid: "test-scan-123",
    userUuid: "user-456",
    brandName: "Tesla"
  }
};

// Import the calculator logic (would need to extract the function)
const CATEGORY_NAMES = [
  "Budget-Friendly / Price-Based",
  "Comparison Queries",
  "Best / Top List",
  "Feature / Specification-Based",
  "Alternative / Replacement",
  "Use-Case / Audience-Specific",
  "Problem-Solving / Pain-Point",
  "Opinion / Recommendation",
  "High Purchase Intent",
  "Local / Region-Based"
];

function calculateVisibilityScore(analysisData, questionsData) {
  const { chatgpt = {}, gemini = {} } = analysisData;
  const questions = questionsData.questions || [];
  
  const allAnswers = [];
  
  Object.entries(chatgpt).forEach(([qid, data]) => {
    if (data && typeof data === 'object') {
      const question = questions.find(q => q.qid === parseInt(qid));
      allAnswers.push({
        qid: parseInt(qid),
        category: question?.category || 'Unknown',
        brandMentioned: data.brandMentioned || false,
        brandRank: data.brandRank,
        sentiment: data.sentiment || 'neutral',
        competitors: data.competitors || [],
        model: 'chatgpt'
      });
    }
  });
  
  Object.entries(gemini).forEach(([qid, data]) => {
    if (data && typeof data === 'object') {
      const question = questions.find(q => q.qid === parseInt(qid));
      allAnswers.push({
        qid: parseInt(qid),
        category: question?.category || 'Unknown',
        brandMentioned: data.brandMentioned || false,
        brandRank: data.brandRank,
        sentiment: data.sentiment || 'neutral',
        competitors: data.competitors || [],
        model: 'gemini'
      });
    }
  });
  
  if (allAnswers.length === 0) return null;
  
  // 1. Brand Mention Rate (40%)
  const totalAnswers = allAnswers.length;
  const mentionedCount = allAnswers.filter(a => a.brandMentioned).length;
  const brandMentionRate = mentionedCount / totalAnswers;
  const mentionRateScore = brandMentionRate * 40;
  
  // 2. Average Rank Score (25%)
  const mentionedAnswers = allAnswers.filter(a => a.brandMentioned && a.brandRank !== null);
  let avgRankScore = 0;
  if (mentionedAnswers.length > 0) {
    const rankScoreSum = mentionedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0);
    avgRankScore = (rankScoreSum / mentionedAnswers.length) * 25;
  }
  
  // 3. Sentiment Score (20%)
  const sentiments = allAnswers.filter(a => a.brandMentioned);
  let sentimentScore = 0;
  if (sentiments.length > 0) {
    const positiveCount = sentiments.filter(s => s.sentiment === 'positive').length;
    const neutralCount = sentiments.filter(s => s.sentiment === 'neutral').length;
    const negativeCount = sentiments.filter(s => s.sentiment === 'negative').length;
    
    const sentimentValue = (positiveCount * 1 + neutralCount * 0.5 + negativeCount * 0) / sentiments.length;
    sentimentScore = sentimentValue * 20;
  }
  
  // 4. Category Coverage Score (15%)
  const categoriesWithMentions = new Set();
  allAnswers.forEach(a => {
    if (a.brandMentioned) {
      categoriesWithMentions.add(a.category);
    }
  });
  const categoryCoverageRate = categoriesWithMentions.size / CATEGORY_NAMES.length;
  const categoryCoverageScore = categoryCoverageRate * 15;
  
  const finalScore = Math.round(mentionRateScore + avgRankScore + sentimentScore + categoryCoverageScore);
  
  // Calculate category-level scores
  const categoryScores = {};
  CATEGORY_NAMES.forEach(cat => {
    const categoryAnswers = allAnswers.filter(a => a.category === cat);
    const totalAnswers = categoryAnswers.length;
    
    if (totalAnswers === 0) {
      categoryScores[cat] = {
        score: 0,
        brandMentionRate: 0,
        averageRank: 0,
        totalAnswers: 0,
        brandMentions: 0
      };
      return;
    }
    
    const brandMentionedAnswers = categoryAnswers.filter(a => a.brandMentioned);
    const brandMentions = brandMentionedAnswers.length;
    const brandMentionRate = brandMentions / totalAnswers;
    
    const rankedAnswers = brandMentionedAnswers.filter(a => a.brandRank !== null && a.brandRank > 0);
    let averageRank = 0;
    let rankScore = 0;
    
    if (rankedAnswers.length > 0) {
      const totalRank = rankedAnswers.reduce((sum, a) => sum + a.brandRank, 0);
      averageRank = totalRank / rankedAnswers.length;
      
      const rankScoreSum = rankedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0);
      rankScore = rankScoreSum / rankedAnswers.length;
    }
    
    const mentionComponent = brandMentionRate * 60;
    const rankComponent = rankScore * 40;
    const categoryScore = Math.round(mentionComponent + rankComponent);
    
    categoryScores[cat] = {
      score: categoryScore,
      brandMentionRate: Math.round(brandMentionRate * 100) / 100,
      averageRank: Math.round(averageRank * 100) / 100,
      totalAnswers,
      brandMentions
    };
  });

  // Calculate model-specific scores
  const chatgptAnswers = allAnswers.filter(a => a.model === 'chatgpt');
  const geminiAnswers = allAnswers.filter(a => a.model === 'gemini');
  
  const calculateModelScore = (modelAnswers) => {
    if (modelAnswers.length === 0) return 0;
    
    const mentions = modelAnswers.filter(a => a.brandMentioned).length;
    const mentionRate = mentions / modelAnswers.length;
    
    const rankedAnswers = modelAnswers.filter(a => a.brandMentioned && a.brandRank !== null);
    const avgRank = rankedAnswers.length > 0 
      ? rankedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0) / rankedAnswers.length 
      : 0;
    
    const modelSentiments = modelAnswers.filter(a => a.brandMentioned);
    let modelSentimentScore = 0;
    if (modelSentiments.length > 0) {
      const pos = modelSentiments.filter(s => s.sentiment === 'positive').length;
      const neu = modelSentiments.filter(s => s.sentiment === 'neutral').length;
      modelSentimentScore = (pos * 1 + neu * 0.5) / modelSentiments.length;
    }
    
    const modelCategories = new Set(modelAnswers.filter(a => a.brandMentioned).map(a => a.category));
    const modelCoverage = modelCategories.size / CATEGORY_NAMES.length;
    
    return Math.round(
      mentionRate * 40 +
      avgRank * 25 +
      modelSentimentScore * 20 +
      modelCoverage * 15
    );
  };

  return {
    aiVisibilityScore: finalScore,
    chatgptScore: calculateModelScore(chatgptAnswers),
    geminiScore: calculateModelScore(geminiAnswers),
    breakdown: {
      mentionRate: `${mentionRateScore.toFixed(2)}/40`,
      rankScore: `${avgRankScore.toFixed(2)}/25`,
      sentimentScore: `${sentimentScore.toFixed(2)}/20`,
      coverageScore: `${categoryCoverageScore.toFixed(2)}/15`
    },
    details: {
      totalAnswers,
      mentionedCount,
      brandMentionRate: brandMentionRate.toFixed(2),
      avgRank: mentionedAnswers.length > 0 ? (mentionedAnswers.reduce((sum, a) => sum + a.brandRank, 0) / mentionedAnswers.length).toFixed(2) : 'N/A',
      categoriesCovered: categoriesWithMentions.size
    },
    categoryScores
  };
}

// Run test
console.log("🧪 Testing Score Calculator...\n");

const scan = mockData.unprocessedScans[0];
const result = calculateVisibilityScore(scan, mockData.questions);

console.log("📊 Test Results:");
console.log("================\n");
console.log(`Brand: ${mockData.summary.brandName}`);
console.log(`Scan ID: ${scan.scanId}\n`);
console.log(`🎯 Overall AI Visibility Score: ${result.aiVisibilityScore}/100`);
console.log(`   ChatGPT Score: ${result.chatgptScore}/100`);
console.log(`   Gemini Score: ${result.geminiScore}/100\n`);
console.log("Score Breakdown:");
console.log(`  • Brand Mention Rate: ${result.breakdown.mentionRate}`);
console.log(`  • Average Rank Score: ${result.breakdown.rankScore}`);
console.log(`  • Sentiment Score: ${result.breakdown.sentimentScore}`);
console.log(`  • Category Coverage: ${result.breakdown.coverageScore}\n`);
console.log("Details:");
console.log(`  • Total Answers: ${result.details.totalAnswers}`);
console.log(`  • Mentions: ${result.details.mentionedCount}`);
console.log(`  • Mention Rate: ${result.details.brandMentionRate}`);
console.log(`  • Avg Rank: ${result.details.avgRank}`);
console.log(`  • Categories Covered: ${result.details.categoriesCovered}/10\n`);

console.log("📊 Category-Level Scores:");
console.log("=========================\n");
Object.entries(result.categoryScores).forEach(([category, data]) => {
  if (data.totalAnswers > 0) {
    console.log(`${category}:`);
    console.log(`  Score: ${data.score}/100`);
    console.log(`  Mention Rate: ${(data.brandMentionRate * 100).toFixed(0)}% (${data.brandMentions}/${data.totalAnswers})`);
    console.log(`  Avg Rank: ${data.averageRank > 0 ? data.averageRank.toFixed(2) : 'N/A'}\n`);
  }
});

console.log("✅ Test completed successfully!");
