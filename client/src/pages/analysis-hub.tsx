import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileQuestion, BarChart3, Lock, Building2, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useAuthStore } from "@/lib/auth-store";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Scan {
  scanId: string;
  websiteId: string;
  companyName: string;
  status: string;
  progress?: number;
  startedAt: string;
  completedAt?: string;
}

export default function AnalysisHubPage() {
  const [, setLocation] = useLocation();
  const user = useAuthStore((state) => state.user);
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [overallDialogOpen, setOverallDialogOpen] = useState(false);
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<string>("");
  const [loadingScan, setLoadingScan] = useState(false);

  const { data: scansData, isLoading: loadingScans } = useQuery({
    queryKey: ["user-scans", user?.userId],
    queryFn: async () => {
      if (!user) return { scans: [] };
      const res = await fetch(`/api/users/${user.userId}/scans`);
      if (!res.ok) throw new Error("Failed to fetch scans");
      const data = await res.json();
      // Sort by most recent first (using completedAt or startedAt)
      const sortedScans = (data.scans || []).sort((a: Scan, b: Scan) => {
        const dateA = new Date(a.completedAt || a.startedAt).getTime();
        const dateB = new Date(b.completedAt || b.startedAt).getTime();
        return dateB - dateA; // Most recent first
      });
      return { scans: sortedScans };
    },
    enabled: !!user && (dialogOpen || overallDialogOpen),
  });

  const handleQuestionWiseClick = () => {
    setDialogOpen(true);
  };

  const handleOverallAnalysisClick = () => {
    setOverallDialogOpen(true);
  };

  const handleSelectBrand = async () => {
    if (!selectedWebsiteId || !user) return;

    setLoadingScan(true);
    try {
      const scanId = selectedWebsiteId;
      
      const scanRes = await fetch(`/api/scans/${scanId}?userId=${user.userId}`);
      if (!scanRes.ok) {
        toast({
          title: "Error",
          description: "Failed to fetch scan details.",
          variant: "destructive",
        });
        setLoadingScan(false);
        return;
      }
      
      const scanData = await scanRes.json();
      
      if (scanData.status !== "completed") {
        toast({
          title: "Scan not completed",
          description: "This scan is still processing. Please wait for it to complete.",
          variant: "destructive",
        });
        setLoadingScan(false);
        return;
      }
      
      const lambdaRes = await fetch(`/api/scans/${scanId}/lambda-status?userId=${user.userId}`);
      
      if (!lambdaRes.ok) {
        toast({
          title: "Warning",
          description: "Unable to check analysis status. Proceeding anyway.",
        });
        setDialogOpen(false);
        setSelectedWebsiteId("");
        setLocation(`/detailed-analysis/${scanId}`);
        return;
      }
      
      const lambdaData = await lambdaRes.json();
      
      if (lambdaData.statuses) {
        const completedCount = Object.values(lambdaData.statuses).filter(
          (status) => status === "completed"
        ).length;
        
        if (completedCount === 5) {
          setDialogOpen(false);
          setSelectedWebsiteId("");
          setLocation(`/detailed-analysis/${scanId}`);
        } else {
          setDialogOpen(false);
          setSelectedWebsiteId("");
          setLocation(`/analysis/${scanId}`);
        }
      } else {
        setDialogOpen(false);
        setSelectedWebsiteId("");
        setLocation(`/detailed-analysis/${scanId}`);
      }
    } catch (error) {
      console.error("Error loading scan:", error);
      toast({
        title: "Error",
        description: "Failed to load scan. Please try again.",
        variant: "destructive",
      });
      setLoadingScan(false);
    }
  };

  const handleSelectBrandOverall = async () => {
    if (!selectedWebsiteId || !user) return;

    setLoadingScan(true);
    try {
      const scanId = selectedWebsiteId;
      
      // Navigate to overall analysis page
      setOverallDialogOpen(false);
      setSelectedWebsiteId("");
      setLocation(`/overall-analysis/${scanId}`);
      setLoadingScan(false);
    } catch (error) {
      console.error("Error loading overall analysis:", error);
      toast({
        title: "Error",
        description: "Failed to load overall analysis. Please try again.",
        variant: "destructive",
      });
      setLoadingScan(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold mb-2">Analysis</h1>
        <p className="text-muted-foreground">
          Choose your analysis type to dive deep into your AI visibility data
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        {/* Question-wise Analysis */}
        <Card className="rounded-xl border border-white/5 bg-card/50 backdrop-blur-sm p-6 hover:border-primary/40 transition-all duration-300 group">
          <div className="flex flex-col h-full">
            <div className="size-12 rounded-lg bg-primary/20 flex items-center justify-center text-primary mb-4 group-hover:bg-primary/30 transition-colors">
              <FileQuestion className="size-6" />
            </div>
            <h3 className="font-display font-semibold text-xl mb-2">
              Question-wise Analysis
            </h3>
            <p className="text-muted-foreground text-sm mb-6 flex-1">
              Analyze individual questions with detailed insights on brand mentions, rankings, 
              competitor analysis, and sentiment across ChatGPT and Gemini.
            </p>
            <Button 
              onClick={handleQuestionWiseClick}
              className="gap-2 shadow-[0_0_20px_-5px_rgba(59,130,246,0.5)]" 
              data-testid="button-question-wise"
            >
              View Analysis
            </Button>
          </div>
        </Card>

        {/* Overall Analysis */}
        <Card className="rounded-xl border border-white/5 bg-card/50 backdrop-blur-sm p-6 hover:border-purple-500/40 transition-all duration-300 group">
          <div className="flex flex-col h-full">
            <div className="size-12 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 mb-4 group-hover:bg-purple-500/30 transition-colors">
              <BarChart3 className="size-6" />
            </div>
            <h3 className="font-display font-semibold text-xl mb-2">
              Overall Analysis
            </h3>
            <p className="text-muted-foreground text-sm mb-6 flex-1">
              Get a comprehensive overview of your brand's AI visibility with aggregated metrics, 
              trends, and strategic recommendations.
            </p>
            <Button 
              onClick={handleOverallAnalysisClick}
              className="gap-2 shadow-[0_0_20px_-5px_rgba(168,85,247,0.5)]" 
              data-testid="button-overall-analysis"
            >
              View Analysis
            </Button>
          </div>
        </Card>
      </div>

      {/* Brand Selection Dialog - Question-wise Analysis */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select a Brand</DialogTitle>
            <DialogDescription>
              Choose a brand to view its question-wise analysis
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {loadingScans ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <Select
                    value={selectedWebsiteId}
                    onValueChange={setSelectedWebsiteId}
                  >
                    <SelectTrigger className="w-full" data-testid="select-brand-dialog">
                      <SelectValue placeholder="Select a brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {scansData?.scans?.map((scan: Scan) => (
                        <SelectItem 
                          key={scan.scanId} 
                          value={scan.scanId}
                          data-testid={`option-brand-${scan.scanId}`}
                        >
                          <div className="flex flex-col">
                            <span className="font-medium">{scan.companyName}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(scan.completedAt || scan.startedAt).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3 justify-end">
                  <Button 
                    variant="outline" 
                    onClick={() => setDialogOpen(false)}
                    data-testid="button-cancel-brand"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSelectBrand}
                    disabled={!selectedWebsiteId || loadingScan}
                    className="gap-2"
                    data-testid="button-confirm-brand"
                  >
                    {loadingScan ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      "Continue"
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Brand Selection Dialog - Overall Analysis */}
      <Dialog open={overallDialogOpen} onOpenChange={setOverallDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select a Brand</DialogTitle>
            <DialogDescription>
              Choose a brand to view its overall AI visibility analysis
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {loadingScans ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <Select
                    value={selectedWebsiteId}
                    onValueChange={setSelectedWebsiteId}
                  >
                    <SelectTrigger className="w-full" data-testid="select-brand-overall-dialog">
                      <SelectValue placeholder="Select a brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {scansData?.scans?.map((scan: Scan) => (
                        <SelectItem 
                          key={scan.scanId} 
                          value={scan.scanId}
                          data-testid={`option-brand-overall-${scan.scanId}`}
                        >
                          <div className="flex flex-col">
                            <span className="font-medium">{scan.companyName}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(scan.completedAt || scan.startedAt).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3 justify-end">
                  <Button 
                    variant="outline" 
                    onClick={() => setOverallDialogOpen(false)}
                    data-testid="button-cancel-brand-overall"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSelectBrandOverall}
                    disabled={!selectedWebsiteId || loadingScan}
                    className="gap-2"
                    data-testid="button-confirm-brand-overall"
                  >
                    {loadingScan ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      "Continue"
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
