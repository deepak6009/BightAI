import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Sparkles, Zap, TrendingUp, Lightbulb } from "lucide-react";
import { aeoFacts, type AEOFact } from "@/data/aeo-facts";
import { motion, AnimatePresence } from "framer-motion";

interface EngagingLoadingScreenProps {
  logs: Array<{ message: string; error?: boolean }>;
}

const categoryIcons = {
  "Budget-Friendly / Price-Based": "💰",
  "Comparison Queries": "⚖️",
  "Best / Top List": "🏆",
  "Feature / Specification-Based": "⚙️",
  "Alternative / Replacement": "🔄",
  "Use-Case / Audience-Specific": "🎯",
  "Problem-Solving / Pain-Point": "🔧",
  "Opinion / Recommendation": "💭",
  "High Purchase Intent": "🛒",
  "Local / Region-Based": "📍",
};

const modelColors = {
  ChatGPT: "from-emerald-500 to-teal-500",
  Gemini: "from-purple-500 to-pink-500",
};

export function EngagingLoadingScreen({ logs }: EngagingLoadingScreenProps) {
  const [currentFact, setCurrentFact] = useState<AEOFact>(aeoFacts[0]);
  const [factIndex, setFactIndex] = useState(0);
  const [completedCategories, setCompletedCategories] = useState<string[]>([]);
  const [currentModel, setCurrentModel] = useState<"ChatGPT" | "Gemini">("ChatGPT");

  // Rotate facts every 8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setFactIndex((prev) => (prev + 1) % aeoFacts.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setCurrentFact(aeoFacts[factIndex]);
  }, [factIndex]);

  // Alternate between models every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentModel((prev) => (prev === "ChatGPT" ? "Gemini" : "ChatGPT"));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Parse logs to extract completed categories
  useEffect(() => {
    const completed = logs
      .filter((log) => log.message.includes("complete") && log.message.includes("✅"))
      .map((log) => {
        // Extract category name from format: "✅ Category Name: 10 questions complete (XX%)"
        const match = log.message.match(/✅\s+(.+?):\s+\d+\s+questions\s+complete/i);
        if (match) {
          const categoryName = match[1].trim();
          // Map backend category names to frontend display names
          const categoryMap: { [key: string]: string } = {
            "Budget-Friendly / Price-Based": "Budget-Friendly / Price-Based",
            "Comparison Queries": "Comparison Queries",
            "Best / Top List": "Best / Top List",
            "Feature / Specification-Based": "Feature / Specification-Based",
            "Alternative / Replacement": "Alternative / Replacement",
            "Use-Case / Audience-Specific": "Use-Case / Audience-Specific",
            "Problem-Solving / Pain-Point": "Problem-Solving / Pain-Point",
            "Opinion / Recommendation": "Opinion / Recommendation",
            "High Purchase Intent": "High Purchase Intent",
            "Local / Region-Based": "Local / Region-Based",
          };
          return categoryMap[categoryName] || categoryName;
        }
        return null;
      })
      .filter(Boolean) as string[];
    setCompletedCategories(completed);
  }, [logs]);

  const getFactIcon = (category: AEOFact["category"]) => {
    switch (category) {
      case "stat":
        return <TrendingUp className="size-5 text-blue-400" />;
      case "tip":
        return <Lightbulb className="size-5 text-yellow-400" />;
      case "insight":
        return <Sparkles className="size-5 text-purple-400" />;
      case "trend":
        return <Zap className="size-5 text-emerald-400" />;
    }
  };

  return (
    <div className="w-full max-w-4xl space-y-6">
      {/* Main AI Racing Card */}
      <Card className="bg-card/50 backdrop-blur-xl border-white/10 shadow-2xl overflow-hidden">
        <CardHeader className="text-center pb-4">
          <div className="relative mx-auto mb-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="size-20 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-4xl"
              >
                🤖
              </motion.div>
            </motion.div>
          </div>
          
          <h2 className="text-2xl font-display font-bold mb-2">
            ChatGPT and Gemini Answering Questions
          </h2>
          <p className="text-muted-foreground text-sm">
            Sit back and learn while AI models respond to 100 questions
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* AI Model Racing Visualization */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="text-2xl">🟢</div>
                <span className="font-semibold">ChatGPT</span>
              </div>
              <motion.div
                animate={{ opacity: currentModel === "ChatGPT" ? 1 : 0.3 }}
                className="text-xs text-muted-foreground"
              >
                {currentModel === "ChatGPT" ? "Analyzing..." : "Standby"}
              </motion.div>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${modelColors.ChatGPT}`}
                animate={{
                  width: currentModel === "ChatGPT" ? ["0%", "100%"] : "50%",
                }}
                transition={{ duration: 5, ease: "linear" }}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <div className="text-2xl">🟣</div>
                <span className="font-semibold">Gemini</span>
              </div>
              <motion.div
                animate={{ opacity: currentModel === "Gemini" ? 1 : 0.3 }}
                className="text-xs text-muted-foreground"
              >
                {currentModel === "Gemini" ? "Analyzing..." : "Standby"}
              </motion.div>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${modelColors.Gemini}`}
                animate={{
                  width: currentModel === "Gemini" ? ["0%", "100%"] : "50%",
                }}
                transition={{ duration: 5, ease: "linear" }}
              />
            </div>
          </div>

          {/* Fun Fact Carousel */}
          <div className="relative min-h-[120px] bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-lg p-6 border border-white/10">
            <AnimatePresence mode="wait">
              <motion.div
                key={factIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2">
                  {getFactIcon(currentFact.category)}
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {currentFact.category === "stat" && "AEO Statistic"}
                    {currentFact.category === "tip" && "Pro Tip"}
                    {currentFact.category === "insight" && "Key Insight"}
                    {currentFact.category === "trend" && "Industry Trend"}
                  </span>
                </div>
                <p className="text-lg font-medium leading-relaxed">
                  {currentFact.icon} {currentFact.text}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Progress dots */}
            <div className="flex gap-1 justify-center mt-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`size-1.5 rounded-full transition-colors ${
                    Math.floor(factIndex / 10) === i
                      ? "bg-primary"
                      : "bg-white/20"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Category Grid */}
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(categoryIcons).map(([category, icon]) => {
              const isComplete = completedCategories.includes(category);
              return (
                <motion.div
                  key={category}
                  initial={{ scale: 1 }}
                  animate={{
                    scale: isComplete ? [1, 1.08, 1.02] : 1,
                    borderColor: isComplete ? ["rgba(16, 185, 129, 0.3)", "rgba(16, 185, 129, 0.6)", "rgba(16, 185, 129, 0.3)"] : "rgba(255, 255, 255, 0.1)",
                  }}
                  transition={{ 
                    duration: isComplete ? 0.6 : 0.3,
                    ease: "easeOut"
                  }}
                  className={`relative p-3 rounded-lg border-2 transition-all duration-500 ${
                    isComplete
                      ? "bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-emerald-500/50 shadow-lg shadow-emerald-500/20"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <motion.span 
                      className="text-xl"
                      animate={{
                        scale: isComplete ? [1, 1.3, 1.1] : 1,
                        rotate: isComplete ? [0, 10, -10, 0] : 0,
                      }}
                      transition={{ duration: 0.5 }}
                    >
                      {icon}
                    </motion.span>
                    <span className={`text-xs font-medium line-clamp-1 transition-colors ${
                      isComplete ? "text-emerald-400" : "text-muted-foreground"
                    }`}>
                      {category.split(" / ")[0]}
                    </span>
                  </div>
                  <AnimatePresence>
                    {isComplete && (
                      <motion.div 
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="absolute top-1 right-1"
                      >
                        <motion.div 
                          animate={{
                            boxShadow: [
                              "0 0 0 0 rgba(16, 185, 129, 0.7)",
                              "0 0 0 8px rgba(16, 185, 129, 0)",
                            ]
                          }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="size-6 rounded-full bg-emerald-500 flex items-center justify-center"
                        >
                          <svg
                            className="size-3.5 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Recent Activity */}
          <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Recent Activity
            </div>
            {logs.length > 0 ? (
              logs.slice(-5).reverse().map((log, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-2 text-sm"
                >
                  <div
                    className={`size-2 rounded-full mt-1.5 flex-shrink-0 ${
                      log.error ? "bg-red-500" : "bg-emerald-500"
                    }`}
                  />
                  <span
                    className={
                      log.error ? "text-red-400" : "text-muted-foreground"
                    }
                  >
                    {log.message}
                  </span>
                </motion.div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground italic">
                Initializing AI analysis...
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
