import { Button } from "@/components/ui/button";
import { Layers, Check, ArrowRight, Play, ChevronRight } from "lucide-react";
import { Link } from "wouter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="w-full px-6 h-16 flex items-center justify-between">
          <Link href="/landing">
            <div className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
              <img src="/bight-logo-full.png" alt="BIGHT - We bring brands into light" className="object-contain" style={{ width: '150px', height: '60px' }} />
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth">
              <Button variant="ghost" className="text-sm">Log In</Button>
            </Link>
            <Link href="/auth">
              <Button className="text-sm gap-2">
                Signup <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            ChatGPT and Gemini Available
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight leading-[1.1] mb-6">
            Win the <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">AI Search</span> War.
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Traditional SEO is dying. We help brands measure, optimize, and dominate visibility inside ChatGPT and Gemini.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth">
              <Button size="lg" className="h-14 px-8 text-base gap-2 shadow-[0_0_30px_-10px_rgba(59,130,246,0.5)]">
                Calculate My AI Score <ArrowRight className="size-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-black/20 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Beyond Traditional SEO</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Your customers are asking AI, not Google. Our platform gives you the tools to influence those answers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Visibility Scoring",
                desc: "Track your share of voice across ChatGPT, Gemini, and Claude for 100+ buyer-intent queries.",
                icon: "📊"
              },
              {
                title: "Content Gap Detection",
                desc: "Identify exactly where competitors are being recommended instead of you.",
                icon: "🎯"
              },
              {
                title: "Auto-Optimization",
                desc: "Generate AI-optimized schema, brand facts, and content to fix visibility gaps instantly.",
                icon: "⚡"
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 transition-colors group">
                <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 bg-background">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <Link href="/landing">
            <div className="flex items-center text-muted-foreground cursor-pointer hover:opacity-80 transition-opacity">
              <img src="/bight-logo-full.png" alt="BIGHT - We bring brands into light" className="object-contain" style={{ width: '120px', height: '48px' }} />
            </div>
          </Link>
          <div className="flex flex-col items-center md:items-end gap-1">
            <div className="text-sm text-muted-foreground">
              © 2025 Bight. All rights reserved.
            </div>
            <div className="text-xs text-muted-foreground/70">
              Team Runtime Terrors
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
