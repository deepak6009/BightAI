import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChefHat, ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "wouter";

export default function UnderDevelopmentPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full bg-card/50 backdrop-blur-sm border-primary/20">
        <CardContent className="p-12 text-center space-y-6">
          {/* Animated Chef Icon */}
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" />
            <div className="relative animate-bounce">
              <ChefHat className="size-24 text-primary mx-auto" strokeWidth={1.5} />
            </div>
          </div>

          {/* Sparkles Animation */}
          <div className="flex justify-center gap-4">
            <Sparkles className="size-6 text-yellow-400 animate-pulse" style={{ animationDelay: '0ms' }} />
            <Sparkles className="size-8 text-yellow-300 animate-pulse" style={{ animationDelay: '200ms' }} />
            <Sparkles className="size-6 text-yellow-400 animate-pulse" style={{ animationDelay: '400ms' }} />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-primary via-purple-400 to-primary bg-clip-text text-transparent animate-gradient">
              We're Cooking Something Great!
            </h1>
            <p className="text-xl text-muted-foreground">
              This feature is currently under development
            </p>
          </div>

          {/* Description */}
          <div className="bg-primary/5 border border-primary/10 rounded-lg p-6 space-y-3">
            <p className="text-sm text-foreground/90">
              Our team is working hard to bring you this amazing feature. We're crafting it with care to ensure it delivers maximum value for your AI visibility optimization.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-primary">
              <div className="size-2 rounded-full bg-primary animate-pulse" />
              <span>Coming Soon</span>
              <div className="size-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: '500ms' }} />
            </div>
          </div>

          {/* Back Button */}
          <Link href="/">
            <Button size="lg" className="gap-2 mt-6">
              <ArrowLeft className="size-4" />
              Back to Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>

      <style>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </div>
  );
}
