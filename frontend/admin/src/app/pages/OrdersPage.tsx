import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import { ordersApi, employeesApi, ORDER_STATUSES, type Order, type OrderDetail } from '../../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<OrderDetail | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [agents, setAgents] = useState<{ id: number; name: string; type: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    ordersApi.list({ status: statusFilter || undefined, search: search || undefined })
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => { toast.error('Failed to load orders'); setOrders([]); })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    Promise.all([employeesApi.list('pickup_agent'), employeesApi.list('delivery_agent')]).then(([pickup, delivery]) => {
      const list = [
        ...pickup.map((e) => ({
          id: e.id, name: `${e.user.first_name} ${e.user.last_name}`.trim(), type: 'pickup' as const,
        })),
        ...delivery.map((e) => ({
          id: e.id, name: `${e.user.first_name} ${e.user.last_name}`.trim(), type: 'delivery' as const,
        })),
      ];
      setAgents(list);
    }).catch(() => setAgents([]));
  }, []);

  const openOrder = async (orderNumber: string) => {
    try { setSelected(await ordersApi.get(orderNumber)); } catch { toast.error('Failed to load order'); }
  };

  const updateStatus = async (orderNumber: string, status: string) => {
    try {
      await ordersApi.updateStatus(orderNumber, status);
      toast.success('Status updated');
      load();
      openOrder(orderNumber);
    } catch { toast.error('Update failed'); }
  };

  const assignAgent = async (orderNumber: string, agentId: number, agentType: 'pickup' | 'delivery') => {
    try {
      await ordersApi.assignAgent(orderNumber, agentId, agentType);
      toast.success('Agent assigned');
      openOrder(orderNumber);
      load();
    } catch { toast.error('Assignment failed'); }
  };

  const cancelOrder = async (orderNumber: string) => {
    if (!confirm('Cancel this order?')) return;
    try {
      await ordersApi.cancel(orderNumber, 'Cancelled by admin');
      toast.success('Order cancelled');
      load();
    } catch { toast.error('Cancel failed'); }
  };

  return (
    <div>
      <PageHeader title="Order Management" description="View, update, and manage all orders" />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1C0A00]/35" />
          <input className="input-field pl-9" placeholder="Search by order # or customer..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        </div>
        <select className="input-field w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <button type="button" className="btn-primary" onClick={load}>Filter</button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="admin-card table-wrap lg:col-span-2">
          <table className="data-table">
            <thead><tr><th>Order</th><th>Service</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={5} className="py-8 text-center text-sm">Loading...</td></tr> :
                orders.map((o) => (
                  <tr key={o.id} className="cursor-pointer" onClick={() => openOrder(o.order_number)}>
                    <td className="font-medium">{o.order_number}</td>
                    <td>{o.service_name}</td>
                    <td>₹{o.total_amount}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="text-xs text-[#1C0A00]/45">{new Date(o.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="admin-card p-5">
          {!selected ? <p className="text-sm text-[#1C0A00]/45">Select an order</p> : (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">{selected.order_number}</h3>
                <StatusBadge status={selected.status} />
                <p className="mt-2 text-lg font-bold">₹{selected.total_amount}</p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1C0A00]/45">Update Status</label>
                <select className="input-field" defaultValue={selected.status} onChange={(e) => updateStatus(selected.order_number, e.target.value)}>
                  {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#1C0A00]/45">Assign Agent</label>
                <select className="input-field" onChange={(e) => {
                  const [id, type] = e.target.value.split(':');
                  if (id) assignAgent(selected.order_number, Number(id), type as 'pickup' | 'delivery');
                }} defaultValue="">
                  <option value="">Select agent...</option>
                  {agents.map((a) => <option key={`${a.type}-${a.id}`} value={`${a.id}:${a.type}`}>{a.name} ({a.type})</option>)}
                </select>
              </div>
              {selected.status_history && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase text-[#1C0A00]/45">History</h4>
                  {(selected.status_history ?? []).map((h, i) => (
                    <div key={i} className="mb-1 text-xs"><StatusBadge status={h.status} /> · {new Date(h.created_at).toLocaleString()}</div>
                  ))}
                </div>
              )}
              {selected.status !== 'delivered' && selected.status !== 'cancelled' && (
                <button type="button" className="btn-secondary w-full text-red-600" onClick={() => cancelOrder(selected.order_number)}>Cancel Order</button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
