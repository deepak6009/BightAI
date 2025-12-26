import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, CheckCircle, Clock, Download, Loader2, Calendar, Sparkles } from "lucide-react";
import { Link } from "wouter";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAuthStore } from "@/lib/auth-store";

interface Question {
  questionId: string;
  scanId: string;
  websiteId: string;
  index: number;
  text: string;
  categoryId: number;
  categoryName: string;
  createdAt: string;
}

interface Answer {
  answerId: string;
  questionId: string;
  scanId: string;
  model: string;
  fullResponse: string;
  brandMentioned: boolean;
  brandRank: number | null;
  competitors: Array<{ name: string; rank: number }>;
  sentiment: string;
  createdAt: string;
}

interface Category {
  id: number;
  name: string;
  questions: Question[];
}

interface Scan {
  scanId: string;
  websiteId: string;
  userId: string;
  companyName: string;
  status: string;
  progress: number;
  startedAt: string;
  completedAt?: string;
  currentStage?: string;
}

export default function ResultsPage() {
  const [, params] = useRoute("/results/:scanId");
  const initialScanId = params?.scanId;
  const user = useAuthStore((state) => state.user);
  const [, setLocation] = useLocation();

  const [scanId, setScanId] = useState(initialScanId);
  const [scan, setScan] = useState<Scan | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<{ [key: string]: Answer[] }>({});
  const [loading, setLoading] = useState(true);
  const [allScans, setAllScans] = useState<Scan[]>([]);
  const [websiteId, setWebsiteId] = useState<string | null>(null);
  const [checkingLambda, setCheckingLambda] = useState(false);

  // Fetch websiteId independently first to enable version selector
  useEffect(() => {
    if (!initialScanId || !user) return;

    const fetchWebsiteId = async () => {
      try {
        const scanResponse = await fetch(`/api/scans/${initialScanId}`);
        const scanData = await scanResponse.json();
        if (scanData.websiteId) {
          setWebsiteId(scanData.websiteId);
        }
      } catch (error) {
        console.error("Error fetching websiteId:", error);
      }
    };

    fetchWebsiteId();
  }, [initialScanId, user]);

  // Fetch all scans for this website to populate version selector
  useEffect(() => {
    if (!websiteId || !user) return;

    const fetchAllScansForWebsite = async () => {
      try {
        const response = await fetch(`/api/users/${user.userId}/scans?websiteId=${websiteId}`);
        const data = await response.json();
        // Include completed and completed_with_errors scans
        setAllScans(data.scans.filter((s: Scan) => 
          s.status === "completed" || s.status === "completed_with_errors"
        ));
      } catch (error) {
        console.error("Error fetching scans:", error);
      }
    };

    fetchAllScansForWebsite();
  }, [websiteId, user]);

  useEffect(() => {
    if (!scanId) return;

    // Clear answers cache and selection when switching scans
    setAnswers({});
    setSelectedQuestion(null);
    setLoading(true);

    const fetchScan = async () => {
      try {
        const response = await fetch(`/api/scans/${scanId}`);
        const data = await response.json();
        setScan(data);

        if (data.status === "completed" || data.status === "completed_with_errors") {
          const questionsResponse = await fetch(`/api/scans/${scanId}/questions`);
          const questionsData = await questionsResponse.json();
          
          // API now guarantees categories even for old scans (fallback logic in backend)
          const cats = questionsData.categories || [];
          setCategories(cats);

          // Find first non-empty category and select its first question
          const firstCategoryWithQuestions = cats.find((cat: Category) => cat.questions.length > 0);
          if (firstCategoryWithQuestions) {
            setSelectedQuestion(firstCategoryWithQuestions.questions[0]);
          }
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching scan:", error);
        setLoading(false);
      }
    };

    fetchScan();

    // Poll if status is not completed
    const shouldPoll = !scan || (scan.status !== "completed" && scan.status !== "completed_with_errors");
    if (shouldPoll) {
      const interval = setInterval(fetchScan, 2000);
      return () => clearInterval(interval);
    }
  }, [scanId, scan?.status]);

  useEffect(() => {
    if (!selectedQuestion) return;

    const fetchAnswers = async () => {
      try {
        const response = await fetch(`/api/questions/${selectedQuestion.questionId}/answers`);
        const data = await response.json();
        setAnswers(prev => ({
          ...prev,
          [selectedQuestion.questionId]: data.answers || []
        }));
      } catch (error) {
        console.error("Error fetching answers:", error);
      }
    };

    // Always fetch if not already cached for this scan
    if (!answers[selectedQuestion.questionId]) {
      fetchAnswers();
    }
  }, [selectedQuestion]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!scan) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Scan not found</p>
      </div>
    );
  }

  const chatgptAnswer = answers[selectedQuestion?.questionId || ""]?.find(a => a.model === "ChatGPT");
  const geminiAnswer = answers[selectedQuestion?.questionId || ""]?.find(a => a.model === "Gemini");

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const handleViewAnalysis = async () => {
    if (!scanId || !user) return;
    
    setCheckingLambda(true);
    
    try {
      // Check lambda status first
      const response = await fetch(`/api/scans/${scanId}/lambda-status?userId=${user.userId}`);
      const data = await response.json();
      
      if (data.statuses) {
        // Count completed lambdas
        const completedCount = Object.values(data.statuses).filter(
          (status) => status === "completed"
        ).length;
        
        // If all 5 lambdas are completed, go directly to detailed analysis
        if (completedCount === 5) {
          setLocation(`/detailed-analysis/${scanId}`);
        } else {
          // Otherwise, show the loading page
          setLocation(`/analysis/${scanId}`);
        }
      } else {
        // If no status data, show loading page
        setLocation(`/analysis/${scanId}`);
      }
    } catch (error) {
      console.error("Error checking lambda status:", error);
      // On error, default to showing loading page
      setLocation(`/analysis/${scanId}`);
    } finally {
      setCheckingLambda(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/onboarding">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">AI Answers</h1>
            <p className="text-muted-foreground" data-testid="text-company-name">{scan.companyName}</p>
          </div>
        </div>
        <div className="flex gap-3">
          {allScans.length > 1 && (
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              <Select value={scanId} onValueChange={setScanId}>
                <SelectTrigger className="w-[240px]" data-testid="select-scan-version">
                  <SelectValue>
                    {(() => {
                      const currentScan = allScans.find(s => s.scanId === scanId);
                      const currentIndex = allScans.findIndex(s => s.scanId === scanId);
                      return currentScan 
                        ? `${formatDate(currentScan.startedAt)} ${currentIndex === 0 ? '(Latest)' : ''}`
                        : 'Select scan version';
                    })()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {allScans.map((s, idx) => (
                    <SelectItem key={s.scanId} value={s.scanId} data-testid={`option-scan-${idx}`}>
                      {formatDate(s.startedAt)} {idx === 0 && "(Latest)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <Button 
            className="gap-2" 
            data-testid="button-view-analysis"
            onClick={handleViewAnalysis}
            disabled={checkingLambda}
          >
            {checkingLambda ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Checking...
              </>
            ) : (
              <>
                <Sparkles className="size-4" /> View Question-wise Analysis
              </>
            )}
          </Button>
        </div>
      </div>

      {scan.status !== "completed" && scan.status !== "completed_with_errors" && (
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <Clock className="size-5 text-primary" />
            <div className="flex-1">
              <p className="font-medium" data-testid="text-status-processing">Processing Questions...</p>
              <p className="text-sm text-muted-foreground" data-testid="text-progress-stage">{scan.currentStage || "Initializing"}</p>
            </div>
          </div>
          <Progress value={scan.progress || 0} className="mb-2" data-testid="progress-scan" />
          <p className="text-sm text-muted-foreground text-right" data-testid="text-progress-percent">{scan.progress || 0}%</p>
        </Card>
      )}

      {(scan.status === "completed" || scan.status === "completed_with_errors") && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 p-4 max-h-[calc(100vh-200px)] overflow-hidden flex flex-col">
            <h2 className="font-semibold mb-4" data-testid="text-questions-title">
              Questions by Category
            </h2>
            <div className="flex-1 overflow-y-auto pr-2">
              <Accordion type="multiple" className="w-full">
                {categories.map((category) => (
                  <AccordionItem key={category.id} value={`category-${category.id}`}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center justify-between w-full pr-4">
                        <span className="font-medium text-sm">{category.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {category.questions.length}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2 pt-2">
                        {category.questions.map((question, idx) => {
                          const questionAnswers = answers[question.questionId] || [];
                          const isComplete = questionAnswers.length === 2;
                          const isSelected = selectedQuestion?.questionId === question.questionId;

                          return (
                            <button
                              key={question.questionId}
                              onClick={() => setSelectedQuestion(question)}
                              className={`w-full text-left p-3 rounded-lg border transition-all ${
                                isSelected
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50"
                              }`}
                              data-testid={`button-question-${category.id}-${idx}`}
                            >
                              <div className="flex items-start gap-2">
                                <span className="text-xs font-mono text-muted-foreground mt-0.5">
                                  #{question.index + 1}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs line-clamp-2">{question.text}</p>
                                  {isComplete && (
                                    <CheckCircle className="size-3 text-green-500 mt-1" />
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </Card>

          <Card className="lg:col-span-2 p-6">
            {selectedQuestion ? (
              <>
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="text-xs" data-testid="badge-question-number">
                      Question #{selectedQuestion.index + 1}
                    </Badge>
                    <Badge variant="outline" className="text-xs" data-testid="badge-category">
                      {selectedQuestion.categoryName}
                    </Badge>
                  </div>
                  <h2 className="text-xl font-semibold" data-testid="text-selected-question">
                    {selectedQuestion.text}
                  </h2>
                </div>

                <Tabs defaultValue="chatgpt" className="w-full">
                  <TabsList className="grid w-full grid-cols-2" data-testid="tabs-models">
                    <TabsTrigger value="chatgpt" className="gap-2" data-testid="tab-chatgpt">
                      <img src="/chatgpt-logo.png" alt="ChatGPT" className="w-4 h-4 object-contain" />
                      ChatGPT
                    </TabsTrigger>
                    <TabsTrigger value="gemini" className="gap-2" data-testid="tab-gemini">
                      <img src="/gemini-logo.png" alt="Gemini" className="w-4 h-4 object-contain" />
                      Gemini
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="chatgpt" className="mt-6 space-y-4" data-testid="content-chatgpt">
                    {chatgptAnswer ? (
                      <>
                        <div className="space-y-2">
                          <h3 className="font-medium text-sm text-muted-foreground">Response</h3>
                          <div className="p-4 bg-muted rounded-lg prose prose-invert prose-sm max-w-none overflow-auto" data-testid="text-chatgpt-response">
                            <Markdown remarkPlugins={[remarkGfm]}>{chatgptAnswer.fullResponse}</Markdown>
                          </div>
                        </div>

                        {chatgptAnswer.brandRank && (
                          <div>
                            <h3 className="font-medium text-sm text-muted-foreground mb-2">Brand Rank</h3>
                            <Badge data-testid="badge-chatgpt-rank">#{chatgptAnswer.brandRank}</Badge>
                          </div>
                        )}

                        {chatgptAnswer.competitors && chatgptAnswer.competitors.length > 0 && (
                          <div>
                            <h3 className="font-medium text-sm text-muted-foreground mb-2">Competitors Mentioned</h3>
                            <div className="flex flex-wrap gap-2">
                              {chatgptAnswer.competitors.map((comp, idx) => (
                                <Badge key={idx} variant="outline" data-testid={`badge-chatgpt-competitor-${idx}`}>
                                  {comp.name} (#{comp.rank})
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground" data-testid="text-chatgpt-loading">
                        <Loader2 className="size-6 animate-spin mx-auto mb-2" />
                        <p>Loading ChatGPT response...</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="gemini" className="mt-6 space-y-4" data-testid="content-gemini">
                    {geminiAnswer ? (
                      <>
                        <div className="space-y-2">
                          <h3 className="font-medium text-sm text-muted-foreground">Response</h3>
                          <div className="p-4 bg-muted rounded-lg prose prose-invert prose-sm max-w-none overflow-auto" data-testid="text-gemini-response">
                            <Markdown remarkPlugins={[remarkGfm]}>{geminiAnswer.fullResponse}</Markdown>
                          </div>
                        </div>

                        {geminiAnswer.brandRank && (
                          <div>
                            <h3 className="font-medium text-sm text-muted-foreground mb-2">Brand Rank</h3>
                            <Badge data-testid="badge-gemini-rank">#{geminiAnswer.brandRank}</Badge>
                          </div>
                        )}

                        {geminiAnswer.competitors && geminiAnswer.competitors.length > 0 && (
                          <div>
                            <h3 className="font-medium text-sm text-muted-foreground mb-2">Competitors Mentioned</h3>
                            <div className="flex flex-wrap gap-2">
                              {geminiAnswer.competitors.map((comp, idx) => (
                                <Badge key={idx} variant="outline" data-testid={`badge-gemini-competitor-${idx}`}>
                                  {comp.name} (#{comp.rank})
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground" data-testid="text-gemini-loading">
                        <Loader2 className="size-6 animate-spin mx-auto mb-2" />
                        <p>Loading Gemini response...</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground" data-testid="text-select-question">
                <p>Select a question to view responses</p>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
