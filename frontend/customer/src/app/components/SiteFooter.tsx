import { Link } from "react-router";

export function SiteFooter() {
  return (
    <footer className="hidden md:block border-t border-border bg-white mt-auto">
      <div className="page-container py-8 lg:py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="col-span-2 lg:col-span-1">
            <p className="font-bold text-foreground text-fluid-base mb-2">Rinse & Rise</p>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Premium laundry care — pickup to delivery, handled with care.
            </p>
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm mb-3">Services</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/app/book" className="hover:text-primary transition-colors">Book Pickup</Link></li>
              <li><Link to="/app/profile" className="hover:text-primary transition-colors">Order History</Link></li>
              <li><Link to="/app/referral" className="hover:text-primary transition-colors">Refer & Earn</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm mb-3">Support</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/app/support" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link to="/app/wallet" className="hover:text-primary transition-colors">Wallet</Link></li>
              <li><Link to="/app/addresses" className="hover:text-primary transition-colors">Addresses</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm mb-3">Account</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/app/profile" className="hover:text-primary transition-colors">Profile</Link></li>
              <li><Link to="/app/notifications" className="hover:text-primary transition-colors">Notifications</Link></li>
            </ul>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-8 pt-6 border-t border-border text-center">
          © {new Date().getFullYear()} Rinse & Rise. Rinse. Rise. Repeat.
        </p>
      </div>
    </footer>
  );
}
