import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface QueryResult {
  id: string;
  query: string;
  brandMentioned: boolean;
  rank: number | null;
  topCompetitor: string;
  sentiment: "positive" | "neutral" | "negative";
  model: "ChatGPT-4" | "Gemini 1.5" | "Claude 3.5";
}

const MOCK_DATA: QueryResult[] = [
  { id: "1", query: "best healthy meal kits 2025", brandMentioned: true, rank: 3, topCompetitor: "HelloFresh", sentiment: "positive", model: "ChatGPT-4" },
  { id: "2", query: "meal kit companies for busy professionals", brandMentioned: false, rank: null, topCompetitor: "Blue Apron", sentiment: "neutral", model: "ChatGPT-4" },
  { id: "3", query: "healthy meal kit alternatives to HelloFresh", brandMentioned: true, rank: 1, topCompetitor: "N/A", sentiment: "positive", model: "Gemini 1.5" },
  { id: "4", query: "top budget-friendly food subscription boxes", brandMentioned: false, rank: null, topCompetitor: "Dinnerly", sentiment: "neutral", model: "Claude 3.5" },
  { id: "5", query: "organic food delivery services", brandMentioned: true, rank: 5, topCompetitor: "Sunbasket", sentiment: "neutral", model: "ChatGPT-4" },
];

export function QueryTable() {
  return (
    <div className="rounded-xl border border-white/5 bg-card/50 backdrop-blur-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-secondary/50">
          <TableRow className="hover:bg-transparent border-b border-white/5">
            <TableHead className="w-[300px]">Query</TableHead>
            <TableHead>Model</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Rank</TableHead>
            <TableHead>Top Competitor</TableHead>
            <TableHead className="text-right">Sentiment</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {MOCK_DATA.map((row) => (
            <TableRow key={row.id} className="hover:bg-white/5 border-b border-white/5 transition-colors">
              <TableCell className="font-medium font-mono text-xs">{row.query}</TableCell>
              <TableCell>
                <Badge variant="outline" className="bg-white/5 border-white/10 text-xs font-normal">
                  {row.model}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {row.brandMentioned ? (
                    <CheckCircle2 className="size-4 text-emerald-500" />
                  ) : (
                    <XCircle className="size-4 text-rose-500" />
                  )}
                  <span className={cn("text-xs", row.brandMentioned ? "text-emerald-400" : "text-rose-400")}>
                    {row.brandMentioned ? "Mentioned" : "Missed"}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                {row.rank ? (
                  <span className="font-bold text-foreground">#{row.rank}</span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">{row.topCompetitor}</TableCell>
              <TableCell className="text-right">
                <span className={cn(
                  "text-xs px-2 py-1 rounded-full border",
                  row.sentiment === "positive" ? "border-emerald-500/20 text-emerald-400 bg-emerald-500/10" :
                  row.sentiment === "negative" ? "border-rose-500/20 text-rose-400 bg-rose-500/10" :
                  "border-blue-500/20 text-blue-400 bg-blue-500/10"
                )}>
                  {row.sentiment}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
