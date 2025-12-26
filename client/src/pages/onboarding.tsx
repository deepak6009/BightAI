import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Layers, Globe, Building2, ArrowRight, CheckCircle2, Edit2, Save, X, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { api, type ExtractedData, type QuestionCategory } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useToast } from "@/hooks/use-toast";
import { EngagingLoadingScreen } from "@/components/EngagingLoadingScreen";
import ReactMarkdown from "react-markdown";

export default function OnboardingPage() {
  const [_, setLocation] = useLocation();
  const user = useAuthStore((state) => state.user);
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [companyName, setCompanyName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [websiteId, setWebsiteId] = useState("");
  const [scanId, setScanId] = useState("");
  const [logs, setLogs] = useState<Array<{ stage: string; message: string; timestamp: string; error?: boolean }>>([]);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<ExtractedData | null>(null);
  const [categorizedQuestions, setCategorizedQuestions] = useState<QuestionCategory[]>([]);
  const [editedQuestions, setEditedQuestions] = useState<QuestionCategory[]>([]);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);

  useEffect(() => {
    if (!user) {
      setLocation("/auth");
    }
  }, [user]);

  const handleExtract = async () => {
    if (!companyName || !websiteUrl) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setIsExtracting(true);
    try {
      const data = await api.websites.extract(companyName, websiteUrl);
      setExtractedData(data);
      setEditedData(data);
      setStep(2);
    } catch (error: any) {
      toast({
        title: "Extraction failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditedData(extractedData);
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    setExtractedData(editedData);
    setIsEditing(false);
    toast({
      title: "Changes saved",
      description: "Your edits have been saved successfully.",
    });
  };

  const handleContinueWithExtracted = async () => {
    if (!user || !extractedData) return;

    setIsGeneratingQuestions(true);
    setStep(3);

    try {
      // Generate questions
      const analysis = await api.websites.analyze(user.userId, companyName, websiteUrl, extractedData);
      setWebsiteId(analysis.websiteId);
      
      if (analysis.categorizedQueries) {
        setCategorizedQuestions(analysis.categorizedQueries);
        setEditedQuestions(analysis.categorizedQueries);
      }
      
      setIsGeneratingQuestions(false);
    } catch (error: any) {
      toast({
        title: "Question generation failed",
        description: error.message,
        variant: "destructive",
      });
      setIsGeneratingQuestions(false);
    }
  };

  const handleContinueWithQuestions = async () => {
    if (!websiteId) return;

    setIsScanning(true);
    setStep(4);
    setScanProgress(0);

    try {
      // Start AI model testing
      const scan = await api.scans.start(websiteId);
      setScanId(scan.scanId);

      // Poll for completion
      pollScanProgress(scan.scanId);
    } catch (error: any) {
      toast({
        title: "Scan failed",
        description: error.message,
        variant: "destructive",
      });
      setIsScanning(false);
    }
  };

  const handleUpdateQuestion = (categoryId: number, questionIndex: number, newValue: string) => {
    setEditedQuestions(prev => prev.map(cat => 
      cat.id === categoryId 
        ? { ...cat, questions: cat.questions.map((q, i) => i === questionIndex ? newValue : q) }
        : cat
    ));
  };

  const pollScanProgress = async (scanId: string) => {
    const interval = setInterval(async () => {
      try {
        const [scan, logsData] = await Promise.all([
          api.scans.get(scanId),
          api.scans.getLogs(scanId)
        ]);
        
        setScanProgress(scan.progress);
        setLogs(logsData.logs || []);

        if (scan.status === "completed") {
          clearInterval(interval);
          setScanProgress(100);
          setTimeout(() => {
            setLocation(`/results/${scanId}`);
          }, 1000);
        } else if (scan.status === "failed") {
          clearInterval(interval);
          toast({
            title: "Scan failed",
            description: "Something went wrong during the analysis",
            variant: "destructive",
          });
        }
      } catch (error) {
        clearInterval(interval);
        console.error("Poll error:", error);
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-4 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full" />
      </div>

      <Link href="/">
        <div className="mb-8 flex items-center text-primary animate-in fade-in slide-in-from-top-4 duration-700 cursor-pointer hover:opacity-80 transition-opacity">
          <img src="/bight-logo-full.png" alt="BIGHT - We bring brands into light" className="object-contain" style={{ width: '200px', height: '80px' }} />
        </div>
      </Link>

      {step === 1 ? (
        <Card className="w-full max-w-lg bg-card/50 backdrop-blur-xl border-white/10 shadow-2xl animate-in zoom-in-95 duration-500">
          <CardHeader>
            <CardTitle className="text-2xl font-display">Enter Brand Details</CardTitle>
            <CardDescription>
              We need a few details to configure your AI visibility tracking and competitor analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="company">Company Name</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input 
                  id="company" 
                  placeholder="Acme Corp" 
                  className="pl-9 bg-black/20 border-white/10" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="website">Website URL</Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input 
                  id="website" 
                  placeholder="https://example.com" 
                  className="pl-9 bg-black/20 border-white/10"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                We'll crawl this site to detect your industry and products automatically.
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full gap-2 text-base py-6" 
              onClick={handleExtract}
              disabled={isExtracting}
            >
              {isExtracting ? "Extracting..." : "Next: Review Details"} <ArrowRight className="size-4" />
            </Button>
          </CardFooter>
        </Card>
      ) : step === 2 ? (
        <Card className="w-full max-w-2xl bg-card/50 backdrop-blur-xl border-white/10 shadow-2xl animate-in zoom-in-95 duration-500">
          <CardHeader>
            <CardTitle className="text-2xl font-display">Verify Website Details</CardTitle>
            <CardDescription>
              Review the extracted information about your brand. {isEditing ? "Edit the details as needed." : "Click Edit to make changes."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {(isEditing ? editedData : extractedData) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 p-4 rounded-lg bg-white/5 border border-white/10">
                  <Label className="text-xs uppercase text-muted-foreground">Brand Name</Label>
                  <div className="text-lg font-semibold">{extractedData?.brandName || companyName}</div>
                </div>
                
                <div className="space-y-2 p-4 rounded-lg bg-white/5 border border-white/10">
                  <Label className="text-xs uppercase text-muted-foreground">Category</Label>
                  {isEditing ? (
                    <Input 
                      value={editedData?.category || ""}
                      onChange={(e) => setEditedData(prev => prev ? {...prev, category: e.target.value} : null)}
                      className="bg-black/20 border-white/10"
                      data-testid="input-category"
                    />
                  ) : (
                    <div className="text-lg font-semibold text-primary">{extractedData?.category}</div>
                  )}
                </div>
                
                <div className="md:col-span-2 space-y-2 p-4 rounded-lg bg-white/5 border border-white/10">
                  <Label className="text-xs uppercase text-muted-foreground">Brand Summary</Label>
                  {isEditing ? (
                    <Textarea 
                      value={editedData?.summary || ""}
                      onChange={(e) => setEditedData(prev => prev ? {...prev, summary: e.target.value} : null)}
                      className="bg-black/20 border-white/10 min-h-24"
                      data-testid="input-summary"
                    />
                  ) : (
                    <div className="text-sm leading-relaxed prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown disallowedElements={['script', 'iframe']} unwrapDisallowed>
                        {extractedData?.summary || ""}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                {extractedData?.productsOrModels && extractedData.productsOrModels.length > 0 && (
                  <div className="md:col-span-2 space-y-2 p-4 rounded-lg bg-white/5 border border-white/10">
                    <Label className="text-xs uppercase text-muted-foreground">Products & Models</Label>
                    {isEditing ? (
                      <Textarea 
                        value={editedData?.productsOrModels?.join(", ") || ""}
                        onChange={(e) => setEditedData(prev => prev ? {...prev, productsOrModels: e.target.value.split(",").map(s => s.trim())} : null)}
                        className="bg-black/20 border-white/10 min-h-20"
                        data-testid="input-products"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {extractedData.productsOrModels.map((product, idx) => (
                          <span key={idx} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">
                            {product}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                
                <div className="space-y-2 p-4 rounded-lg bg-white/5 border border-white/10">
                  <Label className="text-xs uppercase text-muted-foreground">Pricing & Specifications</Label>
                  {isEditing ? (
                    <Textarea 
                      value={editedData?.pricing || ""}
                      onChange={(e) => setEditedData(prev => prev ? {...prev, pricing: e.target.value} : null)}
                      className="bg-black/20 border-white/10 min-h-20"
                      data-testid="input-pricing"
                    />
                  ) : (
                    <div className="text-sm prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown disallowedElements={['script', 'iframe']} unwrapDisallowed>
                        {extractedData?.pricing || ""}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2 p-4 rounded-lg bg-white/5 border border-white/10">
                  <Label className="text-xs uppercase text-muted-foreground">Additional Info</Label>
                  {isEditing ? (
                    <Textarea 
                      value={editedData?.specifications || ""}
                      onChange={(e) => setEditedData(prev => prev ? {...prev, specifications: e.target.value} : null)}
                      className="bg-black/20 border-white/10 min-h-20"
                      data-testid="input-specifications"
                    />
                  ) : (
                    <div className="text-sm prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown disallowedElements={['script', 'iframe']} unwrapDisallowed>
                        {extractedData?.specifications || ""}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex gap-3">
            {isEditing ? (
              <>
                <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={handleCancelEdit}
                  data-testid="button-cancel-edit"
                >
                  <X className="size-4 mr-2" />
                  Cancel
                </Button>
                <Button 
                  className="flex-1 gap-2"
                  onClick={handleSaveEdit}
                  data-testid="button-save-edit"
                >
                  <Save className="size-4" />
                  Save Changes
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep(1)}
                  data-testid="button-back"
                >
                  Back
                </Button>
                <Button 
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={handleEdit}
                  data-testid="button-edit"
                >
                  <Edit2 className="size-4" />
                  Edit
                </Button>
                <Button 
                  className="flex-1 gap-2"
                  onClick={handleContinueWithExtracted}
                  disabled={isScanning}
                  data-testid="button-continue"
                >
                  Continue <CheckCircle2 className="size-4" />
                </Button>
              </>
            )}
          </CardFooter>
        </Card>
      ) : step === 3 ? (
        <Card className="w-full max-w-4xl bg-card/50 backdrop-blur-xl border-white/10 shadow-2xl animate-in zoom-in-95 duration-500">
          <CardHeader>
            <CardTitle className="text-2xl font-display">Review Generated Questions</CardTitle>
            <CardDescription>
              {isGeneratingQuestions ? "Generating 100 questions across 10 categories..." : "Review and edit the 100 questions that will be tested. Click on each category to expand."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {isGeneratingQuestions ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center animate-pulse mb-4">
                  <Globe className="size-8 text-primary" />
                </div>
                <p className="text-muted-foreground">Generating questions using AI...</p>
              </div>
            ) : editedQuestions.length > 0 ? (
              <Accordion type="multiple" className="w-full">
                {editedQuestions.map((category) => (
                  <AccordionItem key={category.id} value={`category-${category.id}`}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center justify-between w-full pr-4">
                        <span className="font-semibold">{category.name}</span>
                        <span className="text-sm text-muted-foreground">{category.questions.length} questions</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3 pt-2">
                        {category.questions.map((question, index) => (
                          <div key={index} className="space-y-1">
                            <Label className="text-xs text-muted-foreground">Question {index + 1}</Label>
                            <Textarea
                              value={question}
                              onChange={(e) => handleUpdateQuestion(category.id, index, e.target.value)}
                              className="bg-black/20 border-white/10 min-h-[60px] text-sm"
                              data-testid={`question-${category.id}-${index}`}
                            />
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : null}
          </CardContent>
          <CardFooter className="flex gap-3">
            <Button 
              variant="outline"
              className="flex-1"
              onClick={() => setStep(2)}
              disabled={isGeneratingQuestions}
              data-testid="button-back-to-verify"
            >
              Back
            </Button>
            <Button 
              className="flex-1 gap-2"
              onClick={handleContinueWithQuestions}
              disabled={isGeneratingQuestions}
              data-testid="button-start-scan"
            >
              Start Scan <ArrowRight className="size-4" />
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <EngagingLoadingScreen logs={logs} />
      )}
    </div>
  );
}
