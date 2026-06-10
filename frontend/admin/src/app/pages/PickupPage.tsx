import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ordersApi, employeesApi, type Order } from '../../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';

export function PickupPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [agents, setAgents] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    Promise.all([
      ordersApi.list({ status: 'placed' }),
      ordersApi.list({ status: 'pickup_assigned' }),
      employeesApi.list('pickup_agent'),
    ]).then(([placed, assigned, emp]) => {
      setOrders([...placed, ...assigned]);
      setAgents(emp.map((e) => ({
        id: e.id, name: `${e.user.first_name} ${e.user.last_name}`.trim(),
      })));
    }).catch(() => { toast.error('Failed to load pickups'); setOrders([]); setAgents([]); });
  }, []);

  const assign = async (orderNumber: string, agentId: number) => {
    try {
      await ordersApi.assignAgent(orderNumber, agentId, 'pickup');
      toast.success('Pickup agent assigned');
      setOrders((prev) => prev.filter((o) => o.order_number !== orderNumber));
    } catch { toast.error('Assignment failed'); }
  };

  const advance = async (orderNumber: string) => {
    try {
      await ordersApi.updateStatus(orderNumber, 'picked_up', 'Picked up by agent');
      toast.success('Marked as picked up');
      setOrders((prev) => prev.filter((o) => o.order_number !== orderNumber));
    } catch { toast.error('Update failed'); }
  };

  return (
    <div>
      <PageHeader title="Pickup Management" description="Assign workers and track pickup progress" />
      <div className="admin-card table-wrap">
        <table className="data-table">
          <thead><tr><th>Order</th><th>Amount</th><th>Status</th><th>Assign Worker</th><th>Actions</th></tr></thead>
          <tbody>
            {orders.length === 0 ? <tr><td colSpan={5} className="py-8 text-center text-sm text-[#1C0A00]/45">No pickup requests</td></tr> :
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
                    {o.status === 'pickup_assigned' && (
                      <button type="button" className="btn-primary !py-1 !text-xs" onClick={() => advance(o.order_number)}>Mark Picked Up</button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
