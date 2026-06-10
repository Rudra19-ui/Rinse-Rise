import { useEffect, useState } from 'react';
import { Search, Download, Ban, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { customersApi, type AdminUser, type CustomerDetail } from '../../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';

export function CustomersPage() {
  const [customers, setCustomers] = useState<AdminUser[]>([]);
  const [selected, setSelected] = useState<CustomerDetail | null>(null);
  const [search, setSearch] = useState('');
  const [blockedFilter, setBlockedFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    customersApi.list({ search: search || undefined, blocked: blockedFilter || undefined })
      .then((data) => setCustomers(Array.isArray(data) ? data : []))
      .catch(() => { toast.error('Failed to load customers'); setCustomers([]); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const viewCustomer = async (id: number) => {
    try {
      setSelected(await customersApi.get(id));
    } catch {
      toast.error('Failed to load customer');
    }
  };

  const toggleBlock = async (id: number) => {
    try {
      const res = await customersApi.block(id);
      toast.success(res.is_blocked ? 'Customer blocked' : 'Customer unblocked');
      load();
      if (selected?.id === id) viewCustomer(id);
    } catch {
      toast.error('Action failed');
    }
  };

  return (
    <div>
      <PageHeader
        title="Customer Management"
        description="View, search, and manage customer accounts"
        actions={
          <button type="button" className="btn-secondary" onClick={() => customersApi.exportCsv().catch(() => toast.error('Export failed'))}>
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1C0A00]/35" />
          <input className="input-field pl-9" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        </div>
        <select className="input-field w-auto" value={blockedFilter} onChange={(e) => setBlockedFilter(e.target.value)}>
          <option value="">All customers</option>
          <option value="true">Blocked</option>
          <option value="false">Active</option>
        </select>
        <button type="button" className="btn-primary" onClick={load}>Search</button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="admin-card table-wrap lg:col-span-2">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th><th>Phone</th><th>Orders</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="py-8 text-center text-sm text-[#1C0A00]/45">Loading...</td></tr>
              ) : customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <button type="button" className="text-left font-medium hover:text-[#FF6B35]" onClick={() => viewCustomer(c.id)}>
                      {c.first_name} {c.last_name}<br /><span className="text-xs text-[#1C0A00]/45">{c.email}</span>
                    </button>
                  </td>
                  <td>{c.phone}</td>
                  <td>{c.total_orders}</td>
                  <td>{c.is_blocked ? <StatusBadge status="cancelled" /> : <StatusBadge status="delivered" />}</td>
                  <td>
                    <button type="button" className="btn-secondary !px-2 !py-1" onClick={() => toggleBlock(c.id)}>
                      {c.is_blocked ? <UserCheck className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="admin-card p-5">
          {!selected ? (
            <p className="text-sm text-[#1C0A00]/45">Select a customer to view details</p>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">{selected.first_name} {selected.last_name}</h3>
                <p className="text-sm text-[#1C0A00]/55">{selected.email} · {selected.phone}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg bg-[#FFF5EC] p-2"><p className="text-xs text-[#1C0A00]/45">Wallet</p><p className="font-semibold">₹{selected.wallet_balance}</p></div>
                <div className="rounded-lg bg-[#FFF5EC] p-2"><p className="text-xs text-[#1C0A00]/45">Loyalty</p><p className="font-semibold">{selected.loyalty_points} pts</p></div>
              </div>
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#1C0A00]/45">Addresses</h4>
                {selected.addresses?.map((a) => (
                  <p key={a.id} className="mb-1 text-sm">{a.label}: {a.address_line1}, {a.city}</p>
                ))}
              </div>
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#1C0A00]/45">Recent Orders</h4>
                {selected.orders?.slice(0, 5).map((o) => (
                  <div key={o.id} className="mb-1 flex justify-between text-sm">
                    <span>{o.order_number}</span>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
