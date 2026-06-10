import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { dashboardApi, type AnalyticsData } from '../../api/client';
import { PageHeader } from '../components/PageHeader';

const COLORS = ['#FF6B35', '#993C1D', '#1C0A00', '#FFB088', '#E85D2C'];

export function ReportsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [revenue, setRevenue] = useState<{ day: string; total: string }[]>([]);
  const [weekly, setWeekly] = useState<{ daily_breakdown?: { day: string; count: number; revenue: string }[] } | null>(null);

  useEffect(() => {
    Promise.all([
      dashboardApi.analytics(),
      dashboardApi.revenue(30),
      dashboardApi.weekly(),
    ]).then(([a, r, w]) => {
      setAnalytics(a as AnalyticsData);
      setRevenue((r as { daily_revenue: { day: string; total: string }[] }).daily_revenue || []);
      setWeekly(w as typeof weekly);
    }).catch(() => {});
  }, []);

  return (
    <div>
      <PageHeader title="Reports & Analytics" description="Revenue trends, customer insights, and growth metrics" />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="admin-card p-5">
          <h2 className="mb-4 text-sm font-semibold">Daily Revenue (30 days)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={revenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
              <Line type="monotone" dataKey="total" stroke="#FF6B35" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="admin-card p-5">
          <h2 className="mb-4 text-sm font-semibold">Order Trends (30 days)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics?.order_trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#993C1D" radius={[4, 4, 0, 0]} name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="admin-card p-5">
          <h2 className="mb-4 text-sm font-semibold">Orders by Service</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={analytics?.orders_by_service || []} dataKey="count" nameKey="service" cx="50%" cy="50%" outerRadius={90} label>
                {(analytics?.orders_by_service || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="admin-card p-5">
          <h2 className="mb-4 text-sm font-semibold">Weekly Breakdown</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weekly?.daily_breakdown || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#FF6B35" name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="admin-card p-5">
          <h2 className="mb-4 text-sm font-semibold">Top Customers</h2>
          <table className="data-table">
            <thead><tr><th>Customer</th><th>Orders</th><th>Spent</th></tr></thead>
            <tbody>
              {(analytics?.top_customers ?? []).map((c) => (
                <tr key={c.id}>
                  <td>{c.username}<br /><span className="text-xs text-[#1C0A00]/45">{c.email}</span></td>
                  <td>{c.order_count}</td>
                  <td className="font-semibold">₹{Number(c.total_spent).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm text-[#1C0A00]/55">Repeat customers: <strong>{analytics?.repeat_customers}</strong></p>
        </div>

        <div className="admin-card p-5">
          <h2 className="mb-4 text-sm font-semibold">Cancellation Report</h2>
          <table className="data-table">
            <thead><tr><th>Month</th><th>Cancellations</th></tr></thead>
            <tbody>
              {(analytics?.cancellation_report ?? []).map((c) => (
                <tr key={c.month}><td>{c.month}</td><td className="font-semibold text-red-600">{c.count}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
