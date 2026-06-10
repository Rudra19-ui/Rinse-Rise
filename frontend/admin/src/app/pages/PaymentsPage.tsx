import { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { paymentsApi, type Payment } from '../../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';

export function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    paymentsApi.list().then((data) => setPayments(Array.isArray(data) ? data : [])).catch(() => { toast.error('Failed to load'); setPayments([]); });
  }, []);

  const filtered = filter ? payments.filter((p) => p.status === filter) : payments;

  const refund = async (paymentId: string) => {
    if (!confirm('Process refund for this payment?')) return;
    try {
      await paymentsApi.refund(paymentId);
      toast.success('Refund processed');
      setPayments((prev) => prev.map((p) => p.payment_id === paymentId ? { ...p, status: 'refunded' } : p));
    } catch { toast.error('Refund failed'); }
  };

  const totalRevenue = payments.filter((p) => p.status === 'completed').reduce((s, p) => s + Number(p.amount), 0);
  const failedCount = payments.filter((p) => p.status === 'failed').length;

  return (
    <div>
      <PageHeader title="Payment Management" description="Track payments, refunds, and invoices" />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="admin-card p-4"><p className="text-xs text-[#1C0A00]/45">Total Revenue</p><p className="text-xl font-bold">₹{totalRevenue.toLocaleString('en-IN')}</p></div>
        <div className="admin-card p-4"><p className="text-xs text-[#1C0A00]/45">Total Payments</p><p className="text-xl font-bold">{payments.length}</p></div>
        <div className="admin-card p-4"><p className="text-xs text-[#1C0A00]/45">Failed Payments</p><p className="text-xl font-bold text-red-600">{failedCount}</p></div>
      </div>

      <div className="mb-4">
        <select className="input-field w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="admin-card table-wrap">
        <table className="data-table">
          <thead><tr><th>Payment ID</th><th>Order</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.payment_id}>
                <td className="font-mono text-xs">{p.payment_id}</td>
                <td>{p.order_number || '-'}</td>
                <td className="font-semibold">₹{p.amount}</td>
                <td className="capitalize">{p.method}</td>
                <td><StatusBadge status={p.status} /></td>
                <td className="text-xs">{p.paid_at ? new Date(p.paid_at).toLocaleDateString() : new Date(p.created_at).toLocaleDateString()}</td>
                <td className="flex gap-1">
                  {p.order_number && (
                    <button type="button" className="btn-secondary !px-2 !py-1" onClick={() => paymentsApi.downloadInvoice(p.order_number!).catch(() => toast.error('Invoice failed'))}>
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {p.status === 'completed' && (
                    <button type="button" className="btn-secondary !px-2 !py-1 text-red-600" onClick={() => refund(p.payment_id)}>
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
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
