import { useEffect, useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useAuthStore } from "@/lib/auth-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp, TrendingDown, AlertCircle, CheckCircle2, Trophy, Target, Info } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BarChart, Bar, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface OverallSummary {
  scanUuid: string;
  userUuid: string;
  brandName: string;
  aiVisibilityScore: number;
  chatgptScore: number;
  geminiScore: number;
  brandMentionRate: number;
  brandRankScore: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  categoryCoverage: {
    [key: string]: boolean;
  };
  categoryScores: {
    [key: string]: {
      score: number;
      brandMentionRate: number;
      averageRank: number;
      totalAnswers: number;
      brandMentions: number;
    };
  };
  topCompetitorsMentioned: Array<{
    name: string;
    count: number;
  }>;
  strongCategories: string[];
  weakCategories: string[];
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
  createdAt: string;
  updatedAt: string;
}

export default function OverallAnalysisPage() {
  const [, params] = useRoute("/overall-analysis/:scanId");
  const scanId = params?.scanId;
  const user = useAuthStore((state) => state.user);
  const [, setLocation] = useLocation();

  const [summary, setSummary] = useState<OverallSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!scanId || !user) return;

    const fetchOverallSummary = async () => {
      try {
        const response = await fetch(`/api/scans/${scanId}/overall-summary?userId=${user.userId}`);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to fetch overall summary");
        }
        
        const data = await response.json();
        setSummary(data);
      } catch (err: any) {
        console.error("Error fetching overall summary:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOverallSummary();
  }, [scanId, user]);

  const getScoreColor = (score: number) => {
    if (score >= 75) return "text-emerald-500";
    if (score >= 50) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 75) return "from-emerald-500/20 to-emerald-600/10";
    if (score >= 50) return "from-yellow-500/20 to-yellow-600/10";
    return "from-red-500/20 to-red-600/10";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading AI Visibility Score...</p>
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/analysis")} data-testid="button-back">
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-3xl font-bold">Overall Analysis</h1>
        </div>
        <Card className="p-8 text-center">
          <AlertCircle className="size-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Analysis Not Available</h3>
          <p className="text-muted-foreground mb-6">{error || "The overall analysis is not available for this scan."}</p>
          <Button onClick={() => setLocation("/analysis")} data-testid="button-back-to-analysis">
            Back to Analysis
          </Button>
        </Card>
      </div>
    );
  }

  // Prepare data for charts
  const categoryChartData = Object.entries(summary.categoryScores).map(([name, data]) => ({
    name: name.length > 20 ? name.substring(0, 20) + "..." : name,
    score: data.score,
    mentions: data.brandMentions,
    fullName: name,
    fill: data.score >= 75 ? "#10b981" : data.score >= 50 ? "#f59e0b" : "#ef4444"
  })).sort((a, b) => b.score - a.score);

  const sentimentChartData = [
    { name: "Positive", value: summary.sentimentBreakdown.positive, color: "#10b981" },
    { name: "Neutral", value: summary.sentimentBreakdown.neutral, color: "#6b7280" },
    { name: "Negative", value: summary.sentimentBreakdown.negative, color: "#ef4444" }
  ];

  const competitorChartData = summary.topCompetitorsMentioned.slice(0, 10).map(comp => ({
    name: comp.name.length > 15 ? comp.name.substring(0, 15) + "..." : comp.name,
    count: comp.count,
    fullName: comp.name
  }));

  const totalSentiments = summary.sentimentBreakdown.positive + summary.sentimentBreakdown.neutral + summary.sentimentBreakdown.negative;

  return (
    <TooltipProvider>
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/analysis-hub")} data-testid="button-back">
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-display font-bold" data-testid="text-page-title">Overall Analysis</h1>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-formula-info">
                    <Info className="h-5 w-5 text-muted-foreground hover:text-primary" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[80vh]">
                  <DialogHeader>
                    <DialogTitle>Score Calculation Formulas</DialogTitle>
                    <DialogDescription>Complete transparency on how we calculate AI visibility scores</DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="h-[60vh] pr-4">
                    <div className="space-y-6 text-sm">
                      {/* Overall Score */}
                      <div className="space-y-3">
                        <h3 className="font-semibold text-base flex items-center gap-2">
                          <span className="size-2 rounded-full bg-primary"></span>
                          Overall AI Visibility Score (0-100)
                        </h3>
                        <p className="text-muted-foreground">
                          Combines responses from both ChatGPT and Gemini (200 total answers: 100 per model). This measures your brand's overall visibility across both AI platforms.
                        </p>
                        <div className="bg-muted/50 p-4 rounded-lg space-y-2 font-mono text-xs">
                          <div><strong>Formula:</strong></div>
                          <div>Score = (Brand Mention Rate × 40) + (Rank Score × 25) + (Sentiment Score × 20) + (Category Coverage × 15)</div>
                        </div>
                        <div className="space-y-2 pl-4 border-l-2 border-muted">
                          <div>
                            <strong className="text-primary">1. Brand Mention Rate (40%)</strong>
                            <div className="text-muted-foreground mt-1">
                              • <strong>Formula:</strong> (Number of answers mentioning your brand) ÷ (Total answers)<br/>
                              • <strong>Weighted:</strong> Mention Rate × 40<br/>
                              • <strong>Example:</strong> If mentioned in 70 out of 200 answers: (70/200) × 40 = 14 points
                            </div>
                          </div>
                          <div>
                            <strong className="text-primary">2. Average Rank Score (25%)</strong>
                            <div className="text-muted-foreground mt-1">
                              • <strong>Formula:</strong> Average of (1 ÷ Brand Rank) for all mentions<br/>
                              • <strong>Weighted:</strong> Rank Score × 25<br/>
                              • <strong>Explanation:</strong> Rank 1 = 1.0, Rank 2 = 0.5, Rank 3 = 0.33, etc.<br/>
                              • <strong>Example:</strong> If ranks are [1, 2, 1, 3]: ((1/1 + 1/2 + 1/1 + 1/3) / 4) × 25 = 17.7 points
                            </div>
                          </div>
                          <div>
                            <strong className="text-primary">3. Sentiment Score (20%)</strong>
                            <div className="text-muted-foreground mt-1">
                              • <strong>Formula:</strong> ((Positive × 1) + (Neutral × 0.5) + (Negative × 0)) ÷ Total mentions<br/>
                              • <strong>Weighted:</strong> Sentiment Value × 20<br/>
                              • <strong>Example:</strong> 40 positive, 20 neutral, 5 negative: ((40×1 + 20×0.5 + 5×0) / 65) × 20 = 15.4 points
                            </div>
                          </div>
                          <div>
                            <strong className="text-primary">4. Category Coverage Score (15%)</strong>
                            <div className="text-muted-foreground mt-1">
                              • <strong>Formula:</strong> (Categories with brand mentions) ÷ 10 total categories<br/>
                              • <strong>Weighted:</strong> Coverage Rate × 15<br/>
                              • <strong>Example:</strong> Mentioned in 7 out of 10 categories: (7/10) × 15 = 10.5 points
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Model-Specific Scores */}
                      <div className="space-y-3 pt-4 border-t">
                        <h3 className="font-semibold text-base flex items-center gap-2">
                          <span className="size-2 rounded-full bg-blue-500"></span>
                          ChatGPT & Gemini Scores (0-100)
                        </h3>
                        <p className="text-muted-foreground">
                          Individual scores for each AI model using the same formula, but calculated separately for ChatGPT's 100 answers and Gemini's 100 answers.
                        </p>
                        <div className="bg-muted/50 p-4 rounded-lg font-mono text-xs">
                          <div><strong>Formula (per model):</strong></div>
                          <div>Score = (Mention Rate × 40) + (Rank Score × 25) + (Sentiment × 20) + (Coverage × 15)</div>
                          <div className="mt-2 text-muted-foreground">Same components as overall score, but only using that model's 100 answers</div>
                        </div>
                      </div>

                      {/* Category-Level Scores */}
                      <div className="space-y-3 pt-4 border-t">
                        <h3 className="font-semibold text-base flex items-center gap-2">
                          <span className="size-2 rounded-full bg-emerald-500"></span>
                          Category-Level Scores (0-100)
                        </h3>
                        <p className="text-muted-foreground">
                          Individual performance score for each of the 10 question categories (e.g., "Best / Top List", "Comparison Queries").
                        </p>
                        <div className="bg-muted/50 p-4 rounded-lg space-y-2 font-mono text-xs">
                          <div><strong>Formula:</strong></div>
                          <div>Category Score = (Mention Rate × 60) + (Rank Quality × 40)</div>
                        </div>
                        <div className="space-y-2 pl-4 border-l-2 border-muted">
                          <div>
                            <strong className="text-emerald-500">Mention Component (60%)</strong>
                            <div className="text-muted-foreground mt-1">
                              • <strong>Formula:</strong> (Brand mentions in category) ÷ (Total answers in category) × 60<br/>
                              • <strong>Example:</strong> 14 mentions out of 20 answers: (14/20) × 60 = 42 points
                            </div>
                          </div>
                          <div>
                            <strong className="text-emerald-500">Rank Component (40%)</strong>
                            <div className="text-muted-foreground mt-1">
                              • <strong>Formula:</strong> Average(1 ÷ Rank) for mentions in this category × 40<br/>
                              • <strong>Example:</strong> Ranks [1, 2, 1]: ((1/1 + 1/2 + 1/1) / 3) × 40 = 33.3 points<br/>
                              • <strong>Total:</strong> 42 + 33.3 = 75/100 for this category
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Terms Explained */}
                      <div className="space-y-3 pt-4 border-t">
                        <h3 className="font-semibold text-base">Key Terms Explained</h3>
                        <div className="space-y-2 text-muted-foreground">
                          <div>
                            <strong>Brand Mentioned:</strong> Whether your brand appears in the AI's response (true/false)
                          </div>
                          <div>
                            <strong>Brand Rank:</strong> Position of your brand in the AI's list (1 = first, 2 = second, etc.)
                          </div>
                          <div>
                            <strong>Rank Score (1/Rank):</strong> Higher ranks get exponentially better scores. Rank 1 = perfect (1.0), Rank 2 = half as good (0.5), Rank 3 = 0.33, etc.
                          </div>
                          <div>
                            <strong>Sentiment:</strong> Tone of the mention - Positive (1.0), Neutral (0.5), or Negative (0.0)
                          </div>
                          <div>
                            <strong>Category Coverage:</strong> How many of the 10 question categories include at least one brand mention
                          </div>
                          <div>
                            <strong>Total Answers:</strong> 200 (100 ChatGPT + 100 Gemini) for overall score, 100 per model for individual scores
                          </div>
                        </div>
                      </div>

                      {/* Why These Weights */}
                      <div className="space-y-3 pt-4 border-t">
                        <h3 className="font-semibold text-base">Why These Weights?</h3>
                        <div className="space-y-2 text-muted-foreground">
                          <div>
                            <strong>40% Mention Rate:</strong> Getting mentioned at all is the most important factor
                          </div>
                          <div>
                            <strong>25% Rank Quality:</strong> Position matters - being #1 is far better than #5
                          </div>
                          <div>
                            <strong>20% Sentiment:</strong> How AI talks about your brand affects user perception
                          </div>
                          <div>
                            <strong>15% Coverage:</strong> Visibility across diverse question types shows comprehensive presence
                          </div>
                        </div>
                      </div>
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </div>
            <p className="text-muted-foreground" data-testid="text-brand-name">{summary.brandName}</p>
          </div>
        </div>
        <Button 
          onClick={() => setLocation(`/detailed-analysis/${scanId}`)}
          variant="default"
          className="gap-2"
          data-testid="button-question-wise-analysis"
        >
          <Target className="size-4" />
          Question-Wise Analysis
        </Button>
      </div>

      {/* 1. Hero Section - Overall AI Visibility Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={`col-span-1 md:col-span-1 relative bg-gradient-to-br ${getScoreBgColor(summary.aiVisibilityScore)} border-white/10`}>
          <UITooltip>
            <TooltipTrigger asChild>
              <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10 hover:text-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
              <p className="font-semibold mb-2 text-base">Overall AI Visibility Score</p>
              <p className="text-sm mb-3 leading-relaxed">Think of this like your brand's "popularity score" with AI assistants. It shows how often and how well AI recommends your brand when people ask questions.</p>
              <p className="text-xs font-semibold mb-2">Real Example:</p>
              <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded">If someone asks "What are the best motorcycles?", does ChatGPT or Gemini mention your brand? If yes, are you #1, #2, or #5 on their list? This score measures exactly that across 200 different questions.</p>
              <p className="text-xs font-semibold mb-1">Your score comes from 4 things:</p>
              <p className="text-xs mb-1">• <strong>Getting mentioned</strong> (40%) - Like being invited to the party</p>
              <p className="text-xs mb-1">• <strong>Your ranking</strong> (25%) - Being first in line vs last</p>
              <p className="text-xs mb-1">• <strong>How AI describes you</strong> (20%) - Positive vs negative words</p>
              <p className="text-xs">• <strong>Showing up everywhere</strong> (15%) - Being known for many things</p>
            </TooltipContent>
          </UITooltip>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall AI Visibility Score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className={`text-6xl font-display font-bold ${getScoreColor(summary.aiVisibilityScore)}`} data-testid="text-overall-score">
                {summary.aiVisibilityScore}
              </span>
              <span className="text-2xl text-muted-foreground">/100</span>
            </div>
            <Progress value={summary.aiVisibilityScore} className="h-2" data-testid="progress-overall-score" />
          </CardContent>
        </Card>

        <Card className="relative bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-white/10">
          <UITooltip>
            <TooltipTrigger asChild>
              <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10 hover:text-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
              <p className="font-semibold mb-2 text-base">ChatGPT Score</p>
              <p className="text-sm mb-3 leading-relaxed">Your score with ChatGPT specifically. Same idea as overall score, but only for OpenAI's ChatGPT.</p>
              <p className="text-xs font-semibold mb-2">Real Example:</p>
              <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded">We asked ChatGPT 100 questions like "Best adventure motorcycles for beginners". Your ChatGPT score shows how often it recommended your brand and where you ranked in its answers.</p>
              <p className="text-xs leading-relaxed">Some brands do better on ChatGPT, others on Gemini. Tracking both helps you see where to focus your efforts.</p>
            </TooltipContent>
          </UITooltip>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">ChatGPT Score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className={`text-5xl font-display font-bold ${getScoreColor(summary.chatgptScore)}`} data-testid="text-chatgpt-score">
                {summary.chatgptScore}
              </span>
              <span className="text-xl text-muted-foreground">/100</span>
            </div>
            <Progress value={summary.chatgptScore} className="h-2" data-testid="progress-chatgpt-score" />
          </CardContent>
        </Card>

        <Card className="relative bg-gradient-to-br from-purple-500/20 to-purple-600/10 border-white/10">
          <UITooltip>
            <TooltipTrigger asChild>
              <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10 hover:text-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
              <p className="font-semibold mb-2 text-base">Gemini Score</p>
              <p className="text-sm mb-3 leading-relaxed">Your score with Google's Gemini AI. Same idea, but for Google's assistant instead of ChatGPT.</p>
              <p className="text-xs font-semibold mb-2">Real Example:</p>
              <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded">We asked Google Gemini 100 questions like "Which motorcycle brand has best customer service?". Your Gemini score shows how often Google's AI mentioned your brand.</p>
              <p className="text-xs leading-relaxed">Google Gemini and ChatGPT sometimes give different answers. You might rank #1 on one but #3 on the other. Knowing both helps you improve everywhere.</p>
            </TooltipContent>
          </UITooltip>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Gemini Score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className={`text-5xl font-display font-bold ${getScoreColor(summary.geminiScore)}`} data-testid="text-gemini-score">
                {summary.geminiScore}
              </span>
              <span className="text-xl text-muted-foreground">/100</span>
            </div>
            <Progress value={summary.geminiScore} className="h-2" data-testid="progress-gemini-score" />
          </CardContent>
        </Card>
      </div>

      {/* Sentiment Breakdown */}
      <Card className="relative bg-card/30 border-white/5">
        <UITooltip>
          <TooltipTrigger asChild>
            <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10 hover:text-foreground" />
          </TooltipTrigger>
          <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
            <p className="font-semibold mb-2 text-base">Sentiment Distribution</p>
            <p className="text-sm mb-3 leading-relaxed">When AI mentions your brand, does it say good things, bad things, or just facts? This chart breaks it down.</p>
            <p className="text-xs font-semibold mb-2">Real Example:</p>
            <p className="text-xs mb-2 leading-relaxed bg-muted/50 p-2 rounded"><strong>Positive:</strong> "Royal Enfield offers excellent value and has a passionate community"</p>
            <p className="text-xs mb-2 leading-relaxed bg-muted/50 p-2 rounded"><strong>Neutral:</strong> "Royal Enfield manufactures motorcycles in India"</p>
            <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded"><strong>Negative:</strong> "Royal Enfield has reliability concerns according to some reviews"</p>
            <p className="text-xs leading-relaxed">More positive mentions mean people get a better first impression of your brand from AI before they even visit your website.</p>
          </TooltipContent>
        </UITooltip>
        <CardHeader>
          <CardTitle>Sentiment Distribution</CardTitle>
          <CardDescription>How AI models talk about your brand</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="relative flex items-center gap-3">
              <UITooltip>
                <TooltipTrigger asChild>
                  <Info className="absolute -top-1 -right-1 size-3.5 text-muted-foreground/60 cursor-help hover:text-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs bg-popover/95 backdrop-blur-sm border-border" side="right">
                  <p className="font-semibold mb-2 text-emerald-500">Positive</p>
                  <p className="text-xs mb-2 leading-relaxed">AI says good things about you using words like "excellent", "recommended", "best".</p>
                  <p className="text-xs leading-relaxed bg-muted/50 p-2 rounded">This is what you want! Each positive mention gives you full points in your score.</p>
                </TooltipContent>
              </UITooltip>
              <div className="size-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <TrendingUp className="size-6 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-sentiment-positive">{summary.sentimentBreakdown.positive}</p>
                <p className="text-sm text-muted-foreground">Positive ({totalSentiments > 0 ? Math.round((summary.sentimentBreakdown.positive / totalSentiments) * 100) : 0}%)</p>
              </div>
            </div>
            <div className="relative flex items-center gap-3">
              <UITooltip>
                <TooltipTrigger asChild>
                  <Info className="absolute -top-1 -right-1 size-3.5 text-muted-foreground/60 cursor-help hover:text-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs bg-popover/95 backdrop-blur-sm border-border" side="right">
                  <p className="font-semibold mb-2 text-gray-400">Neutral</p>
                  <p className="text-xs mb-2 leading-relaxed">AI just states facts without praise or criticism. Words like "offers", "provides", "manufactures".</p>
                  <p className="text-xs leading-relaxed bg-muted/50 p-2 rounded">Not bad, but not great either. You get half points. Better to aim for positive mentions!</p>
                </TooltipContent>
              </UITooltip>
              <div className="size-12 rounded-full bg-gray-500/20 flex items-center justify-center">
                <Target className="size-6 text-gray-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-sentiment-neutral">{summary.sentimentBreakdown.neutral}</p>
                <p className="text-sm text-muted-foreground">Neutral ({totalSentiments > 0 ? Math.round((summary.sentimentBreakdown.neutral / totalSentiments) * 100) : 0}%)</p>
              </div>
            </div>
            <div className="relative flex items-center gap-3">
              <UITooltip>
                <TooltipTrigger asChild>
                  <Info className="absolute -top-1 -right-1 size-3.5 text-muted-foreground/60 cursor-help hover:text-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs bg-popover/95 backdrop-blur-sm border-border" side="right">
                  <p className="font-semibold mb-2 text-red-500">Negative</p>
                  <p className="text-xs mb-2 leading-relaxed">AI says critical or unfavorable things using words like "limited", "expensive", "concerns", "issues".</p>
                  <p className="text-xs leading-relaxed bg-muted/50 p-2 rounded">This hurts your score (0 points). You need to create better content to change AI's perception!</p>
                </TooltipContent>
              </UITooltip>
              <div className="size-12 rounded-full bg-red-500/20 flex items-center justify-center">
                <TrendingDown className="size-6 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-sentiment-negative">{summary.sentimentBreakdown.negative}</p>
                <p className="text-sm text-muted-foreground">Negative ({totalSentiments > 0 ? Math.round((summary.sentimentBreakdown.negative / totalSentiments) * 100) : 0}%)</p>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sentimentChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: 'white' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 2. Category-Level Performance */}
      <Card className="relative bg-card/30 border-white/5">
        <UITooltip>
          <TooltipTrigger asChild>
            <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10 hover:text-foreground" />
          </TooltipTrigger>
          <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
            <p className="font-semibold mb-2 text-base">Category Performance</p>
            <p className="text-sm mb-3 leading-relaxed">We asked AI 10 different types of questions to see where your brand shows up best. Each type tests a different angle.</p>
            <p className="text-xs font-semibold mb-2">The 10 Question Types:</p>
            <p className="text-xs mb-2 leading-relaxed bg-muted/50 p-2 rounded"><strong>Example 1:</strong> "Best / Top List" - "What are the top motorcycles for city riding?"</p>
            <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded"><strong>Example 2:</strong> "Comparison" - "Honda vs Royal Enfield: which is better?"</p>
            <p className="text-xs leading-relaxed">Each bar shows your score for that question type. Green = doing great, Yellow = okay, Red = needs work.</p>
          </TooltipContent>
        </UITooltip>
        <CardHeader>
          <CardTitle>Category Performance</CardTitle>
          <CardDescription>Brand visibility across all 10 question categories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" domain={[0, 100]} stroke="#ffffff" fontSize={12} />
                <YAxis type="category" dataKey="name" stroke="#ffffff" fontSize={11} width={150} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: 'white' }}
                  formatter={(value: any, name: string, props: any) => [
                    `Score: ${value}/100, Mentions: ${props.payload.mentions}`,
                    props.payload.fullName
                  ]}
                />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Category Details Table */}
          <div className="mt-6 space-y-2">
            <h4 className="font-semibold mb-4">Detailed Breakdown</h4>
            <div className="grid gap-2">
              {Object.entries(summary.categoryScores).sort((a, b) => b[1].score - a[1].score).map(([category, data]) => (
                <div key={category} className="grid grid-cols-5 gap-4 p-3 rounded-lg bg-background/50 hover:bg-background/70 transition-colors text-sm" data-testid={`category-row-${category}`}>
                  <div className="col-span-2">
                    <p className="font-medium">{category}</p>
                  </div>
                  <div className="text-center">
                    <Badge variant={data.score >= 75 ? "default" : data.score >= 50 ? "secondary" : "destructive"}>
                      {data.score}/100
                    </Badge>
                  </div>
                  <div className="text-center text-muted-foreground">
                    {Math.round(data.brandMentionRate * 100)}% mention rate
                  </div>
                  <div className="text-center text-muted-foreground">
                    {data.brandMentions}/{data.totalAnswers} mentions
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Strong vs Weak Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="relative bg-emerald-500/10 border-emerald-500/20">
          <UITooltip>
            <TooltipTrigger asChild>
              <Info className="absolute top-3 right-3 size-4 text-muted-foreground/80 cursor-help z-10 hover:text-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
              <p className="font-semibold mb-2 text-emerald-400">Strong Categories</p>
              <p className="text-sm mb-3 leading-relaxed">These are question types where your brand is killing it! You're getting mentioned a lot AND ranking high.</p>
              <p className="text-xs font-semibold mb-2">Real Example:</p>
              <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded">If "Best / Top List" is your strong category, it means when people ask AI for "top motorcycles", you show up almost every time and often in the #1 or #2 spot.</p>
              <p className="text-xs leading-relaxed">These are your superpowers - keep creating content in these areas to stay on top!</p>
            </TooltipContent>
          </UITooltip>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-400">
              <Trophy className="size-5" />
              Strong Categories
            </CardTitle>
            <CardDescription>Where your brand excels in AI visibility</CardDescription>
          </CardHeader>
          <CardContent>
            {summary.strongCategories.length > 0 ? (
              <ul className="space-y-2">
                {summary.strongCategories.map((category) => (
                  <li key={category} className="flex items-start gap-2" data-testid={`strong-category-${category}`}>
                    <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">{category}</p>
                      <p className="text-sm text-muted-foreground">
                        Score: {summary.categoryScores[category]?.score}/100
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">No categories with strong performance yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="relative bg-red-500/10 border-red-500/20">
          <UITooltip>
            <TooltipTrigger asChild>
              <Info className="absolute top-3 right-3 size-4 text-muted-foreground/80 cursor-help z-10 hover:text-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
              <p className="font-semibold mb-2 text-red-400">Weak Categories</p>
              <p className="text-sm mb-3 leading-relaxed">These are question types where you're barely showing up. AI either doesn't mention you or ranks you way down the list.</p>
              <p className="text-xs font-semibold mb-2">Real Example:</p>
              <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded">If "Comparison Queries" is weak, it means when someone asks "Honda vs Royal Enfield", AI often doesn't include you in the comparison or puts you at the bottom.</p>
              <p className="text-xs leading-relaxed">These are your biggest opportunities! Create better content for these topics to fill the gaps.</p>
            </TooltipContent>
          </UITooltip>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-400">
              <AlertCircle className="size-5" />
              Weak Categories
            </CardTitle>
            <CardDescription>Areas needing improvement</CardDescription>
          </CardHeader>
          <CardContent>
            {summary.weakCategories.length > 0 ? (
              <ul className="space-y-2">
                {summary.weakCategories.map((category) => (
                  <li key={category} className="flex items-start gap-2" data-testid={`weak-category-${category}`}>
                    <AlertCircle className="size-5 text-red-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">{category}</p>
                      <p className="text-sm text-muted-foreground">
                        Score: {summary.categoryScores[category]?.score}/100
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">Great! No weak categories detected.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 4. Competitor AI Dominance */}
      <Card className="relative bg-card/30 border-white/5">
        <UITooltip>
          <TooltipTrigger asChild>
            <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10 hover:text-foreground" />
          </TooltipTrigger>
          <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
            <p className="font-semibold mb-2 text-base">Competitor AI Dominance</p>
            <p className="text-sm mb-3 leading-relaxed">Shows who else AI is talking about when answering questions in your industry. These are the brands you're competing against for AI visibility.</p>
            <p className="text-xs font-semibold mb-2">Real Example:</p>
            <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded">If "Honda" appears 85 times out of 200 questions, it means Honda got mentioned in 85 AI responses while answering motorcycle-related questions. That's 42.5% mention rate - very strong!</p>
            <p className="text-xs leading-relaxed">Your goal: Get mentioned as much as (or more than) these competitors. Study what they're doing right!</p>
          </TooltipContent>
        </UITooltip>
        <CardHeader>
          <CardTitle>Competitor AI Dominance</CardTitle>
          <CardDescription>Top 10 competitors mentioned in AI responses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={competitorChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff" fontSize={12} />
                <YAxis stroke="#ffffff" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: 'white' }}
                  formatter={(value, name, props) => [`${value} mentions`, props.payload.fullName]}
                />
                <Bar dataKey="count" fill="hsl(346, 84%, 61%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 5. Model Comparison */}
      {summary.modelScores && (
        <Card className="relative bg-card/30 border-white/5">
          <UITooltip>
            <TooltipTrigger asChild>
              <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10 hover:text-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
              <p className="font-semibold mb-2 text-base">Model-Level Comparison</p>
              <p className="text-sm mb-3 leading-relaxed">See how you perform on ChatGPT vs Google Gemini separately. Sometimes you do better on one than the other!</p>
              <p className="text-xs font-semibold mb-2">What the numbers mean:</p>
              <p className="text-xs mb-2 leading-relaxed bg-muted/50 p-2 rounded"><strong>Mention Rate 20%:</strong> Your brand appeared in 20 out of 100 answers from that AI</p>
              <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded"><strong>Avg Rank Quality 0.85:</strong> When mentioned, you usually rank #1 or #2 (closer to 1.0 = better)</p>
              <p className="text-xs leading-relaxed">Compare both to see which AI likes you more, then work on improving the weaker one!</p>
            </TooltipContent>
          </UITooltip>
          <CardHeader>
            <CardTitle>Model-Level Comparison</CardTitle>
            <CardDescription>How ChatGPT and Gemini treat your brand differently</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {summary.modelScores.chatgpt && (
                <div className="space-y-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-center gap-3">
                    <div className="size-10 flex items-center justify-center">
                      <img src="/chatgpt-logo.png" alt="ChatGPT" className="w-10 h-10 object-contain" />
                    </div>
                    <div>
                      <h4 className="font-semibold">ChatGPT</h4>
                      <p className="text-sm text-muted-foreground">Score: {summary.modelScores.chatgpt.aiVisibilityScore}/100</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mention Rate:</span>
                      <span className="font-medium">{Math.round(summary.modelScores.chatgpt.mentionRate * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Avg Rank Quality:</span>
                      <span className="font-medium">{summary.modelScores.chatgpt.avgRank.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              {summary.modelScores.gemini && (
                <div className="space-y-4 p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                  <div className="flex items-center gap-3">
                    <div className="size-10 flex items-center justify-center">
                      <img src="/gemini-logo.png" alt="Gemini" className="w-10 h-10 object-contain" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Gemini</h4>
                      <p className="text-sm text-muted-foreground">Score: {summary.modelScores.gemini.aiVisibilityScore}/100</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mention Rate:</span>
                      <span className="font-medium">{Math.round(summary.modelScores.gemini.mentionRate * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Avg Rank Quality:</span>
                      <span className="font-medium">{summary.modelScores.gemini.avgRank.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Category Coverage Map */}
      <Card className="relative bg-card/30 border-white/5">
        <UITooltip>
          <TooltipTrigger asChild>
            <Info className="absolute top-3 right-3 size-4 text-muted-foreground cursor-help z-10 hover:text-foreground" />
          </TooltipTrigger>
          <TooltipContent className="max-w-md bg-popover/95 backdrop-blur-sm border-border" side="bottom">
            <p className="font-semibold mb-2 text-base">Category Coverage</p>
            <p className="text-sm mb-3 leading-relaxed">A simple checklist showing which question types mention your brand at all. Green checkmark = you're there, Red X = you're missing.</p>
            <p className="text-xs font-semibold mb-2">Real Example:</p>
            <p className="text-xs mb-2 leading-relaxed bg-muted/50 p-2 rounded">✓ <strong>Best / Top List:</strong> AI mentioned you at least once when listing top brands</p>
            <p className="text-xs mb-3 leading-relaxed bg-muted/50 p-2 rounded">✗ <strong>Problem-Solving:</strong> AI never mentioned you when answering "how to solve X problem"</p>
            <p className="text-xs leading-relaxed">More checkmarks = better! Each missing category is a blind spot where AI doesn't know about you.</p>
          </TooltipContent>
        </UITooltip>
        <CardHeader>
          <CardTitle>Category Coverage</CardTitle>
          <CardDescription>Which categories mention your brand at all</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(summary.categoryCoverage).map(([category, mentioned]) => (
              <div key={category} className="flex items-center gap-3 p-3 rounded-lg bg-background/50" data-testid={`coverage-${category}`}>
                {mentioned ? (
                  <CheckCircle2 className="size-5 text-emerald-500 flex-shrink-0" />
                ) : (
                  <AlertCircle className="size-5 text-red-500 flex-shrink-0" />
                )}
                <span className={mentioned ? "text-foreground" : "text-muted-foreground"}>{category}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
    </TooltipProvider>
  );
}
