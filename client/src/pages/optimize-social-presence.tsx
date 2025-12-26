import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Share2, MessageSquare, TrendingUp, CheckCircle2, ArrowRight, Sparkles, Users, Calendar } from "lucide-react";
import { useLocation } from "wouter";

export default function OptimizeSocialPresencePage() {
  const [_, setLocation] = useLocation();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Share2 className="size-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">Optimize Social Presence</h1>
            <p className="text-muted-foreground">Build authentic buzz and get AI platforms talking about your brand</p>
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
            Create genuine social proof that AI models trust and recommend
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="prose prose-invert max-w-none">
            <p className="text-lg leading-relaxed">
              We run <strong className="text-foreground">authentic campaigns</strong> to make your brand a topic of conversation 
              across Reddit, blogs, forums, and review sites—with real people genuinely using and discussing your brand.
            </p>
            <p className="text-lg leading-relaxed">
              Our team will <strong className="text-foreground">assist you in creating and managing social media pages</strong>, 
              helping you post the right content at the right time, and monitoring your accounts to maintain consistent engagement 
              and brand messaging.
            </p>
            <p className="text-lg leading-relaxed">
              The result? <strong className="text-foreground">Within a short time</strong>, your brand will start appearing in 
              ChatGPT, Gemini, and other AI platform recommendations because AI models prioritize brands with strong, 
              authentic social proof and online discussions.
            </p>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-400 mb-1">Why Social Presence Matters</p>
            <p className="text-sm text-muted-foreground">
              The <strong>majority of AI visibility</strong> depends on social presence because AI models rely heavily 
              on user-generated content, reviews, discussions, and social signals when building their knowledge base about brands.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* How It Works */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="size-10 rounded-lg bg-orange-500/10 flex items-center justify-center mb-2">
              <Users className="size-5 text-orange-500" />
            </div>
            <CardTitle className="text-lg">1. Authentic Campaigns</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              We create genuine user experiences through product seeding, influencer partnerships, 
              and community building—getting real people to try and talk about your brand organically.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="size-10 rounded-lg bg-purple-500/10 flex items-center justify-center mb-2">
              <MessageSquare className="size-5 text-purple-500" />
            </div>
            <CardTitle className="text-lg">2. Multi-Platform Presence</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              We help establish and manage your presence across Reddit, blogs, review sites, forums, 
              and social media—ensuring your brand is mentioned in the places AI models crawl most.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="size-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-2">
              <TrendingUp className="size-5 text-emerald-500" />
            </div>
            <CardTitle className="text-lg">3. AI Recognition</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              As genuine discussions and reviews accumulate, AI platforms begin recognizing your brand 
              as authoritative and trustworthy, leading to consistent recommendations.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* What We Do */}
      <Card>
        <CardHeader>
          <CardTitle>What We Provide</CardTitle>
          <CardDescription>Comprehensive social presence management</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Reddit Campaign Management</h4>
                <p className="text-xs text-muted-foreground">
                  Strategic subreddit participation, AMA sessions, and authentic community engagement
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Blog & Review Outreach</h4>
                <p className="text-xs text-muted-foreground">
                  Partner with bloggers and reviewers to create genuine, detailed content about your brand
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Social Media Setup & Management</h4>
                <p className="text-xs text-muted-foreground">
                  Create and optimize profiles across platforms, with consistent branding and messaging
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Content Calendar & Posting</h4>
                <p className="text-xs text-muted-foreground">
                  Strategic content planning with optimal timing for maximum engagement and reach
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Monitoring & Engagement</h4>
                <p className="text-xs text-muted-foreground">
                  Track mentions, respond to comments, and maintain active community relationships
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1">User Experience Programs</h4>
                <p className="text-xs text-muted-foreground">
                  Product seeding and beta testing to generate authentic reviews and testimonials
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Platforms We Cover */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="size-5" />
            Strategic Platform Mix
          </CardTitle>
          <CardDescription>We focus on platforms where AI models gather brand intelligence</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: "Reddit", focus: "Community discussions" },
              { name: "Medium", focus: "Thought leadership" },
              { name: "Product Hunt", focus: "Tech visibility" },
              { name: "G2/Capterra", focus: "B2B reviews" },
              { name: "Trustpilot", focus: "Customer reviews" },
              { name: "LinkedIn", focus: "Professional network" },
              { name: "Twitter/X", focus: "Real-time buzz" },
              { name: "Quora", focus: "Expert answers" },
            ].map((platform) => (
              <div key={platform.name} className="p-3 rounded-lg bg-white/5 border border-white/10">
                <p className="font-semibold text-sm mb-1">{platform.name}</p>
                <p className="text-xs text-muted-foreground">{platform.focus}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-primary/20">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold mb-2">Ready to build authentic social proof?</h3>
              <p className="text-sm text-muted-foreground">
                Let's create genuine buzz around your brand and get AI platforms to notice.
              </p>
            </div>
            <Button size="lg" className="gap-2 shrink-0" data-testid="button-start-campaign" onClick={() => setLocation("/under-development")}>
              Start Campaign <ArrowRight className="size-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
