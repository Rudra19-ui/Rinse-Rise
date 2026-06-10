import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Home, ShoppingBag, Bell, User, Droplet, X, Wallet, Gift,
  HelpCircle, MapPin, Truck,
} from "lucide-react";

const mainLinks = [
  { path: "/app", label: "Home", icon: Home, match: (p: string) => p === "/app" },
  { path: "/app/book", label: "Book", icon: ShoppingBag, match: (p: string) => p.startsWith("/app/book") },
  { path: "/app/notifications", label: "Alerts", icon: Bell, match: (p: string) => p.startsWith("/app/notifications") },
  { path: "/app/profile", label: "Profile", icon: User, match: (p: string) => p.startsWith("/app/profile") || p.startsWith("/app/addresses") },
];

const menuLinks = [
  { path: "/app/wallet", label: "Wallet", icon: Wallet },
  { path: "/app/referral", label: "Refer & Earn", icon: Gift },
  { path: "/app/support", label: "Support", icon: HelpCircle },
  { path: "/app/addresses", label: "Addresses", icon: MapPin },
];

export function TopNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-lg border-b border-border shadow-sm">
        <div className="page-container flex items-center justify-between gap-3 h-14 md:h-16">
          <button
            type="button"
            onClick={() => navigate("/app")}
            className="flex items-center gap-2 min-h-[44px] shrink-0 touch-manipulation"
            aria-label="Rinse and Rise home"
          >
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/20">
              <Droplet className="w-5 h-5 text-white" fill="white" />
            </div>
            <span className="hidden sm:block font-bold text-foreground text-fluid-base whitespace-nowrap">
              Rinse & Rise
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1 lg:gap-2 flex-1 justify-center" aria-label="Main navigation">
            {mainLinks.map(({ path, label, match }) => {
              const active = match(location.pathname);
              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => navigate(path)}
                  aria-current={active ? "page" : undefined}
                  className={`nav-link px-3 lg:px-4 py-2 text-sm min-h-[44px] whitespace-nowrap ${
                    active ? "nav-link-active" : ""
                  }`}
                >
                  {label}
                </button>
              );
            })}
            {menuLinks.map(({ path, label }) => {
              const active = location.pathname.startsWith(path);
              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => navigate(path)}
                  className={`hidden lg:inline-flex nav-link px-3 py-2 text-sm min-h-[44px] whitespace-nowrap ${
                    active ? "nav-link-active" : ""
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/app/book")}
              className="hidden sm:inline-flex btn-primary px-4 py-2.5 text-sm min-h-[44px] items-center whitespace-nowrap"
            >
              Book Pickup
            </button>
            <button
              type="button"
              onClick={() => navigate("/app/profile")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2.5 text-sm min-h-[44px] font-semibold text-accent hover:text-foreground transition-colors whitespace-nowrap"
              aria-label="Track orders"
            >
              <Truck className="w-4 h-4" />
              <span className="hidden lg:inline">Track Order</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="md:hidden flex flex-col items-center justify-center w-11 h-11 rounded-xl hover:bg-secondary/50 transition-colors touch-manipulation"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <motion.span
                animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                className="block w-5 h-0.5 bg-foreground rounded-full origin-center"
              />
              <motion.span
                animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                className="block w-5 h-0.5 bg-foreground rounded-full my-1.5"
              />
              <motion.span
                animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                className="block w-5 h-0.5 bg-foreground rounded-full origin-center"
              />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 md:hidden"
              aria-label="Close menu overlay"
              onClick={() => setMenuOpen(false)}
            />
            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-[min(320px,85vw)] bg-white shadow-2xl md:hidden flex flex-col"
              aria-label="Mobile menu"
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <span className="font-bold text-foreground">Menu</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-secondary/50"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-2 border-b border-border">
                <button type="button" onClick={() => navigate("/app/book")} className="btn-primary w-full py-3 text-sm min-h-[44px]">
                  Book Pickup
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/app/profile")}
                  className="w-full py-3 text-sm min-h-[44px] font-semibold text-accent border border-border rounded-2xl hover:bg-secondary/40 transition-colors"
                >
                  Track Order
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-3 pb-6">
                {[...mainLinks, ...menuLinks].map(({ path, label, icon: Icon }) => {
                  const active = location.pathname === path || location.pathname.startsWith(path + "/");
                  return (
                    <button
                      key={path}
                      type="button"
                      onClick={() => navigate(path)}
                      className={`relative w-full flex items-center gap-3 px-4 py-3.5 rounded-xl min-h-[48px] mb-0.5 text-left transition-colors ${
                        active ? "text-foreground font-semibold bg-secondary/30" : "text-muted-foreground hover:bg-secondary/20"
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full" aria-hidden />
                      )}
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className="text-sm">{label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
