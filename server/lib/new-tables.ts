export const NEW_TABLES = {
  USERS: "aeo_users_v2",
  QUESTIONS: "aeo_questions_v2",
  ANSWERS: "aeo_answers_v2",
  SUMMARY: "aeo_summary_v2",
};

export interface UserRecord {
  userId: string;  // UUID
  email: string;
  password: string;  // hashed
  name?: string;
  createdAt: string;
}

export interface QuestionsRecord {
  questionRecordId: string;  // UUID
  userId: string;
  scanId: string;
  questions: Array<{
    questionNumber: number;  // 1-100
    questionId: string;  // UUID
    text: string;
    categoryId: number;
    categoryName: string;
  }>;
  createdAt: string;
}

export interface AnswersRecord {
  answerId: string;  // UUID
  userId: string;
  scanId: string;
  chatgptAnswers: {
    [questionNumber: string]: {  // "1", "2", ... "100"
      s3Path: string;
      brandMentioned: boolean;
      brandRank: number | null;
      competitors: Array<{ name: string; rank: number }>;
      sentiment: string;
    };
  };
  geminiAnswers: {
    [questionNumber: string]: {  // "1", "2", ... "100"
      s3Path: string;
      brandMentioned: boolean;
      brandRank: number | null;
      competitors: Array<{ name: string; rank: number }>;
      sentiment: string;
    };
  };
  createdAt: string;
  completedAt?: string;
}

export interface SummaryRecord {
  summaryId: string;  // UUID
  userId: string;
  scanId: string;
  websiteId: string;
  companyName: string;
  url: string;
  
  // Scraped data
  scrapedTitle?: string;
  scrapedDescription?: string;
  scrapedKeywords?: string[];
  scrapedContent?: string;
  
  // AI Analysis
  brandName?: string;
  brandWebsite?: string;
  industry?: string;
  subIndustries?: string[];
  competitors?: string[];
  brandSummary?: string;
  
  // Scan status
  status: "processing" | "completed" | "completed_with_errors" | "failed";
  progress: number;
  currentStage?: string;
  
  // Generated queries
  categorizedQueries?: Array<{
    id: number;
    name: string;
    questions: string[];
  }>;
  
  createdAt: string;
  completedAt?: string;
}
