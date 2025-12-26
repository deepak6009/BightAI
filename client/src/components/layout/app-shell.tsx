import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Search, 
  BarChart3, 
  Zap, 
  Settings, 
  Menu,
  X,
  Layers,
  Bot,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Code,
  Share2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth-store";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Analysis", icon: Search, href: "/analysis" },
  { label: "Recommendations", icon: Zap, href: "/recommendations" },
  { 
    label: "Optimizing Engine", 
    icon: BarChart3, 
    href: "/optimization",
    subItems: [
      { label: "Optimize Website Code", icon: Code, href: "/optimization/website-code" },
      { label: "Optimize Social Presence", icon: Share2, href: "/optimization/social-presence" },
    ]
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>(["Optimizing Engine"]);
  const { user, logout } = useAuthStore();
  
  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  const toggleExpanded = (label: string) => {
    setExpandedItems(prev => 
      prev.includes(label) 
        ? prev.filter(item => item !== label)
        : [...prev, label]
    );
  };

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className={cn(
        "border-b border-border/40 transition-all duration-300",
        sidebarCollapsed ? "p-4" : "p-6"
      )}>
        <Link href="/">
          <div className="flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity">
            {sidebarCollapsed ? (
              <img src="/bight-icon.png" alt="BIGHT" className="w-10 h-10 object-contain" />
            ) : (
              <img src="/bight-logo-full.png" alt="BIGHT - We bring brands into light" className="object-contain animate-in fade-in slide-in-from-left-2 duration-200" style={{ width: '140px', height: '55px' }} />
            )}
          </div>
        </Link>
      </div>
      
      <div className={cn(
        "flex-1 py-8 space-y-1 transition-all duration-300",
        sidebarCollapsed ? "px-2" : "px-4"
      )}>
        {NAV_ITEMS.map((item) => {
          const hasSubItems = item.subItems && item.subItems.length > 0;
          const isExpanded = expandedItems.includes(item.label);
          const isActive = location === item.href || (hasSubItems && item.subItems.some(sub => location === sub.href));

          return (
            <div key={item.href} className="space-y-1">
              {hasSubItems ? (
                <>
                  <button
                    onClick={() => {
                      if (sidebarCollapsed) {
                        setSidebarCollapsed(false);
                        // Ensure the item is expanded when sidebar opens
                        if (!isExpanded) {
                          setExpandedItems(prev => [...prev, item.label]);
                        }
                      } else {
                        toggleExpanded(item.label);
                      }
                    }}
                    className={cn(
                      "flex items-center w-full rounded-lg text-sm font-medium transition-all duration-200 group",
                      sidebarCollapsed ? "gap-0 px-3 py-3 justify-center" : "gap-3 px-4 py-3",
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:text-foreground hover:bg-white/10"
                    )}
                    title={sidebarCollapsed ? item.label : undefined}
                  >
                    <item.icon className={cn(
                      "size-5 transition-transform duration-200 shrink-0",
                      isActive ? "scale-110" : "group-hover:scale-105"
                    )} />
                    {!sidebarCollapsed && (
                      <>
                        <span className="font-medium flex-1 text-left animate-in fade-in slide-in-from-left-2 duration-200">
                          {item.label}
                        </span>
                        <ChevronDown className={cn(
                          "size-4 transition-transform duration-200",
                          isExpanded && "rotate-180"
                        )} />
                      </>
                    )}
                  </button>
                  {isExpanded && !sidebarCollapsed && (
                    <div className="ml-4 space-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
                      {item.subItems.map((subItem) => (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          className={cn(
                            "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer group",
                            location === subItem.href 
                              ? "bg-primary text-white shadow-lg shadow-primary/20" 
                              : "text-muted-foreground hover:text-foreground hover:bg-white/10"
                          )}
                        >
                          <subItem.icon className={cn(
                            "size-4 transition-transform duration-200 shrink-0",
                            location === subItem.href ? "scale-110" : "group-hover:scale-105"
                          )} />
                          <span className="font-medium">
                            {subItem.label}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link 
                  href={item.href}
                  className={cn(
                    "flex items-center rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer group",
                    sidebarCollapsed ? "gap-0 px-3 py-3 justify-center" : "gap-3 px-4 py-3",
                    location === item.href 
                      ? "bg-primary text-white shadow-lg shadow-primary/20" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/10"
                  )}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <item.icon className={cn(
                    "size-5 transition-transform duration-200 shrink-0",
                    location === item.href ? "scale-110" : "group-hover:scale-105"
                  )} />
                  {!sidebarCollapsed && (
                    <span className="font-medium animate-in fade-in slide-in-from-left-2 duration-200">
                      {item.label}
                    </span>
                  )}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <div className={cn(
        "border-t border-border/40 mt-auto transition-all duration-300",
        sidebarCollapsed ? "p-2" : "p-4"
      )}>
        <div className={cn(
          "bg-gradient-to-br from-card/80 to-card/50 rounded-xl border border-border/50 backdrop-blur-sm transition-all duration-300",
          sidebarCollapsed ? "p-2" : "p-4"
        )}>
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div className="size-10 rounded-full bg-gradient-to-tr from-purple-500 to-primary flex items-center justify-center text-white text-sm font-bold shadow-lg cursor-pointer">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                className="size-9 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="size-4" />
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-4">
                <div className="size-10 rounded-full bg-gradient-to-tr from-purple-500 to-primary flex items-center justify-center text-white text-sm font-bold shadow-lg">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="overflow-hidden flex-1 animate-in fade-in slide-in-from-left-2 duration-200">
                  <p className="text-sm font-semibold truncate">{user?.name || "User"}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email || "user@example.com"}</p>
                </div>
              </div>
              <div className="flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-200">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="gap-2 text-xs h-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  <LogOut className="size-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden md:block border-r border-border/40 bg-background/50 backdrop-blur-xl fixed inset-y-0 z-50 transition-all duration-300",
        sidebarCollapsed ? "w-[72px]" : "w-64"
      )}>
        <NavContent />
      </aside>
      
      {/* Sidebar Toggle Button */}
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className={cn(
          "hidden md:flex fixed top-6 z-50 items-center justify-center size-6 rounded-md bg-white/10 hover:bg-white/20 text-muted-foreground hover:text-foreground border border-white/10 transition-all duration-300",
          sidebarCollapsed ? "left-[52px]" : "left-[232px]"
        )}
        data-testid="button-toggle-sidebar"
      >
        {sidebarCollapsed ? <ChevronRight className="size-3" /> : <ChevronLeft className="size-3" />}
      </button>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 border-b border-border/40 bg-background/80 backdrop-blur-md z-50 flex items-center px-4 justify-between">
        <div className="flex items-center gap-2">
          <img src="/bight-icon.png" alt="Bight" className="w-14 h-14 object-contain" />
          <span className="font-brand text-4xl">Bight</span>
        </div>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 bg-background border-r-border/40">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className={cn(
        "flex-1 pt-16 md:pt-0 min-h-screen transition-all duration-300",
        sidebarCollapsed ? "md:ml-[72px]" : "md:ml-64"
      )}>
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
