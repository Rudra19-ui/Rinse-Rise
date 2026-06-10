import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import {
  LayoutDashboard, Users, ShoppingBag, Truck, Package, Wrench,
  Boxes, Bell, Ticket, Headphones, CreditCard, BarChart3, Settings,
  Menu, X, LogOut, Droplets,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/pickup', icon: Truck, label: 'Pickup' },
  { to: '/delivery', icon: Package, label: 'Delivery' },
  { to: '/services', icon: Wrench, label: 'Services' },
  { to: '/inventory', icon: Boxes, label: 'Inventory' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/coupons', icon: Ticket, label: 'Coupons' },
  { to: '/support', icon: Headphones, label: 'Support' },
  { to: '/payments', icon: CreditCard, label: 'Payments' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  return (
    <div className="flex min-h-screen bg-[#f8f6f4]">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#1C0A00] text-white transition-transform lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF6B35]">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold">Rinse & Rise</p>
            <p className="text-[10px] text-white/50">Admin Panel</p>
          </div>
          <button type="button" className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#FF6B35] text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm font-medium">{user?.first_name || user?.username}</p>
          <p className="truncate text-xs text-white/50">{user?.email}</p>
          <button
            type="button"
            onClick={() => dispatch(logout())}
            className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-black/5 bg-white/80 px-4 backdrop-blur lg:px-8">
          <button type="button" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-sm text-[#1C0A00]/55">Enterprise Laundry Management</p>
        </header>
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
