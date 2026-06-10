import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { couponsApi, type PromoCode } from '../../api/client';
import { PageHeader } from '../components/PageHeader';

export function CouponsPage() {
  const [coupons, setCoupons] = useState<PromoCode[]>([]);
  const [form, setForm] = useState<Partial<PromoCode> | null>(null);

  const load = () => couponsApi.list().then((data) => setCoupons(Array.isArray(data) ? data : [])).catch(() => { toast.error('Failed to load'); setCoupons([]); });

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form?.code) return toast.error('Code required');
    try {
      const data = {
        code: form.code.toUpperCase(),
        description: form.description || '',
        discount_percent: form.discount_percent || '0',
        discount_amount: form.discount_amount || '0',
        min_order_amount: form.min_order_amount || '0',
        max_uses: form.max_uses || 100,
        is_active: form.is_active ?? true,
        valid_from: form.valid_from || new Date().toISOString().split('T')[0],
        valid_until: form.valid_until || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      };
      if (form.id) await couponsApi.update(form.id, data);
      else await couponsApi.create(data);
      toast.success('Coupon saved');
      setForm(null);
      load();
    } catch { toast.error('Save failed'); }
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this coupon?')) return;
    try { await couponsApi.delete(id); load(); } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <PageHeader title="Coupon Management" description="Create and manage promotional codes" actions={<button type="button" className="btn-primary" onClick={() => setForm({})}><Plus className="h-4 w-4" /> Create Coupon</button>} />

      {form && (
        <div className="admin-card mb-6 grid gap-3 p-5 sm:grid-cols-2">
          <input className="input-field" placeholder="Code" value={form.code || ''} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <input className="input-field" placeholder="Description" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input className="input-field" placeholder="Discount %" type="number" value={form.discount_percent || ''} onChange={(e) => setForm({ ...form, discount_percent: e.target.value })} />
          <input className="input-field" placeholder="Fixed discount ₹" type="number" value={form.discount_amount || ''} onChange={(e) => setForm({ ...form, discount_amount: e.target.value })} />
          <input className="input-field" placeholder="Min order ₹" type="number" value={form.min_order_amount || ''} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} />
          <input className="input-field" placeholder="Usage limit" type="number" value={form.max_uses ?? ''} onChange={(e) => setForm({ ...form, max_uses: Number(e.target.value) })} />
          <input className="input-field" type="date" value={form.valid_from?.split('T')[0] || ''} onChange={(e) => setForm({ ...form, valid_from: e.target.value })} />
          <input className="input-field" type="date" value={form.valid_until?.split('T')[0] || ''} onChange={(e) => setForm({ ...form, valid_until: e.target.value })} />
          <div className="flex gap-2 sm:col-span-2">
            <button type="button" className="btn-primary" onClick={save}>Save</button>
            <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="admin-card table-wrap">
        <table className="data-table">
          <thead><tr><th>Code</th><th>Discount</th><th>Usage</th><th>Valid Until</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="font-mono font-semibold">{c.code}</td>
                <td>{Number(c.discount_percent) > 0 ? `${c.discount_percent}%` : `₹${c.discount_amount}`}</td>
                <td>{c.used_count}/{c.max_uses}</td>
                <td>{new Date(c.valid_until).toLocaleDateString()}</td>
                <td><span className={`badge ${c.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100'}`}>{c.is_active ? 'Active' : 'Inactive'}</span></td>
                <td className="flex gap-1">
                  <button type="button" className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => setForm(c)}>Edit</button>
                  <button type="button" className="btn-secondary !px-2 !py-1 !text-xs text-red-600" onClick={() => remove(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
