import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import DashboardPage from "@/pages/dashboard";
import AnalysisHubPage from "@/pages/analysis-hub";
import AnalysisPage from "@/pages/analysis";
import DetailedAnalysisPage from "@/pages/detailed-analysis";
import OverallAnalysisPage from "@/pages/overall-analysis";
import OptimizationPage from "@/pages/optimization";
import OptimizeWebsiteCodePage from "@/pages/optimize-website-code";
import OptimizeSocialPresencePage from "@/pages/optimize-social-presence";
import RecommendationsPage from "@/pages/recommendations";
import UnderDevelopmentPage from "@/pages/under-development";
import LandingPage from "@/pages/landing";
import AuthPage from "@/pages/auth";
import OnboardingPage from "@/pages/onboarding";
import ResultsPage from "@/pages/results";
import { AppShell } from "@/components/layout/app-shell";
import { useAuthStore } from "./lib/auth-store";

function ProtectedRoute({ component: Component }: { component: () => JSX.Element }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());
  
  if (!isAuthenticated) {
    return <Redirect to="/landing" />;
  }

  return (
    <AppShell>
      <Component />
    </AppShell>
  );
}

function Router() {
  const [location] = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  // Public routes that don't use the main app shell
  const publicRoutes = ["/landing", "/auth", "/onboarding"];
  const isPublicRoute = publicRoutes.includes(location);

  if (isPublicRoute) {
    return (
      <Switch>
        <Route path="/landing" component={LandingPage} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/onboarding" component={OnboardingPage} />
      </Switch>
    );
  }

  // Redirect to landing if not authenticated
  if (!isAuthenticated && location === "/") {
    return <Redirect to="/landing" />;
  }

  return (
    <Switch>
      <Route path="/">
        {() => <ProtectedRoute component={DashboardPage} />}
      </Route>
      <Route path="/analysis">
        {() => <ProtectedRoute component={AnalysisHubPage} />}
      </Route>
      <Route path="/results/:scanId">
        {() => <ProtectedRoute component={ResultsPage} />}
      </Route>
      <Route path="/analysis/:scanId">
        {() => <ProtectedRoute component={AnalysisPage} />}
      </Route>
      <Route path="/detailed-analysis/:scanId">
        {() => <ProtectedRoute component={DetailedAnalysisPage} />}
      </Route>
      <Route path="/overall-analysis/:scanId">
        {() => <ProtectedRoute component={OverallAnalysisPage} />}
      </Route>
      <Route path="/recommendations">
        {() => <ProtectedRoute component={RecommendationsPage} />}
      </Route>
      <Route path="/optimization">
        {() => <ProtectedRoute component={OptimizationPage} />}
      </Route>
      <Route path="/optimization/website-code">
        {() => <ProtectedRoute component={OptimizeWebsiteCodePage} />}
      </Route>
      <Route path="/optimization/social-presence">
        {() => <ProtectedRoute component={OptimizeSocialPresencePage} />}
      </Route>
      <Route path="/under-development">
        {() => <ProtectedRoute component={UnderDevelopmentPage} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
