import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bot, Key, Activity, Shield, Zap, AlertCircle, CheckCircle2 } from "lucide-react";

export default function ModelsPage() {
  return (
    <div className="space-y-8">
       <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
            <Bot className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">AI Models</h1>
            <p className="text-muted-foreground">Configure which Answer Engines are scanned for your brand visibility.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* ChatGPT */}
        <Card className="bg-card/30 border-emerald-500/20 shadow-[0_0_20px_-12px_rgba(16,185,129,0.3)]">
          <CardHeader className="pb-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="size-10 flex items-center justify-center">
                  <img src="/chatgpt-logo.png" alt="ChatGPT" className="w-10 h-10 object-contain" />
                </div>
                <div>
                  <CardTitle className="text-lg">ChatGPT</CardTitle>
                  <CardDescription>OpenAI</CardDescription>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Models Active</Label>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">GPT-4o</Badge>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">o1-preview</Badge>
              </div>
            </div>
            <div className="space-y-2">
               <Label className="text-xs text-muted-foreground">API Key Status</Label>
               <div className="flex items-center gap-2 text-sm text-emerald-400">
                 <CheckCircle2 className="size-4" /> Connected
               </div>
            </div>
            <div className="space-y-2 pt-2">
              <Label htmlFor="openai-key">API Key</Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input id="openai-key" type="password" value="sk-........................" className="pl-9 bg-black/20 border-white/10 font-mono text-xs" readOnly />
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t border-white/5 pt-4">
            <Button variant="outline" size="sm" className="w-full">Manage Connection</Button>
          </CardFooter>
        </Card>

        {/* Gemini */}
        <Card className="bg-card/30 border-blue-500/20 shadow-[0_0_20px_-12px_rgba(59,130,246,0.3)]">
          <CardHeader className="pb-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="size-10 flex items-center justify-center">
                  <img src="/gemini-logo.png" alt="Gemini" className="w-10 h-10 object-contain" />
                </div>
                <div>
                  <CardTitle className="text-lg">Gemini</CardTitle>
                  <CardDescription>Google DeepMind</CardDescription>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Models Active</Label>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">Gemini 1.5 Pro</Badge>
                <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">Gemini Flash</Badge>
              </div>
            </div>
            <div className="space-y-2">
               <Label className="text-xs text-muted-foreground">API Key Status</Label>
               <div className="flex items-center gap-2 text-sm text-blue-400">
                 <CheckCircle2 className="size-4" /> Connected
               </div>
            </div>
            <div className="space-y-2 pt-2">
              <Label htmlFor="gemini-key">API Key</Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input id="gemini-key" type="password" value="AIza......................." className="pl-9 bg-black/20 border-white/10 font-mono text-xs" readOnly />
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t border-white/5 pt-4">
            <Button variant="outline" size="sm" className="w-full">Manage Connection</Button>
          </CardFooter>
        </Card>

        {/* Claude */}
        <Card className="bg-card/30 border-orange-500/20 shadow-[0_0_20px_-12px_rgba(249,115,22,0.3)]">
          <CardHeader className="pb-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-500">
                  <Activity className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">Claude</CardTitle>
                  <CardDescription>Anthropic</CardDescription>
                </div>
              </div>
              <Switch />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Models Active</Label>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-orange-500/10 text-orange-400 border-orange-500/20">Claude 3.5 Sonnet</Badge>
              </div>
            </div>
            <div className="space-y-2">
               <Label className="text-xs text-muted-foreground">API Key Status</Label>
               <div className="flex items-center gap-2 text-sm text-muted-foreground">
                 <AlertCircle className="size-4" /> Not Configured
               </div>
            </div>
            <div className="space-y-2 pt-2">
              <Label htmlFor="claude-key">API Key</Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input id="claude-key" type="password" placeholder="Enter sk-ant-..." className="pl-9 bg-black/20 border-white/10 font-mono text-xs" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t border-white/5 pt-4">
            <Button variant="secondary" size="sm" className="w-full">Connect Claude</Button>
          </CardFooter>
        </Card>

        {/* Perplexity */}
        <Card className="bg-card/30 border-white/10 opacity-75 hover:opacity-100 transition-opacity">
          <CardHeader className="pb-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-white/10 flex items-center justify-center text-white">
                  <Shield className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">Perplexity</CardTitle>
                  <CardDescription>Perplexity AI</CardDescription>
                </div>
              </div>
              <Switch disabled />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-white/5 border border-white/5 text-sm text-muted-foreground text-center">
              Support for Perplexity Real-Time Search coming in next update.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
