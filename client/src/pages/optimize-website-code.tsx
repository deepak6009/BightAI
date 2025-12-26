import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Code, Search, TrendingUp, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

export default function OptimizeWebsiteCodePage() {
  const [_, setLocation] = useLocation();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Code className="size-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">Optimize Website Code</h1>
            <p className="text-muted-foreground">Make your website AI-scrapable and beat your competitors</p>
          </div>
        </div>
      </div>

      {/* Main Concept Card */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            Our Strategy
          </CardTitle>
          <CardDescription className="text-base">
            Transform your website into an AI-friendly powerhouse
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="prose prose-invert max-w-none">
            <p className="text-lg leading-relaxed">
              We want to <strong className="text-foreground">compare your website with your competitors' websites</strong> and 
              identify what additional information AI models are scraping from their sites that yours might be missing.
            </p>
            <p className="text-lg leading-relaxed">
              By analyzing the structured data, metadata, and content patterns that AI platforms favor, we'll 
              <strong className="text-foreground"> optimize your website code</strong> to be easily scraped and understood by AI systems 
              like ChatGPT and Gemini.
            </p>
            <p className="text-lg leading-relaxed">
              The result? Your website will not only match your competitors but <strong className="text-foreground">get ahead of them</strong> in 
              AI recommendations, becoming the go-to brand when users ask AI platforms for suggestions.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* How It Works */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="size-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-2">
              <Search className="size-5 text-blue-500" />
            </div>
            <CardTitle className="text-lg">1. Deep Competitor Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              We crawl and analyze your top competitors' websites to identify what structured data, schema markup, 
              and content patterns AI models are extracting from their sites.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="size-10 rounded-lg bg-purple-500/10 flex items-center justify-center mb-2">
              <Code className="size-5 text-purple-500" />
            </div>
            <CardTitle className="text-lg">2. AI-Optimized Code</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              We implement advanced schema markup, structured data (JSON-LD), meta tags, and semantic HTML 
              that AI models prioritize when building their knowledge base about your brand.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="size-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-2">
              <TrendingUp className="size-5 text-emerald-500" />
            </div>
            <CardTitle className="text-lg">3. Beat the Competition</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Your optimized website becomes the authoritative source for AI models, ensuring you appear first 
              in recommendations and get mentioned more frequently than competitors.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Key Optimizations */}
      <Card>
        <CardHeader>
          <CardTitle>What We Optimize</CardTitle>
          <CardDescription>Technical enhancements to boost AI visibility</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Schema Markup (JSON-LD)</h4>
                <p className="text-xs text-muted-foreground">
                  Organization, Product, FAQ, Review schemas that AI models parse directly
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Semantic HTML Structure</h4>
                <p className="text-xs text-muted-foreground">
                  Proper heading hierarchy, article tags, and content organization
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Meta Tags & Open Graph</h4>
                <p className="text-xs text-muted-foreground">
                  Rich descriptions, keywords, and social metadata AI crawlers prioritize
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Content Quality Signals</h4>
                <p className="text-xs text-muted-foreground">
                  Author credentials, E-A-T factors, and authoritative content markers
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Crawlability Enhancements</h4>
                <p className="text-xs text-muted-foreground">
                  robots.txt optimization, sitemap structure, and internal linking
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Brand Fact Embedding</h4>
                <p className="text-xs text-muted-foreground">
                  Key differentiators, awards, and unique selling points in AI-readable format
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-primary/20">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold mb-2">Ready to dominate AI search results?</h3>
              <p className="text-sm text-muted-foreground">
                Let's analyze your competitors and optimize your website for maximum AI visibility.
              </p>
            </div>
            <Button size="lg" className="gap-2 shrink-0" data-testid="button-start-optimization" onClick={() => setLocation("/under-development")}>
              Start Optimization <ArrowRight className="size-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
