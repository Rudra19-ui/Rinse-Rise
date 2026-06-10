import { useLocation, useNavigate } from "react-router";
import { Home, ShoppingBag, Bell, User } from "lucide-react";

const navItems = [
  { path: "/app", icon: Home, label: "Home", match: (p: string) => p === "/app" },
  { path: "/app/book", icon: ShoppingBag, label: "Book", match: (p: string) => p.startsWith("/app/book") },
  { path: "/app/notifications", icon: Bell, label: "Alerts", match: (p: string) => p.startsWith("/app/notifications") },
  { path: "/app/profile", icon: User, label: "Profile", match: (p: string) => p.startsWith("/app/profile") || p.startsWith("/app/addresses") },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-border px-2 pb-3 pt-2 safe-area-bottom shadow-[0_-4px_24px_rgba(28,10,0,0.06)]">
      <div className="page-container !px-2 flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = item.match(location.pathname);
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className="flex flex-col items-center justify-center gap-0.5 min-w-[64px] min-h-[52px] relative touch-manipulation"
            >
              <div className={`relative pb-1 ${isActive ? "nav-tab-active-dot" : ""}`}>
                <Icon
                  className={`w-6 h-6 transition-colors ${isActive ? "text-foreground" : "text-muted-foreground/55"}`}
                  strokeWidth={isActive ? 2.25 : 2}
                />
              </div>
              <span className={`text-[11px] ${isActive ? "text-foreground font-semibold" : "text-muted-foreground font-medium"}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
