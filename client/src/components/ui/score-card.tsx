import { cn } from "@/lib/utils";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";

interface ScoreCardProps {
  title: string;
  score: number;
  trend?: number;
  subtitle?: string;
  className?: string;
  variant?: "default" | "primary";
}

export function ScoreCard({ title, score, trend, subtitle, className, variant = "default" }: ScoreCardProps) {
  const isPositive = trend && trend > 0;
  const isNegative = trend && trend < 0;

  return (
    <div className={cn(
      "relative overflow-hidden rounded-xl p-6 border transition-all duration-300 hover:shadow-lg group",
      variant === "primary" 
        ? "bg-primary/10 border-primary/20 shadow-[0_0_20px_-10px_rgba(59,130,246,0.3)]" 
        : "bg-card/50 backdrop-blur-sm border-white/5 hover:border-white/10",
      className
    )}>
      {variant === "primary" && (
        <div className="absolute -right-12 -top-12 size-40 bg-primary/20 blur-3xl rounded-full pointer-events-none group-hover:bg-primary/30 transition-all" />
      )}
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider font-mono">{title}</h3>
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border",
              isPositive ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" : 
              isNegative ? "text-rose-400 border-rose-500/20 bg-rose-500/10" : 
              "text-zinc-400 border-zinc-500/20 bg-zinc-500/10"
            )}>
              {isPositive ? <ArrowUp className="size-3" /> : isNegative ? <ArrowDown className="size-3" /> : <Minus className="size-3" />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        
        <div className="flex items-baseline gap-2">
          <span className={cn(
            "text-4xl font-bold font-display tracking-tight",
            variant === "primary" ? "text-primary neon-text" : "text-foreground"
          )}>
            {score}%
          </span>
        </div>
        
        {subtitle && (
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
