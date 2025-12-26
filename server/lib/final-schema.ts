// 🔥 FINAL STORAGE ARCHITECTURE
// ✔ 5 DynamoDB Tables
// ✔ 1 S3 Bucket ("aeo")
// ✔ Clean grouping using scanUuid

export const FINAL_TABLES = {
  USERS: "aeo_users",
  SCANS: "aeo_scans",
  QUESTIONS: "aeo_questions",
  ANSWERS: "aeo_answers",
  SUMMARY: "aeo_summary",
  SCAN_LOGS: "aeo_scan_logs",
  OVERALL_SUMMARY: "aeo_overall_summary",
  DASHBOARD_ANALYSIS: "dashboard_analysis",
  RECOMMENDATIONS: "aeo-recommendations",
};

// 🟦 TABLE 1 — Users
export interface User {
  userUuid: string;  // PK
  name: string;
  email: string;
  password: string;  // hashed
  createdAt: string;
  plan?: string;
  totalScans?: number;
}

// 🟩 TABLE 2 — Scans (Metadata per Scan)
export interface Scan {
  scanUuid: string;  // PK
  userUuid: string;
  brandName: string;
  websiteUrl: string;
  category?: string;
  startedAt: string;
  completedAt?: string;
  totalQuestions: number;  // 100
  modelUsed: string[];  // ["gpt", "gemini"]
  status: "completed" | "processing" | "failed" | "completed_with_errors";
  progress?: number;
  currentStage?: string;
}

// 🟨 TABLE 3 — Questions (1 Record Per Scan)
export interface Questions {
  scanUuid: string;  // PK
  userUuid: string;
  questions: Array<{
    qid: number;  // 1-100
    category: string;
    text: string;
  }>;
  createdAt: string;
}

// 🟧 TABLE 4 — Answers (1 Record Per Scan)
export interface Answers {
  scanUuid: string;  // PK
  userUuid: string;
  chatgpt: {
    [qid: string]: {  // "1", "2", ... "100"
      s3Path: string;  // "aeo/userUuid/scanUuid/chat-gpt/1.txt"
      brandMentioned: boolean;
      brandRank: number | null;
      competitors: Array<{ name: string; rank: number }>;
      sentiment: string;
    };
  };
  gemini: {
    [qid: string]: {  // "1", "2", ... "100"
      s3Path: string;  // "aeo/userUuid/scanUuid/gemini/1.txt"
      brandMentioned: boolean;
      brandRank: number | null;
      competitors: Array<{ name: string; rank: number }>;
      sentiment: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

// 🟪 TABLE 5 — Summary (Brand Analysis & Scraping Results)
export interface Summary {
  scanUuid: string;  // PK
  userUuid: string;
  websiteUrl: string;
  
  // Scraped data
  scrapedTitle?: string;
  scrapedDescription?: string;
  scrapedKeywords?: string[];
  scrapedContent?: string;
  
  // AI Analysis
  brandName: string;
  brandWebsite: string;
  industry?: string;
  subIndustries?: string[];
  competitors?: string[];
  brandSummary?: string;
  
  // Generated categories
  categorizedQueries?: Array<{
    id: number;
    name: string;
  }>;
  
  createdAt: string;
}

// 🟥 TABLE 6 — Scan Logs (Real-time Progress Logs)
export interface ScanLog {
  scanUuid: string;  // PK
  timestamp: string;  // SK (Sort Key)
  logId: string;
  stage: string;
  message: string;
  error?: boolean;
}

// 🟧 TABLE 7 — Overall Summary (AI Visibility Score & Performance Summary)
export interface OverallSummary {
  scanUuid: string;  // PK
  userUuid: string;
  brandName: string;
  
  // AI Visibility Score Metrics (Overall - combining both models)
  aiVisibilityScore: number;  // 0-100 (overall)
  brandMentionRate: number;  // 0-1
  brandRankScore: number;  // 0-1
  
  // Model-Specific AI Visibility Scores
  chatgptScore: number;  // 0-100 (ChatGPT only)
  geminiScore: number;   // 0-100 (Gemini only)
  
  // Sentiment Breakdown
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  
  // Category Coverage (10 categories)
  categoryCoverage: {
    [categoryName: string]: boolean;
  };
  
  // Competitor Analysis
  topCompetitorsMentioned: Array<{
    name: string;
    count: number;
  }>;
  
  // Performance by Category
  weakCategories: string[];
  strongCategories: string[];
  
  // Category-Level Scoring
  categoryScores: {
    [categoryName: string]: {
      score: number;              // Score out of 100 for this category
      brandMentionRate: number;   // Mention ratio for this category (0-1)
      averageRank: number;        // Average brand rank in this category
      totalAnswers: number;       // Total answers in this category
      brandMentions: number;      // Number of times brand mentioned
    };
  };
  
  // Model-specific scores
  modelScores?: {
    chatgpt?: {
      aiVisibilityScore: number;
      mentionRate: number;
      avgRank: number;
    };
    gemini?: {
      aiVisibilityScore: number;
      mentionRate: number;
      avgRank: number;
    };
  };
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

// 🟪 TABLE 8 — Dashboard Analysis (Aggregated Brand Analytics)
export interface DashboardAnalysis {
  userUuid: string;   // PK
  brandName: string;  // SK (Sort Key)
  totalScans: number;
  createdAt: string;
  updatedAt: string;
  
  // Historical AI Visibility Scores over time
  historicalScores: Array<{
    scanUuid: string;
    score: number;
    timestamp: string;
  }>;
  
  // Model-specific score trends over time
  modelScoreTrends: Array<{
    scanUuid: string;
    timestamp: string;
    chatgptScore: number;
    geminiScore: number;
  }>;
  
  // Category performance trends across all scans
  categoryTrends: {
    [categoryName: string]: Array<{
      scanUuid: string;
      score: number;
    }>;
  };
  
  // Sentiment trends across all scans
  sentimentTrends: Array<{
    scanUuid: string;
    positive: number;
    neutral: number;
    negative: number;
  }>;
  
  // Competitor mention counts aggregated across all scans
  competitorTrends: {
    [competitorName: string]: number;  // Total mentions across all scans
  };
}

// S3 Path Helpers
export function getS3PathForAnswer(
  userUuid: string,
  scanUuid: string,
  model: "chat-gpt" | "gemini",
  questionNumber: number
): string {
  return `${userUuid}/${scanUuid}/${model}/${questionNumber}.txt`;
}

export function getFullS3Url(s3Path: string, bucket: string = "aeo"): string {
  const region = process.env.AWS_REGION || "us-east-1";
  return `https://${bucket}.s3.${region}.amazonaws.com/${s3Path}`;
}

// 🔥 TABLE 9 — Recommendations (Lambda-generated recommendations)
export interface Recommendations {
  userUuid: string;  // PK
  scanUuid: string;  // SK
  brandName: string;
  executiveSummary: string;
  brandPositioningRecommendations: string[];
  categoryRecommendations: Array<{
    category: string;
    yourScore: number;
    dominantCompetitor: string;
    competitorAdvantageReason: string;
    howToImproveThisCategory: string[];
  }>;
  sentimentRecommendations: string[];
  topCompetitorInsights: Array<{
    competitor: string;
    whyTheyOutrankYou: string;
    actionableInsights: string[];
    evidence: {
      yourAppearances: number;
      competitorAppearances: number;
      yourWeakCategories: string[];
      dominantCategories: string[];
    };
  }>;
  finalActionPlan: {
    week_1_actions: string[];
    month_1_actions: string[];
    month_3_actions: string[];
  };
  createdAt: string;
}
