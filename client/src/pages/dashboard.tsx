import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { useWebsiteStore } from "@/lib/website-store";
import { BrandSelector } from "@/components/brand-selector";
import { ScoreCard } from "@/components/ui/score-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, RefreshCw, TrendingUp, TrendingDown, Info, Building2 } from "lucide-react";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area } from "recharts";

interface DashboardAnalysisData {
  brandName: string;
  totalScans: number;
  createdAt: string;
  updatedAt: string;
  historicalScores: Array<{
    scanUuid: string;
    score: number;
    timestamp: string;
  }>;
  modelScoreTrends: Array<{
    scanUuid: string;
    timestamp: string;
    chatgptScore: number;
    geminiScore: number;
  }>;
  categoryTrends: {
    [categoryName: string]: Array<{
      scanUuid: string;
      score: number;
    }>;
  };
  sentimentTrends: Array<{
    scanUuid: string;
    positive: number;
    neutral: number;
    negative: number;
  }>;
  competitorTrends: {
    [competitorName: string]: number;
  };
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { selectedWebsite, setSelectedWebsite } = useWebsiteStore();
  const [dashboardData, setDashboardData] = useState<DashboardAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Clear selected website on mount
  useEffect(() => {
    // Force clear to ensure persisted state doesn't interfere
    setSelectedWebsite(null);
    setDashboardData(null);
    setError(null);
    setLoading(false);
  }, [setSelectedWebsite]);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!user) return;
      
      // If no brand selected, show empty state
      if (!selectedWebsite) {
        setDashboardData(null);
        setError(null);
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        
        // Fetch from new dashboard_analysis table
        const brandName = selectedWebsite.companyName;
        const res = await fetch(`/api/dashboard-analysis/${encodeURIComponent(brandName)}?userId=${user.userId}`);
        
        if (!res.ok) {
          if (res.status === 404) {
            setError("No analytics data available yet. Run a scan to see your dashboard.");
            setDashboardData(null);
          } else {
            throw new Error("Failed to fetch dashboard data");
          }
          setLoading(false);
          return;
        }
        
        const data = await res.json();
        setDashboardData(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching dashboard:", error);
        setError("Failed to load dashboard data");
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [user, selectedWebsite]);

  const hasData = dashboardData !== null && dashboardData && dashboardData.totalScans > 0;

  // Normalize all trend data by scanUuid for accurate alignment
  const normalizedScans = hasData && dashboardData ? (() => {
    // Create a map of all scans by scanUuid
    const scanMap = new Map();
    
    // Add historical scores as base
    dashboardData.historicalScores.forEach(scan => {
      scanMap.set(scan.scanUuid, {
        scanUuid: scan.scanUuid,
        timestamp: scan.timestamp,
        score: scan.score
      });
    });
    
    // Merge model scores by scanUuid
    dashboardData.modelScoreTrends.forEach(model => {
      const existing = scanMap.get(model.scanUuid);
      if (existing) {
        existing.chatgptScore = model.chatgptScore;
        existing.geminiScore = model.geminiScore;
      }
    });
    
    // Merge sentiment by scanUuid
    dashboardData.sentimentTrends.forEach(sentiment => {
      const existing = scanMap.get(sentiment.scanUuid);
      if (existing) {
        existing.positive = sentiment.positive;
        existing.neutral = sentiment.neutral;
        existing.negative = sentiment.negative;
      }
    });
    
    // Convert map to sorted array (by timestamp)
    return Array.from(scanMap.values()).sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  })() : [];

  // Calculate latest scores from normalized data
  const latestScan = normalizedScans.length > 0 ? normalizedScans[normalizedScans.length - 1] : null;
  
  const latestHistoricalScore = latestScan ? { 
    scanUuid: latestScan.scanUuid,
    score: latestScan.score,
    timestamp: latestScan.timestamp
  } : null;
  
  const latestModelScores = latestScan && latestScan.chatgptScore !== undefined && latestScan.geminiScore !== undefined ? {
    scanUuid: latestScan.scanUuid,
    timestamp: latestScan.timestamp,
    chatgptScore: latestScan.chatgptScore,
    geminiScore: latestScan.geminiScore
  } : null;
  
  const latestSentiment = latestScan && latestScan.positive !== undefined ? {
    scanUuid: latestScan.scanUuid,
    positive: latestScan.positive,
    neutral: latestScan.neutral || 0,
    negative: latestScan.negative || 0
  } : null;
  
  // Calculate brand mention rate from ACTUAL sentiment counts in latest scan
  const brandMentionRate = latestSentiment 
    ? (() => {
        const totalMentions = latestSentiment.positive + latestSentiment.neutral + latestSentiment.negative;
        // Actual response count is the sum of all sentiments (this is real data volume)
        return totalMentions > 0 ? Math.min(100, Math.round((totalMentions / 200) * 100)) : 0;
      })()
    : 0;

  // Calculate score change with defensive check
  const scoreChange = normalizedScans.length >= 2
    ? normalizedScans[normalizedScans.length - 1].score - normalizedScans[normalizedScans.length - 2].score
    : 0;

  return (
    <TooltipProvider>
      <div className="space-y-8">
        <BrandSelector />
        
        {loading && (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        )}
      
      {!loading && hasData && dashboardData && (
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-white/10 rounded-xl p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold font-display" data-testid="text-brand-name">
                  {dashboardData.brandName}
                </h1>
                <UITooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Brand Dashboard Overview</p>
                    <p className="text-sm">This is your AI visibility command center for {dashboardData.brandName}. Track how AI models perceive and recommend your brand across all scans. The trending badge shows your latest performance change.</p>
                  </TooltipContent>
                </UITooltip>
                {scoreChange !== 0 && (
                  <Badge 
                    variant={scoreChange > 0 ? "default" : "destructive"}
                    className="gap-1"
                  >
                    {scoreChange > 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                    {scoreChange > 0 ? '+' : ''}{scoreChange} pts
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span data-testid="text-total-scans">
                  <strong>{dashboardData.totalScans}</strong> Total Scans
                </span>
                <span className="text-muted-foreground/50">•</span>
                <span data-testid="text-latest-score">
                  Latest Score: <strong className="text-primary">{latestHistoricalScore?.score || 0}/100</strong>
                </span>
                <span className="text-muted-foreground/50">•</span>
                <span data-testid="text-last-updated">
                  Updated {new Date(dashboardData.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Point 2: Main KPI Summary Cards */}
      {hasData && dashboardData && latestHistoricalScore && latestModelScores && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <UITooltip>
              <TooltipTrigger asChild>
                <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1">Overall AI Visibility Score</p>
                <p className="text-sm">Combined score measuring how often AI models (ChatGPT and Gemini) mention your brand when answering industry-related questions. Higher scores mean better AI visibility.</p>
              </TooltipContent>
            </UITooltip>
            <ScoreCard 
              title="Overall AI Visibility" 
              score={latestHistoricalScore.score} 
              variant="primary"
              subtitle="Across ChatGPT & Gemini"
              data-testid="card-visibility"
            />
          </div>
          
          <div className="relative">
            <UITooltip>
              <TooltipTrigger asChild>
                <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1">ChatGPT Score</p>
                <p className="text-sm">How visible your brand is specifically in ChatGPT responses. This measures OpenAI's GPT model awareness of your brand across 100 industry questions.</p>
              </TooltipContent>
            </UITooltip>
            <ScoreCard 
              title="ChatGPT Score" 
              score={latestModelScores.chatgptScore} 
              subtitle="OpenAI visibility"
              data-testid="card-chatgpt"
            />
          </div>
          
          <div className="relative">
            <UITooltip>
              <TooltipTrigger asChild>
                <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1">Gemini Score</p>
                <p className="text-sm">How visible your brand is in Google's Gemini AI responses. This shows how well Google's AI models recognize and recommend your brand.</p>
              </TooltipContent>
            </UITooltip>
            <ScoreCard 
              title="Gemini Score" 
              score={latestModelScores.geminiScore} 
              subtitle="Google AI visibility"
              data-testid="card-gemini"
            />
          </div>
          
          <div className="relative">
            <UITooltip>
              <TooltipTrigger asChild>
                <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1">Brand Mention Rate</p>
                <p className="text-sm">Percentage of AI responses that mention your brand out of 200 total questions (100 questions × 2 models). Higher rates indicate stronger AI awareness.</p>
              </TooltipContent>
            </UITooltip>
            <ScoreCard 
              title="Brand Mention Rate" 
              score={brandMentionRate} 
              subtitle="200 total responses"
              data-testid="card-mention-rate"
            />
          </div>
        </div>
      )}

      {/* No Data State */}
      {!loading && !hasData && !selectedWebsite && (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Building2 className="size-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">Select a Brand to View Analytics</h2>
            <p className="text-muted-foreground">
              Choose a brand from the dropdown above to see comprehensive AI visibility analytics, trends, and insights.
            </p>
          </div>
        </Card>
      )}
      
      {!loading && !hasData && selectedWebsite && (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <TrendingUp className="size-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">Welcome to Your Dashboard</h2>
            <p className="text-muted-foreground">
              {error || "Run your first scan to see comprehensive AI visibility analytics and trends."}
            </p>
            <Link href="/onboarding">
              <Button size="lg" className="gap-2 shadow-[0_0_20px_-5px_rgba(59,130,246,0.5)]" data-testid="button-first-scan">
                <RefreshCw className="size-4" /> Run Your First Scan
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Point 3: AI Visibility Score Trend Over Time */}
      {hasData && normalizedScans.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="font-semibold text-lg" data-testid="text-visibility-trend-title">
              AI Visibility Score Trend
            </h3>
            <UITooltip>
              <TooltipTrigger asChild>
                <Info className="size-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1">Why Track Trends?</p>
                <p className="text-sm">Monitor how your AI visibility changes over time. Upward trends indicate improving brand presence in AI responses, while dips may signal needed content optimization.</p>
              </TooltipContent>
            </UITooltip>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={normalizedScans.map((item, idx) => ({
              name: `Scan ${idx + 1}`,
              score: item.score,
              date: new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis 
                dataKey="date" 
                stroke="#fff"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                domain={[0, 100]} 
                stroke="#fff"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.9)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="#0088ff" 
                strokeWidth={3}
                dot={{ fill: '#0088ff', r: 5 }}
                activeDot={{ r: 7 }}
                name="AI Visibility Score"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Point 4: Model Score Trends Chart (ChatGPT vs Gemini) */}
      {hasData && normalizedScans.length > 0 && normalizedScans.some(s => s.chatgptScore !== undefined) && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="font-semibold text-lg" data-testid="text-model-comparison-title">
              ChatGPT vs Gemini Score Trends
            </h3>
            <UITooltip>
              <TooltipTrigger asChild>
                <Info className="size-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1">Model Comparison</p>
                <p className="text-sm">Compare your visibility across different AI models. Large gaps indicate one model knows your brand better—optimize content to balance visibility across all platforms.</p>
              </TooltipContent>
            </UITooltip>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={normalizedScans
              .filter(item => item.chatgptScore !== undefined && item.geminiScore !== undefined)
              .map((item, idx) => ({
                name: `Scan ${idx + 1}`,
                chatgpt: item.chatgptScore,
                gemini: item.geminiScore,
                date: new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis 
                dataKey="date" 
                stroke="#fff"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                domain={[0, 100]} 
                stroke="#fff"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.9)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
                iconType="line"
              />
              <Line 
                type="monotone" 
                dataKey="chatgpt" 
                stroke="#10b981" 
                strokeWidth={3}
                dot={{ fill: '#10b981', r: 5 }}
                activeDot={{ r: 7 }}
                name="ChatGPT"
              />
              <Line 
                type="monotone" 
                dataKey="gemini" 
                stroke="#8b5cf6" 
                strokeWidth={3}
                dot={{ fill: '#8b5cf6', r: 5 }}
                activeDot={{ r: 7 }}
                name="Gemini"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Two-column grid for category and sentiment charts */}
      {hasData && dashboardData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Point 5: Category Performance Trends */}
          {Object.keys(dashboardData.categoryTrends).length > 0 && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold text-lg" data-testid="text-category-trends-title">
                  Category Performance Trends
                </h3>
                <UITooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Category Tracking</p>
                    <p className="text-sm">See which question categories drive your visibility. Focus content creation on underperforming categories to build comprehensive AI coverage.</p>
                  </TooltipContent>
                </UITooltip>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={(() => {
                  const categories = Object.keys(dashboardData.categoryTrends);
                  if (categories.length === 0) return [];
                  
                  const firstCategory = categories[0];
                  const numScans = dashboardData.categoryTrends[firstCategory]?.length || 0;
                  
                  if (numScans === 0) return [];
                  
                  return Array.from({ length: numScans }, (_, idx) => {
                    const dataPoint: any = { name: `Scan ${idx + 1}` };
                    Object.entries(dashboardData.categoryTrends).forEach(([category, scores]) => {
                      // Defensive: Only access if index exists
                      dataPoint[category] = idx < scores.length ? (scores[idx]?.score || 0) : 0;
                    });
                    return dataPoint;
                  });
                })()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="#fff" style={{ fontSize: '12px' }} />
                  <YAxis domain={[0, 100]} stroke="#fff" style={{ fontSize: '12px' }} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(0,0,0,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {Object.keys(dashboardData.categoryTrends).slice(0, 5).map((category, idx) => (
                    <Line 
                      key={category}
                      type="monotone" 
                      dataKey={category} 
                      stroke={['#0088ff', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'][idx]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Point 6: Category Performance Latest Scan (Radar Chart) */}
          {Object.keys(dashboardData.categoryTrends).length > 0 && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold text-lg" data-testid="text-category-radar-title">
                  Latest Category Performance
                </h3>
                <UITooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Category Radar View</p>
                    <p className="text-sm">Quickly identify coverage gaps. A balanced radar shape means comprehensive visibility; uneven shapes show where to focus optimization efforts.</p>
                  </TooltipContent>
                </UITooltip>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={Object.entries(dashboardData.categoryTrends)
                  .filter(([_, scores]) => scores.length > 0) // Only categories with data
                  .map(([category, scores]) => ({
                    category: category.length > 15 ? category.substring(0, 15) + '...' : category,
                    score: scores[scores.length - 1]?.score || 0
                  }))}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="category" stroke="#fff" style={{ fontSize: '11px' }} />
                  <PolarRadiusAxis domain={[0, 100]} stroke="#fff" style={{ fontSize: '10px' }} />
                  <Radar 
                    name="Category Scores" 
                    dataKey="score" 
                    stroke="#0088ff" 
                    fill="#0088ff" 
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(0,0,0,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Point 7: Sentiment Trends Chart */}
          {normalizedScans.some(s => s.positive !== undefined) && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold text-lg" data-testid="text-sentiment-trends-title">
                  Sentiment Trends Across Scans
                </h3>
                <UITooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Sentiment Analysis</p>
                    <p className="text-sm">Track how AI models describe your brand—positive, neutral, or negative. Higher positive sentiment improves recommendation likelihood and builds trust.</p>
                  </TooltipContent>
                </UITooltip>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={normalizedScans
                  .filter(item => item.positive !== undefined)
                  .map((item, idx) => ({
                    name: `Scan ${idx + 1}`,
                    Positive: item.positive || 0,
                    Neutral: item.neutral || 0,
                    Negative: item.negative || 0
                  }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="#fff" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#fff" style={{ fontSize: '12px' }} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(0,0,0,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Area 
                    type="monotone" 
                    dataKey="Positive" 
                    stackId="1" 
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.6}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="Neutral" 
                    stackId="1" 
                    stroke="#f59e0b" 
                    fill="#f59e0b" 
                    fillOpacity={0.6}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="Negative" 
                    stackId="1" 
                    stroke="#ef4444" 
                    fill="#ef4444" 
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Point 8: Competitor Trends Chart */}
          {Object.keys(dashboardData.competitorTrends).length > 0 && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold text-lg" data-testid="text-competitor-trends-title">
                  Competitor Mention Counts
                </h3>
                <UITooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Competitive Landscape</p>
                    <p className="text-sm">See which competitors AI models mention alongside your brand. High competitor mentions mean you need stronger differentiation in your content.</p>
                  </TooltipContent>
                </UITooltip>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart 
                  data={Object.entries(dashboardData.competitorTrends)
                    .sort(([, a], [, b]) => b - a)
                    .slice(0, 8)
                    .map(([name, count]) => ({ name, count }))}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis type="number" stroke="#fff" style={{ fontSize: '12px' }} />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    width={120}
                    stroke="#fff" 
                    style={{ fontSize: '11px' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(0,0,0,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
        </div>
      )}

      {/* Point 9: Strong vs Weak Categories */}
      {hasData && dashboardData && Object.keys(dashboardData.categoryTrends).length > 0 && (() => {
        // Build category scores with defensive access
        const categoryScores = Object.entries(dashboardData.categoryTrends)
          .filter(([_, scores]) => scores.length > 0) // Only categories with data
          .map(([category, scores]) => ({
            category,
            score: scores[scores.length - 1]?.score || 0
          }))
          .filter(({ score }) => score > 0); // Only show categories with actual scores
        
        if (categoryScores.length === 0) return null;
        
        const strongCategories = [...categoryScores].sort((a, b) => b.score - a.score).slice(0, 5);
        const weakCategories = [...categoryScores].sort((a, b) => a.score - b.score).slice(0, 5);
        
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold text-lg text-green-500" data-testid="text-strong-categories-title">
                  💪 Strongest Categories
                </h3>
                <UITooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Strong Categories</p>
                    <p className="text-sm">Categories where your brand has highest AI visibility. Leverage these strengths in marketing and continue creating authoritative content in these areas.</p>
                  </TooltipContent>
                </UITooltip>
              </div>
              <div className="space-y-3">
                {strongCategories.map(({ category, score }) => (
                  <div key={category} className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg" data-testid={`strong-category-${category}`}>
                    <span className="font-medium">{category}</span>
                    <Badge variant="default" className="bg-green-600">
                      {score}/100
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold text-lg text-amber-500" data-testid="text-weak-categories-title">
                  📊 Needs Improvement
                </h3>
                <UITooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Optimization Opportunities</p>
                    <p className="text-sm">Categories with low scores represent growth opportunities. Create targeted content addressing these topics to improve comprehensive AI coverage.</p>
                  </TooltipContent>
                </UITooltip>
              </div>
              <div className="space-y-3">
                {weakCategories.map(({ category, score }) => (
                  <div key={category} className="flex items-center justify-between p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg" data-testid={`weak-category-${category}`}>
                    <span className="font-medium">{category}</span>
                    <Badge variant="outline" className="border-amber-600 text-amber-600">
                      {score}/100
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        );
      })()}

      {/* Point 10: Historical Scan Table */}
      {hasData && normalizedScans.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="font-semibold text-lg" data-testid="text-historical-table-title">
              📜 All Scans History
            </h3>
            <UITooltip>
              <TooltipTrigger asChild>
                <Info className="size-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1">Scan History</p>
                <p className="text-sm">Complete record of all visibility scans. Compare performance across time periods and identify successful optimization strategies.</p>
              </TooltipContent>
            </UITooltip>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 font-semibold">Date</th>
                  <th className="text-left py-3 px-4 font-semibold">Scan ID</th>
                  <th className="text-right py-3 px-4 font-semibold">AI Visibility Score</th>
                  <th className="text-right py-3 px-4 font-semibold">ChatGPT</th>
                  <th className="text-right py-3 px-4 font-semibold">Gemini</th>
                  <th className="text-right py-3 px-4 font-semibold">Sentiment</th>
                  <th className="text-center py-3 px-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {normalizedScans.map((scan, idx) => {
                  // Use normalized scan data (already aligned by scanUuid)
                  const totalSentiment = (scan.positive || 0) + (scan.neutral || 0) + (scan.negative || 0);
                  const positivePercent = totalSentiment > 0 
                    ? Math.round(((scan.positive || 0) / totalSentiment) * 100) 
                    : 0;
                  
                  return (
                    <tr key={scan.scanUuid} className="border-b border-white/5 hover:bg-white/5" data-testid={`scan-row-${idx}`}>
                      <td className="py-3 px-4">{new Date(scan.timestamp).toLocaleDateString()}</td>
                      <td className="py-3 px-4 font-mono text-xs text-muted-foreground">
                        {scan.scanUuid.substring(0, 8)}...
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Badge 
                          variant={scan.score >= 75 ? "default" : scan.score >= 50 ? "outline" : "destructive"}
                        >
                          {scan.score}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-green-500 font-semibold">{scan.chatgptScore || 0}</span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-purple-500 font-semibold">{scan.geminiScore || 0}</span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-sm">{positivePercent}% positive</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Link href={`/results/${scan.scanUuid}`}>
                          <Button variant="ghost" size="sm" className="gap-1" data-testid={`button-view-scan-${idx}`}>
                            View <ArrowRight className="size-3" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Point 11: Insights & Recommendations */}
      {hasData && dashboardData && latestHistoricalScore && (
        <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/20">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="font-semibold text-lg" data-testid="text-insights-title">
              💡 AI-Powered Insights & Recommendations
            </h3>
            <UITooltip>
              <TooltipTrigger asChild>
                <Info className="size-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="font-semibold mb-1">Smart Recommendations</p>
                <p className="text-sm">Automatically generated insights based on your scores, trends, and competitive position. Follow these suggestions to improve AI visibility strategically.</p>
              </TooltipContent>
            </UITooltip>
          </div>
          <div className="space-y-3">
            {latestHistoricalScore.score < 50 && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg" data-testid="insight-low-score">
                <p className="font-semibold text-red-400">🚨 Action Required</p>
                <p className="text-sm mt-1">Your AI visibility score is below 50. Focus on creating more content that AI models can reference when answering industry questions.</p>
              </div>
            )}
            
            {latestHistoricalScore.score >= 50 && latestHistoricalScore.score < 75 && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg" data-testid="insight-medium-score">
                <p className="font-semibold text-amber-400">⚠️ Room for Improvement</p>
                <p className="text-sm mt-1">You're on the right track! Optimize your weak categories and increase brand mentions in AI responses.</p>
              </div>
            )}
            
            {latestHistoricalScore.score >= 75 && (
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg" data-testid="insight-high-score">
                <p className="font-semibold text-green-400">✅ Excellent Performance</p>
                <p className="text-sm mt-1">Your brand has strong AI visibility! Maintain this momentum by regularly publishing quality content.</p>
              </div>
            )}

            {latestModelScores && Math.abs(latestModelScores.chatgptScore - latestModelScores.geminiScore) > 20 && (
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg" data-testid="insight-model-gap">
                <p className="font-semibold text-blue-400">📊 Model Performance Gap</p>
                <p className="text-sm mt-1">
                  {latestModelScores.chatgptScore > latestModelScores.geminiScore 
                    ? "Your ChatGPT visibility is significantly higher than Gemini. Consider creating content that Gemini's training data might favor."
                    : "Your Gemini visibility is significantly higher than ChatGPT. Balance your content strategy to improve ChatGPT performance."}
                </p>
              </div>
            )}

            {Object.entries(dashboardData.competitorTrends).length > 0 && (
              <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg" data-testid="insight-competitors">
                <p className="font-semibold text-purple-400">🏆 Competitive Landscape</p>
                <p className="text-sm mt-1">
                  AI models are mentioning {Object.keys(dashboardData.competitorTrends).length} competitors. 
                  Focus on differentiating your brand in {Object.keys(dashboardData.categoryTrends).slice(0, 3).join(", ")}.
                </p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Point 12: Overall Brand Health Score */}
      {hasData && dashboardData && latestHistoricalScore && latestSentiment && (
        <Card className="p-8 bg-gradient-to-r from-primary/20 to-purple-500/20 border-primary/30">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <h3 className="text-2xl font-bold" data-testid="text-brand-health-title">
                🏥 Overall Brand Health Score
              </h3>
              <UITooltip>
                <TooltipTrigger asChild>
                  <Info className="size-5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="font-semibold mb-1">Composite Health Metric</p>
                  <p className="text-sm">Combines AI visibility (50%), mention rate (30%), and sentiment (20%) into one holistic score. Track this to measure overall brand strength in AI ecosystems.</p>
                </TooltipContent>
              </UITooltip>
            </div>
            <div className="text-6xl font-bold font-display my-4" data-testid="text-brand-health-score">
              {(() => {
                const totalSent = latestSentiment.positive + latestSentiment.neutral + latestSentiment.negative;
                const sentimentScore = totalSent > 0 
                  ? (latestSentiment.positive / totalSent) * 100 
                  : 0;
                return Math.round(
                  (latestHistoricalScore.score * 0.5) + 
                  (brandMentionRate * 0.3) + 
                  (sentimentScore * 0.2)
                );
              })()}/100
            </div>
            <p className="text-muted-foreground mb-6">
              Combines AI visibility ({latestHistoricalScore.score}), mention rate ({brandMentionRate}%), and sentiment 
              ({(() => {
                const totalSent = latestSentiment.positive + latestSentiment.neutral + latestSentiment.negative;
                return totalSent > 0 ? Math.round((latestSentiment.positive / totalSent) * 100) : 0;
              })()}% positive)
            </p>
            <div className="flex items-center justify-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="size-3 rounded-full bg-primary"></div>
                <span>50% AI Visibility</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-3 rounded-full bg-green-500"></div>
                <span>30% Mention Rate</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-3 rounded-full bg-purple-500"></div>
                <span>20% Sentiment</span>
              </div>
            </div>
          </div>
        </Card>
      )}
      </div>
    </TooltipProvider>
  );
}
