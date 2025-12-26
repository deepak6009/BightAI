import { Card } from "@/components/ui/card";
import { Loader2, ChefHat } from "lucide-react";

export default function OptimizationPage() {
  return (
    <div className="flex items-center justify-center min-h-[600px]">
      <Card className="p-12 max-w-md text-center">
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <ChefHat className="size-20 text-primary animate-bounce" />
            <Loader2 className="size-12 text-primary/60 animate-spin absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-3" data-testid="text-cooking-title">
          We're Cooking Something Amazing! 👨‍🍳
        </h2>
        <p className="text-muted-foreground mb-4">
          Our advanced optimization engine is in the kitchen! This feature will help you strategically improve your brand's AI visibility through data-driven insights.
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span className="font-medium">Hold tight... Coming soon!</span>
        </div>
      </Card>
    </div>
  );
}
