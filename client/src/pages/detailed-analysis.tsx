import { useEffect, useState, useMemo } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useAuthStore } from "@/lib/auth-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle, XCircle, TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp, Filter, BarChart3 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ReactMarkdown from "react-markdown";

interface DetailedAnalysisData {
  scanId: string;
  brandName: string;
  totalQuestions: number;
  results: Array<{
    qid: number;
    category: string;
    question: string;
    chatgpt: {
      s3Path?: string;
      brandMentioned?: boolean;
      brandRank?: number | null;
      competitors?: Array<{ name: string; rank: number }>;
      sentiment?: string;
      summary?: string;
    };
    gemini: {
      s3Path?: string;
      brandMentioned?: boolean;
      brandRank?: number | null;
      competitors?: Array<{ name: string; rank: number }>;
      sentiment?: string;
      summary?: string;
    };
  }>;
  lambdaStatus: Record<string, string>;
}

export default function DetailedAnalysisPage() {
  const [, params] = useRoute("/detailed-analysis/:scanId");
  const scanId = params?.scanId;
  const user = useAuthStore((state) => state.user);
  const [, setLocation] = useLocation();
  
  const [data, setData] = useState<DetailedAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedAnswers, setExpandedAnswers] = useState<Record<string, boolean>>({});
  const [loadingAnswers, setLoadingAnswers] = useState<Record<string, boolean>>({});
  const [fullAnswers, setFullAnswers] = useState<Record<string, string>>({});
  
  // Filter states
  const [filterModel, setFilterModel] = useState<string>("all");
  const [filterBrandMentioned, setFilterBrandMentioned] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterRank, setFilterRank] = useState<string>("all");
  const [filterSentiment, setFilterSentiment] = useState<string>("all");

  useEffect(() => {
    if (!scanId || !user) return;

    const fetchData = async () => {
      try {
        const response = await fetch(`/api/scans/${scanId}/detailed-analysis?userId=${user.userId}`);
        if (!response.ok) throw new Error("Failed to fetch analysis");
        const analysisData = await response.json();
        setData(analysisData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [scanId, user]);

  const fetchFullAnswer = async (qid: number, model: "chatgpt" | "gemini") => {
    const key = `${qid}-${model}`;
    
    if (fullAnswers[key]) {
      // Already fetched, just toggle
      setExpandedAnswers(prev => ({ ...prev, [key]: !prev[key] }));
      return;
    }
    
    setLoadingAnswers(prev => ({ ...prev, [key]: true }));
    
    try {
      const response = await fetch(`/api/scans/${scanId}/answer/${model}/${qid}`);
      if (!response.ok) throw new Error("Failed to fetch answer");
      const data = await response.json();
      
      setFullAnswers(prev => ({ ...prev, [key]: data.answer }));
      setExpandedAnswers(prev => ({ ...prev, [key]: true }));
    } catch (err: any) {
      console.error("Error fetching answer:", err);
    } finally {
      setLoadingAnswers(prev => ({ ...prev, [key]: false }));
    }
  };

  const getSentimentIcon = (sentiment?: string) => {
    switch (sentiment?.toLowerCase()) {
      case "positive":
        return <TrendingUp className="size-4 text-emerald-500" />;
      case "negative":
        return <TrendingDown className="size-4 text-red-500" />;
      default:
        return <Minus className="size-4 text-muted-foreground" />;
    }
  };

  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment?.toLowerCase()) {
      case "positive":
        return "text-emerald-500";
      case "negative":
        return "text-red-500";
      default:
        return "text-muted-foreground";
    }
  };
  
  // Extract unique categories from results
  const categories = useMemo(() => {
    if (!data) return [];
    const uniqueCategories = new Set(data.results.map(r => r.category));
    return Array.from(uniqueCategories).sort();
  }, [data]);
  
  // Filter results based on selected filters
  const filteredResults = useMemo(() => {
    if (!data) return [];
    
    return data.results.filter(result => {
      // Filter by category first (applies to all models)
      if (filterCategory !== "all" && result.category !== filterCategory) {
        return false;
      }
      
      // Determine which model(s) to check based on filterModel
      const modelsToCheck: ("chatgpt" | "gemini")[] = 
        filterModel === "all" ? ["chatgpt", "gemini"] : [filterModel as "chatgpt" | "gemini"];
      
      // If a specific model is selected, ensure that model has at least SOME data
      // This makes the model filter actually filter the results
      if (filterModel !== "all") {
        const model = filterModel as "chatgpt" | "gemini";
        const modelData = result[model];
        
        // Check if the model has any meaningful data
        const hasData = 
          modelData?.brandMentioned !== undefined ||
          modelData?.brandRank !== undefined &&  modelData?.brandRank !== null ||
          modelData?.sentiment !== undefined ||
          modelData?.summary !== undefined;
        
        if (!hasData) return false;
      }
      
      // For each active filter, check if at least one of the selected models matches
      // IMPORTANT: Missing/null data in a model should FAIL the filter, not pass it
      
      // Filter by brand mentioned
      if (filterBrandMentioned !== "all") {
        const mentioned = filterBrandMentioned === "yes";
        const anyMatch = modelsToCheck.some(model => {
          const modelData = result[model];
          // Explicit check: brandMentioned must match exactly
          return modelData?.brandMentioned === mentioned;
        });
        if (!anyMatch) return false;
      }
      
      // Filter by rank
      if (filterRank !== "all") {
        const rankValue = parseInt(filterRank);
        const anyMatch = modelsToCheck.some(model => {
          const modelData = result[model];
          // Explicit check: brandRank must exist and match
          return modelData?.brandRank === rankValue;
        });
        if (!anyMatch) return false;
      }
      
      // Filter by sentiment
      if (filterSentiment !== "all") {
        const anyMatch = modelsToCheck.some(model => {
          const modelData = result[model];
          // Explicit check: sentiment must exist and match
          return modelData?.sentiment?.toLowerCase() === filterSentiment;
        });
        if (!anyMatch) return false;
      }
      
      return true;
    });
  }, [data, filterModel, filterBrandMentioned, filterCategory, filterRank, filterSentiment]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center animate-pulse mx-auto mb-4">
            <span className="text-3xl">🔍</span>
          </div>
          <p className="text-muted-foreground">Loading detailed analysis...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">Error: {error || "Data not found"}</p>
          <Link href={`/results/${scanId}`}>
            <Button variant="outline">Back to Results</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">
            Question-wise Analysis
          </h1>
          <p className="text-muted-foreground">
            {data.brandName} • {data.totalQuestions} questions analyzed • {filteredResults.length} shown
          </p>
        </div>
        <Button 
          onClick={() => setLocation(`/overall-analysis/${scanId}`)}
          className="gap-2"
          disabled={!scanId || loading}
          data-testid="button-overall-analysis"
        >
          <BarChart3 className="size-4" />
          Overall Analysis
        </Button>
      </div>
      
      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Filter className="size-5" />
            <CardTitle className="text-lg">Filters</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">AI Model</label>
              <Select value={filterModel} onValueChange={setFilterModel}>
                <SelectTrigger data-testid="filter-model">
                  <SelectValue placeholder="All Models" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Models</SelectItem>
                  <SelectItem value="chatgpt">ChatGPT Only</SelectItem>
                  <SelectItem value="gemini">Gemini Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Brand Mentioned</label>
              <Select value={filterBrandMentioned} onValueChange={setFilterBrandMentioned}>
                <SelectTrigger data-testid="filter-brand-mentioned">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger data-testid="filter-category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Brand Rank</label>
              <Select value={filterRank} onValueChange={setFilterRank}>
                <SelectTrigger data-testid="filter-rank">
                  <SelectValue placeholder="All Ranks" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ranks</SelectItem>
                  <SelectItem value="1">#1</SelectItem>
                  <SelectItem value="2">#2</SelectItem>
                  <SelectItem value="3">#3</SelectItem>
                  <SelectItem value="4">#4</SelectItem>
                  <SelectItem value="5">#5</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Sentiment</label>
              <Select value={filterSentiment} onValueChange={setFilterSentiment}>
                <SelectTrigger data-testid="filter-sentiment">
                  <SelectValue placeholder="All Sentiments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sentiments</SelectItem>
                  <SelectItem value="positive">Positive</SelectItem>
                  <SelectItem value="neutral">Neutral</SelectItem>
                  <SelectItem value="negative">Negative</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {filteredResults.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No results match the selected filters</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => {
                  setFilterModel("all");
                  setFilterBrandMentioned("all");
                  setFilterCategory("all");
                  setFilterRank("all");
                  setFilterSentiment("all");
                }}
              >
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          filteredResults.map((result) => (
          <Card key={result.qid} className="overflow-hidden">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <Badge variant="outline" className="mb-2">
                    {result.category}
                  </Badge>
                  <CardTitle className="text-lg mb-2">
                    Q{result.qid}: {result.question}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              <Tabs defaultValue="chatgpt" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="chatgpt" className="gap-2">
                    <img src="/chatgpt-logo.png" alt="ChatGPT" className="w-4 h-4 object-contain" />
                    ChatGPT Analysis
                  </TabsTrigger>
                  <TabsTrigger value="gemini" className="gap-2">
                    <img src="/gemini-logo.png" alt="Gemini" className="w-4 h-4 object-contain" />
                    Gemini Analysis
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="chatgpt" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Brand Mentioned</p>
                      <div className="flex items-center gap-2">
                        {result.chatgpt.brandMentioned ? (
                          <CheckCircle className="size-5 text-emerald-500" />
                        ) : (
                          <XCircle className="size-5 text-red-500" />
                        )}
                        <span className="font-semibold">
                          {result.chatgpt.brandMentioned ? "Yes" : "No"}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Brand Rank</p>
                      <p className="text-2xl font-bold">
                        {result.chatgpt.brandRank ? `#${result.chatgpt.brandRank}` : "N/A"}
                      </p>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Sentiment</p>
                      <div className="flex items-center gap-2">
                        {getSentimentIcon(result.chatgpt.sentiment)}
                        <span className={`font-semibold capitalize ${getSentimentColor(result.chatgpt.sentiment)}`}>
                          {result.chatgpt.sentiment || "Neutral"}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Competitors</p>
                      <p className="text-sm font-semibold">
                        {result.chatgpt.competitors?.length || 0} found
                      </p>
                    </div>
                  </div>
                  
                  {result.chatgpt.competitors && result.chatgpt.competitors.length > 0 && (
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <p className="text-sm font-semibold mb-2">Competitor Rankings:</p>
                      <div className="flex flex-wrap gap-2">
                        {result.chatgpt.competitors.map((comp, idx) => (
                          <Badge key={idx} variant="secondary">
                            #{comp.rank} {comp.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {result.chatgpt.summary && (
                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <p className="text-sm font-semibold mb-2">Analysis Summary:</p>
                      <p className="text-sm text-muted-foreground">
                        {result.chatgpt.summary}
                      </p>
                    </div>
                  )}
                  
                  <Collapsible
                    open={expandedAnswers[`${result.qid}-chatgpt`]}
                    onOpenChange={() => fetchFullAnswer(result.qid, "chatgpt")}
                  >
                    <CollapsibleTrigger asChild>
                      <Button variant="outline" className="w-full gap-2" data-testid={`button-view-answer-${result.qid}-chatgpt`}>
                        {loadingAnswers[`${result.qid}-chatgpt`] ? (
                          "Loading..."
                        ) : expandedAnswers[`${result.qid}-chatgpt`] ? (
                          <>
                            <ChevronUp className="size-4" />
                            Hide Full Answer
                          </>
                        ) : (
                          <>
                            <ChevronDown className="size-4" />
                            View Full AI Answer
                          </>
                        )}
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-4">
                      <div className="p-4 rounded-lg bg-muted/50 border border-border max-h-96 overflow-y-auto">
                        <p className="text-xs font-semibold text-muted-foreground mb-3">ChatGPT Response:</p>
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <ReactMarkdown>{fullAnswers[`${result.qid}-chatgpt`] || ""}</ReactMarkdown>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </TabsContent>
                
                <TabsContent value="gemini" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Brand Mentioned</p>
                      <div className="flex items-center gap-2">
                        {result.gemini.brandMentioned ? (
                          <CheckCircle className="size-5 text-emerald-500" />
                        ) : (
                          <XCircle className="size-5 text-red-500" />
                        )}
                        <span className="font-semibold">
                          {result.gemini.brandMentioned ? "Yes" : "No"}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Brand Rank</p>
                      <p className="text-2xl font-bold">
                        {result.gemini.brandRank ? `#${result.gemini.brandRank}` : "N/A"}
                      </p>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Sentiment</p>
                      <div className="flex items-center gap-2">
                        {getSentimentIcon(result.gemini.sentiment)}
                        <span className={`font-semibold capitalize ${getSentimentColor(result.gemini.sentiment)}`}>
                          {result.gemini.sentiment || "Neutral"}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Competitors</p>
                      <p className="text-sm font-semibold">
                        {result.gemini.competitors?.length || 0} found
                      </p>
                    </div>
                  </div>
                  
                  {result.gemini.competitors && result.gemini.competitors.length > 0 && (
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <p className="text-sm font-semibold mb-2">Competitor Rankings:</p>
                      <div className="flex flex-wrap gap-2">
                        {result.gemini.competitors.map((comp, idx) => (
                          <Badge key={idx} variant="secondary">
                            #{comp.rank} {comp.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {result.gemini.summary && (
                    <div className="p-4 rounded-lg bg-purple/5 border border-purple/20">
                      <p className="text-sm font-semibold mb-2">Analysis Summary:</p>
                      <p className="text-sm text-muted-foreground">
                        {result.gemini.summary}
                      </p>
                    </div>
                  )}
                  
                  <Collapsible
                    open={expandedAnswers[`${result.qid}-gemini`]}
                    onOpenChange={() => fetchFullAnswer(result.qid, "gemini")}
                  >
                    <CollapsibleTrigger asChild>
                      <Button variant="outline" className="w-full gap-2" data-testid={`button-view-answer-${result.qid}-gemini`}>
                        {loadingAnswers[`${result.qid}-gemini`] ? (
                          "Loading..."
                        ) : expandedAnswers[`${result.qid}-gemini`] ? (
                          <>
                            <ChevronUp className="size-4" />
                            Hide Full Answer
                          </>
                        ) : (
                          <>
                            <ChevronDown className="size-4" />
                            View Full AI Answer
                          </>
                        )}
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-4">
                      <div className="p-4 rounded-lg bg-muted/50 border border-border max-h-96 overflow-y-auto">
                        <p className="text-xs font-semibold text-muted-foreground mb-3">Gemini Response:</p>
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <ReactMarkdown>{fullAnswers[`${result.qid}-gemini`] || ""}</ReactMarkdown>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ))
        )}
      </div>
    </div>
  );
}
