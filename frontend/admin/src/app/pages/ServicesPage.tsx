import { useEffect, useState } from 'react';
import { Plus, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { servicesApi, type Service } from '../../api/client';
import { PageHeader } from '../components/PageHeader';

const SERVICE_TYPES = [
  { value: 'wash_fold', label: 'Wash & Fold' },
  { value: 'wash_iron', label: 'Wash & Iron' },
  { value: 'dry_cleaning', label: 'Dry Cleaning' },
  { value: 'express', label: 'Express Service' },
  { value: 'premium', label: 'Premium Cleaning' },
];

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [editing, setEditing] = useState<Partial<Service> | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => servicesApi.list().then((data) => setServices(Array.isArray(data) ? data : [])).catch(() => { toast.error('Failed to load'); setServices([]); });

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing?.name || !editing.service_type) return toast.error('Name and type required');
    try {
      const data = {
        name: editing.name,
        slug: editing.slug || editing.name.toLowerCase().replace(/\s+/g, '-'),
        service_type: editing.service_type,
        description: editing.description || '',
        price_per_kg: editing.price_per_kg || '50',
        price_per_item: editing.price_per_item || '0',
        estimated_hours: editing.estimated_hours || 48,
        is_active: editing.is_active ?? true,
      };
      if (editing.id) await servicesApi.update(editing.id, data);
      else await servicesApi.create(data);
      toast.success('Service saved');
      setShowForm(false);
      setEditing(null);
      load();
    } catch { toast.error('Save failed'); }
  };

  const toggleActive = async (s: Service) => {
    try {
      await servicesApi.update(s.id, { is_active: !s.is_active });
      load();
    } catch { toast.error('Update failed'); }
  };

  return (
    <div>
      <PageHeader
        title="Service Management"
        description="Manage laundry services and pricing"
        actions={<button type="button" className="btn-primary" onClick={() => { setEditing({}); setShowForm(true); }}><Plus className="h-4 w-4" /> Add Service</button>}
      />

      {showForm && (
        <div className="admin-card mb-6 space-y-3 p-5">
          <h3 className="font-semibold">{editing?.id ? 'Edit' : 'New'} Service</h3>
          <input className="input-field" placeholder="Name" value={editing?.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          <select className="input-field" value={editing?.service_type || ''} onChange={(e) => setEditing({ ...editing, service_type: e.target.value })}>
            <option value="">Select type</option>
            {SERVICE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <textarea className="input-field" placeholder="Description" value={editing?.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field" placeholder="Price/kg" value={editing?.price_per_kg || ''} onChange={(e) => setEditing({ ...editing, price_per_kg: e.target.value })} />
            <input className="input-field" placeholder="Price/item" value={editing?.price_per_item || ''} onChange={(e) => setEditing({ ...editing, price_per_item: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-primary" onClick={save}>Save</button>
            <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div key={s.id} className={`admin-card p-5 ${!s.is_active ? 'opacity-60' : ''}`}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{s.name}</h3>
                <p className="text-xs text-[#1C0A00]/45">{s.service_type.replace(/_/g, ' ')}</p>
              </div>
              <button type="button" onClick={() => { setEditing(s); setShowForm(true); }}><Pencil className="h-4 w-4 text-[#1C0A00]/45" /></button>
            </div>
            <p className="mt-2 text-sm text-[#1C0A00]/55">{s.description || 'No description'}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-lg font-bold text-[#993C1D]">₹{s.price_per_kg}/kg</span>
              <button type="button" className={`badge ${s.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`} onClick={() => toggleActive(s)}>
                {s.is_active ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
