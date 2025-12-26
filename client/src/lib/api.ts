const API_BASE = "/api";

export interface User {
  userId: string;
  email: string;
  name: string;
}

export interface ExtractedData {
  brandName: string;
  brandWebsite: string;
  category: string;
  summary: string;
  productsOrModels: string[];
  coreServices: string[];
  targetAudience: string;
  uniqueSellingPoints: string[];
  pricing: string;
  specifications: string;
  industry: string;
  subIndustries: string[];
  competitors: string[];
}

export interface QuestionCategory {
  id: number;
  name: string;
  questions: string[];
}

export interface WebsiteAnalysis {
  websiteId: string;
  companyName: string;
  industry: string;
  subIndustries: string[];
  competitors: string[];
  queryCount: number;
  categorizedQueries?: QuestionCategory[];
}

export interface Scan {
  scanId: string;
  status: "processing" | "completed" | "failed";
  progress: number;
  totalQueries: number;
}

export interface DashboardData {
  hasData: boolean;
  visibilityScore?: number;
  sentimentScore?: number;
  totalQueries?: number;
  mentionedQueries?: number;
  topCompetitors?: Array<{ name: string; mentions: number }>;
  recentQueries?: any[];
}

export interface ScanForRecommendations {
  scanUuid: string;
  brandName: string;
  completedAt: string;
  websiteUrl: string;
}

export const api = {
  auth: {
    signup: async (email: string, password: string, name: string): Promise<User> => {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Signup failed");
      }
      return res.json();
    },

    login: async (email: string, password: string): Promise<User> => {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Login failed");
      }
      return res.json();
    },
  },
  
  recommendations: {
    getScans: async (userId: string): Promise<{ scans: ScanForRecommendations[] }> => {
      const res = await fetch(`${API_BASE}/recommendations/scans?userId=${userId}`);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to fetch scans");
      }
      return res.json();
    },
    
    getRecommendations: async (userUuid: string, scanUuid: string): Promise<any> => {
      const res = await fetch(`${API_BASE}/recommendations/${userUuid}/${scanUuid}`);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to fetch recommendations");
      }
      return res.json();
    },
  },

  websites: {
    extract: async (companyName: string, websiteUrl: string): Promise<ExtractedData> => {
      const res = await fetch(`${API_BASE}/websites/extract`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, websiteUrl }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Website extraction failed");
      }
      return res.json();
    },

    analyze: async (userId: string, companyName: string, websiteUrl: string, extractedData?: ExtractedData): Promise<WebsiteAnalysis> => {
      const res = await fetch(`${API_BASE}/websites/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, companyName, websiteUrl, extractedData }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Website analysis failed");
      }
      return res.json();
    },
  },

  scans: {
    start: async (websiteId: string): Promise<Scan> => {
      const res = await fetch(`${API_BASE}/scans/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ websiteId }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to start scan");
      }
      return res.json();
    },

    get: async (scanId: string): Promise<Scan> => {
      const res = await fetch(`${API_BASE}/scans/${scanId}`);
      if (!res.ok) throw new Error("Failed to fetch scan");
      return res.json();
    },

    getLogs: async (scanId: string) => {
      const res = await fetch(`${API_BASE}/scans/${scanId}/logs`);
      if (!res.ok) throw new Error("Failed to fetch logs");
      return res.json();
    },

    getResults: async (scanId: string) => {
      const res = await fetch(`${API_BASE}/scans/${scanId}/results`);
      if (!res.ok) throw new Error("Failed to fetch results");
      return res.json();
    },
  },

  dashboard: {
    get: async (userId: string): Promise<DashboardData> => {
      const res = await fetch(`${API_BASE}/dashboard/${userId}`);
      if (!res.ok) throw new Error("Failed to fetch dashboard data");
      return res.json();
    },
  },
};
