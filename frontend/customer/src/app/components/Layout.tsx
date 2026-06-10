import { Outlet } from "react-router";
import { BottomNav } from "./BottomNav";
import { TopNav } from "./TopNav";
import { SiteFooter } from "./SiteFooter";
import { WhatsAppSupportFab } from "./WhatsAppSupportFab";

export function Layout() {
  return (
    <div className="app-shell min-h-screen w-full bg-background flex flex-col">
      <TopNav />
      <main className="app-main flex-1 w-full min-w-0 overflow-x-hidden">
        <Outlet />
      </main>
      <SiteFooter />
      <WhatsAppSupportFab />
      <BottomNav />
    </div>
  );
}
