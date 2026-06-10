import { useEffect, useState } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { inventoryApi, type InventoryItem } from '../../api/client';
import { PageHeader } from '../components/PageHeader';

const ITEM_TYPES = ['detergent', 'softener', 'packaging', 'laundry_bag', 'hanger', 'chemical', 'cleaning_supply'];

export function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [lowStock, setLowStock] = useState<InventoryItem[]>([]);
  const [form, setForm] = useState<Partial<InventoryItem> | null>(null);
  const [stockModal, setStockModal] = useState<{ id: number; type: 'in' | 'out' } | null>(null);
  const [stockQty, setStockQty] = useState('');

  const load = () => {
    inventoryApi.list().then((data) => setItems(Array.isArray(data) ? data : [])).catch(() => { toast.error('Failed to load'); setItems([]); });
    inventoryApi.lowStock().then((data) => setLowStock(Array.isArray(data) ? data : [])).catch(() => setLowStock([]));
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form?.name) return toast.error('Name required');
    try {
      const data = {
        name: form.name,
        item_type: form.item_type || 'detergent',
        quantity: form.quantity || 0,
        unit: form.unit || 'units',
        reorder_level: form.reorder_level || 10,
        is_active: true,
      };
      if (form.id) await inventoryApi.update(form.id, data);
      else await inventoryApi.create(data);
      toast.success('Saved');
      setForm(null);
      load();
    } catch { toast.error('Save failed'); }
  };

  const updateStock = async () => {
    if (!stockModal || !stockQty) return;
    try {
      await inventoryApi.stock(stockModal.id, {
        transaction_type: stockModal.type === 'in' ? 'in' : 'out',
        quantity: Number(stockQty),
      });
      toast.success('Stock updated');
      setStockModal(null);
      setStockQty('');
      load();
    } catch { toast.error('Stock update failed'); }
  };

  return (
    <div>
      <PageHeader
        title="Inventory Management"
        description="Track supplies, stock levels, and alerts"
        actions={<button type="button" className="btn-primary" onClick={() => setForm({})}><Plus className="h-4 w-4" /> Add Item</button>}
      />

      {lowStock.length > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4" />
          {lowStock.length} item(s) below reorder level
        </div>
      )}

      {form && (
        <div className="admin-card mb-6 space-y-3 p-5">
          <input className="input-field" placeholder="Item name" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className="input-field" value={form.item_type || ''} onChange={(e) => setForm({ ...form, item_type: e.target.value })}>
            {ITEM_TYPES.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
          </select>
          <div className="grid grid-cols-3 gap-3">
            <input className="input-field" placeholder="Quantity" type="number" value={form.quantity ?? ''} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
            <input className="input-field" placeholder="Unit" value={form.unit || ''} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            <input className="input-field" placeholder="Reorder level" type="number" value={form.reorder_level ?? ''} onChange={(e) => setForm({ ...form, reorder_level: Number(e.target.value) })} />
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-primary" onClick={save}>Save</button>
            <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </div>
      )}

      {stockModal && (
        <div className="admin-card mb-6 space-y-3 p-5">
          <h3 className="font-semibold">Stock {stockModal.type === 'in' ? 'In' : 'Out'}</h3>
          <input className="input-field" type="number" placeholder="Quantity" value={stockQty} onChange={(e) => setStockQty(e.target.value)} />
          <div className="flex gap-2">
            <button type="button" className="btn-primary" onClick={updateStock}>Confirm</button>
            <button type="button" className="btn-secondary" onClick={() => setStockModal(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="admin-card table-wrap">
        <table className="data-table">
          <thead><tr><th>Item</th><th>Type</th><th>Quantity</th><th>Reorder</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className="font-medium">{item.name}</td>
                <td className="capitalize">{item.item_type.replace(/_/g, ' ')}</td>
                <td>{item.quantity} {item.unit}</td>
                <td>{item.reorder_level}</td>
                <td>{item.is_low_stock ? <span className="badge bg-red-100 text-red-700">Low</span> : <span className="badge bg-emerald-100 text-emerald-700">OK</span>}</td>
                <td className="flex gap-1">
                  <button type="button" className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => setStockModal({ id: item.id, type: 'in' })}>Stock In</button>
                  <button type="button" className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => setStockModal({ id: item.id, type: 'out' })}>Stock Out</button>
                  <button type="button" className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => setForm(item)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
