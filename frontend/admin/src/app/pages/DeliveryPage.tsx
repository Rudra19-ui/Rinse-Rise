import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ordersApi, employeesApi, type Order } from '../../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';

export function DeliveryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [delivered, setDelivered] = useState<Order[]>([]);
  const [agents, setAgents] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    Promise.all([
      ordersApi.list({ status: 'ready_for_delivery' }),
      ordersApi.list({ status: 'out_for_delivery' }),
      ordersApi.list({ status: 'delivered' }),
      employeesApi.list('delivery_agent'),
    ]).then(([ready, out, done, emp]) => {
      setOrders([...ready, ...out]);
      setDelivered(done.slice(0, 10));
      setAgents(emp.map((e) => ({
        id: e.id, name: `${e.user.first_name} ${e.user.last_name}`.trim(),
      })));
    }).catch(() => { toast.error('Failed to load deliveries'); setOrders([]); setDelivered([]); setAgents([]); });
  }, []);

  const assign = async (orderNumber: string, agentId: number) => {
    try {
      await ordersApi.assignAgent(orderNumber, agentId, 'delivery');
      await ordersApi.updateStatus(orderNumber, 'out_for_delivery', 'Out for delivery');
      toast.success('Delivery agent assigned');
    } catch { toast.error('Assignment failed'); }
  };

  const markDelivered = async (orderNumber: string) => {
    try {
      await ordersApi.updateStatus(orderNumber, 'delivered', 'Delivered successfully');
      toast.success('Order delivered');
      setOrders((prev) => prev.filter((o) => o.order_number !== orderNumber));
    } catch { toast.error('Update failed'); }
  };

  return (
    <div>
      <PageHeader title="Delivery Management" description="Assign delivery workers and track deliveries" />

      <div className="admin-card table-wrap mb-6">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">Active Deliveries</h2>
        <table className="data-table">
          <thead><tr><th>Order</th><th>Amount</th><th>Status</th><th>Assign</th><th>Actions</th></tr></thead>
          <tbody>
            {orders.length === 0 ? <tr><td colSpan={5} className="py-8 text-center text-sm text-[#1C0A00]/45">No active deliveries</td></tr> :
              orders.map((o) => (
                <tr key={o.id}>
                  <td className="font-medium">{o.order_number}</td>
                  <td>₹{o.total_amount}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td>
                    <select className="input-field !w-auto" defaultValue="" onChange={(e) => e.target.value && assign(o.order_number, Number(e.target.value))}>
                      <option value="">Select agent</option>
                      {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </td>
                  <td>
                    <button type="button" className="btn-primary !py-1 !text-xs" onClick={() => markDelivered(o.order_number)}>Mark Delivered</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="admin-card table-wrap">
        <h2 className="border-b px-4 py-3 text-sm font-semibold">Recent Delivery History</h2>
        <table className="data-table">
          <thead><tr><th>Order</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {delivered.map((o) => (
              <tr key={o.id}>
                <td>{o.order_number}</td>
                <td>₹{o.total_amount}</td>
                <td><StatusBadge status={o.status} /></td>
                <td className="text-xs">{new Date(o.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
