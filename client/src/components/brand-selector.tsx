import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { useWebsiteStore, type Website } from "@/lib/website-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Building2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface DashboardBrand {
  brandName: string;
  totalScans: number;
  lastUpdated: string;
}

export function BrandSelector() {
  const user = useAuthStore((state) => state.user);
  const { selectedWebsite, websites, setSelectedWebsite, setWebsites } = useWebsiteStore();

  // Fetch unique brands from dashboard_analysis table
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-brands", user?.userId],
    queryFn: async () => {
      if (!user) return { brands: [] };
      const res = await fetch(`/api/dashboard-brands?userId=${user.userId}`);
      if (!res.ok) throw new Error("Failed to fetch brands");
      return res.json() as Promise<{ brands: DashboardBrand[] }>;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (data?.brands) {
      // Convert dashboard brands to Website format for compatibility
      const websitesFromBrands: Website[] = data.brands.map((brand) => ({
        websiteId: brand.brandName, // Use brandName as unique ID
        companyName: brand.brandName,
        industry: `${brand.totalScans} scans`, // Show scan count
        websiteUrl: "",
        subIndustries: [],
        competitors: [],
        createdAt: brand.lastUpdated,
      }));
      
      setWebsites(websitesFromBrands);
    }
  }, [data, setWebsites]);

  if (!user) return null;

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <Building2 className="h-5 w-5 text-muted-foreground" />
        <Select
          value={selectedWebsite?.websiteId ?? ""}
          onValueChange={(websiteId) => {
            if (!websiteId) return;
            const website = websites.find((w) => w.websiteId === websiteId);
            if (website) setSelectedWebsite(website);
          }}
          disabled={isLoading || websites.length === 0}
        >
          <SelectTrigger className="w-[280px]" data-testid="select-brand">
            <SelectValue placeholder="Select a brand">
              {selectedWebsite?.companyName || "Select a brand"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {websites.length > 0 ? (
              websites.map((website) => (
                <SelectItem key={website.websiteId} value={website.websiteId} data-testid={`option-brand-${website.websiteId}`}>
                  <div className="flex flex-col">
                    <span className="font-medium">{website.companyName}</span>
                    <span className="text-xs text-muted-foreground">{website.industry}</span>
                  </div>
                </SelectItem>
              ))
            ) : (
              <SelectItem value="no-brands" disabled>No brands available</SelectItem>
            )}
          </SelectContent>
        </Select>
      </div>
      
      <Link href="/onboarding">
        <Button className="gap-2 shadow-[0_0_20px_-5px_rgba(59,130,246,0.5)]" data-testid="button-run-new-scan">
          <RefreshCw className="size-4" />
          Run New Scan
        </Button>
      </Link>
    </div>
  );
}
