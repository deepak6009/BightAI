import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { ChemistryGameLoading } from "@/components/ChemistryGameLoading";
import { useAuthStore } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

interface LambdaStatuses {
  lambda0?: string;
  lambda1?: string;
  lambda2?: string;
  lambda3?: string;
  lambda4?: string;
}

export default function AnalysisPage() {
  const [, params] = useRoute("/analysis/:scanId");
  const scanId = params?.scanId;
  const user = useAuthStore((state) => state.user);
  const [, setLocation] = useLocation();
  
  const [lambdaStatuses, setLambdaStatuses] = useState<LambdaStatuses>({});
  const [allCompleted, setAllCompleted] = useState(false);

  useEffect(() => {
    if (!scanId || !user) return;

    let redirectTimeout: NodeJS.Timeout | null = null;
    let interval: NodeJS.Timeout | null = null;

    const checkLambdaStatus = async () => {
      try {
        const response = await fetch(`/api/scans/${scanId}/lambda-status?userId=${user.userId}`);

        const data = await response.json();
        
        if (data.statuses) {
          setLambdaStatuses(data.statuses);
          
          // Check if all lambdas are completed
          const completedCount = Object.values(data.statuses).filter(
            (status) => status === "completed"
          ).length;
          
          if (completedCount === 5 && !allCompleted) {
            setAllCompleted(true);
            
            // Stop polling
            if (interval) {
              clearInterval(interval);
            }
            
            // Redirect to detailed analysis page after 2 seconds
            redirectTimeout = setTimeout(() => {
              setLocation(`/detailed-analysis/${scanId}`);
            }, 2000);
          }
        }
      } catch (error) {
        console.error("Error checking lambda status:", error);
      }
    };

    // Check status immediately
    checkLambdaStatus();

    // Poll every 3 seconds
    interval = setInterval(checkLambdaStatus, 3000);

    return () => {
      if (interval) {
        clearInterval(interval);
      }
      if (redirectTimeout) {
        clearTimeout(redirectTimeout);
      }
    };
  }, [scanId, user, setLocation]);

  if (!scanId) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Invalid scan ID</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-4xl mb-6">
        <Link href={`/results/${scanId}`}>
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="size-4" />
            Back to AI Answers
          </Button>
        </Link>
      </div>

      <div className="text-center mb-6">
        <h1 className="text-2xl font-display font-bold mb-2">
          Analyzing Questions
        </h1>
        <p className="text-muted-foreground">
          Processing Lambda functions for detailed analysis...
        </p>
      </div>

      <ChemistryGameLoading lambdaStatuses={lambdaStatuses} />

      {allCompleted && (
        <div className="mt-6 text-center">
          <p className="text-lg font-medium text-primary animate-pulse">
            ✨ Analysis Complete! Redirecting...
          </p>
        </div>
      )}
    </div>
  );
}
