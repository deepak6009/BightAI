import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  Target, 
  TrendingUp, 
  Users, 
  MessageSquare, 
  Lightbulb, 
  Calendar, 
  CheckCircle2,
  AlertCircle,
  Award,
  BarChart3,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Info
} from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { api, type ScanForRecommendations } from "@/lib/api";
import { format } from "date-fns";

export default function RecommendationsPage() {
  const user = useAuthStore((state) => state.user);
  const [scans, setScans] = useState<ScanForRecommendations[]>([]);
  const [selectedScan, setSelectedScan] = useState<string>("");
  const [recommendations, setRecommendations] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      loadScans();
    }
  }, [user]);

  const loadScans = async () => {
    if (!user) return;
    
    try {
      const { scans: scanList } = await api.recommendations.getScans(user.userId);
      setScans(scanList);
    } catch (err: any) {
      console.error("Failed to load scans:", err);
      setError(err.message);
    }
  };

  const loadRecommendations = async (scanUuid: string) => {
    if (!user) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await api.recommendations.getRecommendations(user.userId, scanUuid);
      setRecommendations(data);
    } catch (err: any) {
      console.error("Failed to load recommendations:", err);
      setError(err.message);
      setRecommendations(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScanSelect = (scanUuid: string) => {
    setSelectedScan(scanUuid);
    loadRecommendations(scanUuid);
  };

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return "text-green-500";
    if (score >= 50) return "text-amber-500";
    return "text-red-500";
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 75) return "bg-green-500/10 text-green-500 border-green-500/20";
    if (score >= 50) return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    return "bg-red-500/10 text-red-500 border-red-500/20";
  };

  if (!user) {
    return <div className="p-8">Please log in to view recommendations.</div>;
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen p-6 space-y-6">
        {/* Header Section */}
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display" data-testid="text-recommendations-title">
              AI Visibility Recommendations
            </h1>
            <p className="text-muted-foreground mt-2">
              Strategic insights to boost your brand's visibility across AI models
            </p>
          </div>

        {/* Scan Selector */}
        <Card className="bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="size-5" />
              Select a Scan
            </CardTitle>
            <CardDescription>
              Choose a completed scan to view detailed recommendations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedScan} onValueChange={handleScanSelect}>
              <SelectTrigger data-testid="select-scan">
                <SelectValue placeholder="Choose a scan..." />
              </SelectTrigger>
              <SelectContent>
                {scans.map((scan) => (
                  <SelectItem key={scan.scanUuid} value={scan.scanUuid} data-testid={`option-scan-${scan.scanUuid}`}>
                    <div className="flex flex-col">
                      <span className="font-medium">{scan.brandName}</span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(scan.completedAt), "MMM d, yyyy 'at' h:mm a")}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {/* Loading State */}
      {isLoading && (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-muted-foreground">Loading recommendations...</p>
          </div>
        </Card>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <Card className="p-6 border-red-500/20 bg-red-500/5">
          <div className="flex items-start gap-3">
            <AlertCircle className="size-5 text-red-500 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-500">Error</h3>
              <p className="text-sm text-muted-foreground mt-1">{error}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Recommendations Content */}
      {recommendations && !isLoading && (
        <div className="space-y-6">
          {/* Executive Summary */}
          <Card className="bg-gradient-to-br from-primary/5 to-purple-500/5 border-primary/20">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-2xl font-display flex items-center gap-2">
                    <Sparkles className="size-6 text-primary" />
                    Executive Summary
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="size-4 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-sm">
                        <p className="font-semibold mb-1">What is this?</p>
                        <p className="text-sm">
                          A high-level overview of your brand's AI visibility performance. This summary highlights your biggest strengths and weaknesses, helping you understand where you stand in the AI landscape.
                        </p>
                        <p className="text-sm mt-2">
                          <strong>Why it matters:</strong> Think of this as your report card from AI models - it tells you at a glance whether ChatGPT and Gemini are recommending your brand or ignoring it.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Brand: <span className="font-semibold text-foreground">{recommendations.brandName}</span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-base leading-relaxed" data-testid="text-executive-summary">
                {recommendations.executiveSummary}
              </p>
            </CardContent>
          </Card>

          {/* Top Competitors Section */}
          {recommendations.topCompetitorInsights && recommendations.topCompetitorInsights.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                <Users className="size-6 text-primary" />
                Top Competitors Analysis
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p className="font-semibold mb-1">What is this?</p>
                    <p className="text-sm">
                      Your top 3 toughest competitors in the AI visibility race. These are brands that AI models mention more often than yours when people ask questions in your industry.
                    </p>
                    <p className="text-sm mt-2">
                      <strong>Example:</strong> If ChatGPT mentions "Competitor X" 75 times but only mentions your brand 32 times, they're beating you in AI visibility.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {recommendations.topCompetitorInsights.slice(0, 3).map((competitor: any, idx: number) => (
                  <Card key={idx} className="bg-card/50 backdrop-blur" data-testid={`card-competitor-${idx}`}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                          #{idx + 1} Competitor
                        </Badge>
                        <Award className="size-5 text-amber-500" />
                      </div>
                      <CardTitle className="text-xl mt-3">{competitor.competitor}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Why They Outrank You */}
                      <div>
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <TrendingUp className="size-4" />
                          Why They Outrank You
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="size-3 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">
                                The main reason this competitor gets more AI mentions than you. Usually it's because they're more famous, have more online content, or dominate specific categories.
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {competitor.whyTheyOutrankYou}
                        </p>
                      </div>

                      {/* Key Evidence */}
                      <div>
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          Key Evidence
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="size-3 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">
                                Hard numbers showing exactly how much this competitor beats you. "Appearances" = how many times AI models mentioned them vs you.
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-background/50 p-2 rounded">
                            <p className="text-xs text-muted-foreground">Appearances</p>
                            <p className="font-semibold">
                              {competitor.evidence.competitorAppearances} vs {competitor.evidence.yourAppearances}
                            </p>
                          </div>
                          <div className="bg-background/50 p-2 rounded">
                            <p className="text-xs text-muted-foreground">Categories</p>
                            <p className="font-semibold">{competitor.evidence.dominantCategories.length}</p>
                          </div>
                        </div>
                      </div>

                      {/* Actionable Insights */}
                      <div>
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <CheckCircle2 className="size-4 text-green-500" />
                          Actionable Insights
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="size-3 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">
                                Specific steps you can take today to close the gap with this competitor. These are practical actions, not vague advice.
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </h4>
                        <ul className="space-y-1.5">
                          {competitor.actionableInsights.slice(0, 3).map((insight: string, i: number) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                              <span className="text-primary mt-0.5">•</span>
                              <span>{insight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Category-Level Recommendations Table */}
          {recommendations.categoryRecommendations && recommendations.categoryRecommendations.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                <BarChart3 className="size-6 text-primary" />
                Category Performance Recommendations
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p className="font-semibold mb-1">What is this?</p>
                    <p className="text-sm">
                      Your performance broken down by 10 different question types. Each category shows how often AI models recommend you vs competitors when people ask that type of question.
                    </p>
                    <p className="text-sm mt-2">
                      <strong>Example:</strong> A score of 0 for "Problem-Solving" means AI models never recommend you when people ask for solutions - only your competitors get mentioned.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h2>
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-muted/50 border-b">
                        <tr>
                          <th className="text-left p-4 font-semibold">
                            <div className="flex items-center gap-2">
                              Category
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="size-3 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="text-xs">The type of question being asked, like "Best / Top List" or "Problem-Solving"</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </th>
                          <th className="text-center p-4 font-semibold">
                            <div className="flex items-center justify-center gap-2">
                              Your Score
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="size-3 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="text-xs">0-100 score showing how well you perform in this category. Higher = AI mentions you more often for this type of question.</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </th>
                          <th className="text-left p-4 font-semibold">
                            <div className="flex items-center gap-2">
                              Dominant Competitor
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="size-3 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="text-xs">The brand winning in this category - they get mentioned most often when people ask these types of questions.</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </th>
                          <th className="text-left p-4 font-semibold">
                            <div className="flex items-center gap-2">
                              Why They Win
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="size-3 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="text-xs">The specific reason this competitor dominates this category - usually relates to reputation, content, or market position.</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </th>
                          <th className="text-left p-4 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recommendations.categoryRecommendations.map((cat: any, idx: number) => (
                          <>
                            <tr 
                              key={idx} 
                              className="border-b hover:bg-muted/30 cursor-pointer"
                              onClick={() => toggleCategory(cat.category)}
                              data-testid={`row-category-${idx}`}
                            >
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  {expandedCategories.has(cat.category) ? (
                                    <ChevronUp className="size-4 text-muted-foreground" />
                                  ) : (
                                    <ChevronDown className="size-4 text-muted-foreground" />
                                  )}
                                  <span className="font-medium">{cat.category}</span>
                                </div>
                              </td>
                              <td className="p-4 text-center">
                                <Badge className={getScoreBadgeColor(cat.yourScore)}>
                                  {cat.yourScore}
                                </Badge>
                              </td>
                              <td className="p-4">
                                <Badge variant="outline">{cat.dominantCompetitor}</Badge>
                              </td>
                              <td className="p-4 text-sm text-muted-foreground max-w-md">
                                {cat.competitorAdvantageReason}
                              </td>
                              <td className="p-4">
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleCategory(cat.category);
                                  }}
                                >
                                  View {cat.howToImproveThisCategory.length} tips
                                </Button>
                              </td>
                            </tr>
                            {expandedCategories.has(cat.category) && (
                              <tr>
                                <td colSpan={5} className="p-4 bg-muted/20">
                                  <div className="space-y-3">
                                    <h4 className="font-semibold text-sm">How to Improve:</h4>
                                    <ul className="space-y-2">
                                      {cat.howToImproveThisCategory.map((tip: string, i: number) => (
                                        <li key={i} className="flex items-start gap-3 text-sm">
                                          <CheckCircle2 className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                                          <span className="text-muted-foreground">{tip}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Sentiment Recommendations */}
          {recommendations.sentimentRecommendations && recommendations.sentimentRecommendations.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                <MessageSquare className="size-6 text-primary" />
                Sentiment Strategy
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p className="font-semibold mb-1">What is this?</p>
                    <p className="text-sm">
                      How AI models "feel" about your brand when they mention it. Positive sentiment means they praise you, neutral means they just state facts, negative means they criticize.
                    </p>
                    <p className="text-sm mt-2">
                      <strong>Example:</strong> "The best choice" = positive. "An available option" = neutral. "Poor quality" = negative.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendations.sentimentRecommendations.map((rec: string, idx: number) => (
                  <Card key={idx} className="bg-card/50 backdrop-blur" data-testid={`card-sentiment-${idx}`}>
                    <CardContent className="p-6">
                      <p className="text-sm leading-relaxed text-muted-foreground">{rec}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Brand Positioning Recommendations */}
          {recommendations.brandPositioningRecommendations && recommendations.brandPositioningRecommendations.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                <Lightbulb className="size-6 text-primary" />
                Brand Positioning Strategy
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p className="font-semibold mb-1">What is this?</p>
                    <p className="text-sm">
                      High-level strategies to make your brand stand out from competitors in AI recommendations. These are big-picture positioning moves.
                    </p>
                    <p className="text-sm mt-2">
                      <strong>Example:</strong> Instead of being "just another option in your category", position yourself as "the premium choice for specific customer type" to carve out a unique space.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h2>
              <div className="space-y-3">
                {recommendations.brandPositioningRecommendations.map((rec: string, idx: number) => (
                  <Card key={idx} className="border-l-4 border-l-primary" data-testid={`card-positioning-${idx}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {idx === 0 && <Target className="size-5 text-primary" />}
                          {idx === 1 && <TrendingUp className="size-5 text-primary" />}
                          {idx === 2 && <Sparkles className="size-5 text-primary" />}
                        </div>
                        <p className="text-base leading-relaxed flex-1">{rec}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Final Action Plan (Timeline) */}
          {recommendations.finalActionPlan && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                <Calendar className="size-6 text-primary" />
                Action Plan Timeline
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p className="font-semibold mb-1">What is this?</p>
                    <p className="text-sm">
                      Your roadmap to better AI visibility, broken into 3 stages: immediate actions (Week 1), short-term goals (Month 1), and long-term strategy (Month 3).
                    </p>
                    <p className="text-sm mt-2">
                      <strong>Why it matters:</strong> You can't improve everything at once. This timeline prioritizes what to tackle first for maximum impact.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h2>
              <Card className="bg-gradient-to-br from-primary/5 to-transparent">
                <CardContent className="p-8">
                  <div className="space-y-8">
                    {/* Week 1 */}
                    <div className="flex gap-6">
                      <div className="flex flex-col items-center">
                        <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center">
                          <Calendar className="size-6 text-primary" />
                        </div>
                        <div className="w-0.5 flex-1 bg-gradient-to-b from-primary/20 to-transparent mt-2" />
                      </div>
                      <div className="flex-1 pb-6">
                        <Badge className="bg-primary/10 text-primary border-primary/20 mb-3">Week 1</Badge>
                        <ul className="space-y-2 mt-3">
                          {recommendations.finalActionPlan.week_1_actions.map((action: string, i: number) => (
                            <li key={i} className="flex items-start gap-3">
                              <CheckCircle2 className="size-4 text-primary mt-1 flex-shrink-0" />
                              <span className="text-sm text-muted-foreground">{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Month 1 */}
                    <div className="flex gap-6">
                      <div className="flex flex-col items-center">
                        <div className="size-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                          <Calendar className="size-6 text-amber-500" />
                        </div>
                        <div className="w-0.5 flex-1 bg-gradient-to-b from-amber-500/20 to-transparent mt-2" />
                      </div>
                      <div className="flex-1 pb-6">
                        <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 mb-3">Month 1</Badge>
                        <ul className="space-y-2 mt-3">
                          {recommendations.finalActionPlan.month_1_actions.map((action: string, i: number) => (
                            <li key={i} className="flex items-start gap-3">
                              <CheckCircle2 className="size-4 text-amber-500 mt-1 flex-shrink-0" />
                              <span className="text-sm text-muted-foreground">{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Month 3 */}
                    <div className="flex gap-6">
                      <div className="flex flex-col items-center">
                        <div className="size-12 rounded-full bg-green-500/20 flex items-center justify-center">
                          <Calendar className="size-6 text-green-500" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20 mb-3">Month 3</Badge>
                        <ul className="space-y-2 mt-3">
                          {recommendations.finalActionPlan.month_3_actions.map((action: string, i: number) => (
                            <li key={i} className="flex items-start gap-3">
                              <CheckCircle2 className="size-4 text-green-500 mt-1 flex-shrink-0" />
                              <span className="text-sm text-muted-foreground">{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!selectedScan && !isLoading && scans.length === 0 && (
        <Card className="p-12 text-center">
          <AlertCircle className="size-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Scans Available</h3>
          <p className="text-muted-foreground">
            Complete a scan first to see personalized recommendations
          </p>
        </Card>
      )}

      {!selectedScan && !isLoading && scans.length > 0 && (
        <Card className="p-12 text-center">
          <Target className="size-12 text-primary/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Select a Scan</h3>
          <p className="text-muted-foreground">
            Choose a scan from the dropdown above to view recommendations
          </p>
        </Card>
      )}
      </div>
    </TooltipProvider>
  );
}
