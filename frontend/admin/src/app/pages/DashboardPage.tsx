import { useEffect, useState } from 'react';
import {
  ShoppingBag, Clock, Activity, CheckCircle, XCircle, Users, Truck, Package,
  AlertTriangle, IndianRupee, TrendingUp,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { dashboardApi, type DashboardStats } from '../../api/client';
import { StatCard } from '../components/StatCard';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex h-64 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#FF6B35] border-t-transparent" /></div>;
  }

  if (!stats) return <p className="text-red-600">Failed to load dashboard.</p>;

  const formatCurrency = (v: string) => `₹${Number(v).toLocaleString('en-IN')}`;

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your laundry operations" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Orders" value={stats.total_orders} icon={ShoppingBag} />
        <StatCard title="Pending Orders" value={stats.pending_orders} icon={Clock} accent="amber" />
        <StatCard title="Active Orders" value={stats.active_orders} icon={Activity} accent="blue" />
        <StatCard title="Completed" value={stats.completed_orders} icon={CheckCircle} accent="green" />
        <StatCard title="Cancelled" value={stats.cancelled_orders} icon={XCircle} accent="red" />
        <StatCard title="Today's Revenue" value={formatCurrency(stats.today_revenue)} icon={IndianRupee} />
        <StatCard title="Monthly Revenue" value={formatCurrency(stats.monthly_revenue)} icon={TrendingUp} accent="green" />
        <StatCard title="Total Customers" value={stats.total_customers} icon={Users} accent="blue" />
        <StatCard title="Pickup Requests" value={stats.pickup_requests} icon={Truck} />
        <StatCard title="Delivery Requests" value={stats.delivery_requests} icon={Package} accent="blue" />
        <StatCard title="Low Stock Alerts" value={stats.low_stock_alerts} icon={AlertTriangle} accent="red" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="admin-card p-5">
          <h2 className="mb-4 text-sm font-semibold text-[#1C0A00]">Monthly Orders & Revenue</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.monthly_analytics}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#FF6B35" radius={[4, 4, 0, 0]} name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="admin-card p-5">
          <h2 className="mb-4 text-sm font-semibold text-[#1C0A00]">Order Status Breakdown</h2>
          <div className="space-y-2">
            {(stats.status_breakdown ?? []).map((s) => (
              <div key={s.status} className="flex items-center justify-between rounded-lg bg-[#FFF5EC]/50 px-3 py-2">
                <StatusBadge status={s.status} />
                <span className="text-sm font-semibold">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="admin-card mt-6 p-5">
        <h2 className="mb-4 text-sm font-semibold text-[#1C0A00]">Recent Activity</h2>
        <div className="space-y-3">
          {stats.recent_activity.length === 0 && <p className="text-sm text-[#1C0A00]/45">No recent activity</p>}
          {(stats.recent_activity ?? []).map((a, i) => (
            <div key={i} className="flex items-start gap-3 border-b border-black/5 pb-3 last:border-0">
              <div className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${a.type === 'new_order' ? 'bg-[#FF6B35]' : 'bg-sky-500'}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {a.type === 'new_order'
                    ? `New order ${a.order_number} from ${a.customer}`
                    : `Order ${a.order_number} → ${a.status?.replace(/_/g, ' ')}`}
                </p>
                {a.note && <p className="text-xs text-[#1C0A00]/45">{a.note}</p>}
                <p className="text-xs text-[#1C0A00]/35">{new Date(a.at).toLocaleString()}</p>
              </div>
              {a.amount && <span className="text-sm font-semibold text-[#993C1D]">₹{a.amount}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
