import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { servicesApi, type BusinessSettings } from '../../api/client';
import { PageHeader } from '../components/PageHeader';

export function SettingsPage() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    servicesApi.settings().then(setSettings).catch(() => toast.error('Failed to load settings'));
  }, []);

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await servicesApi.updateSettings(settings);
      toast.success('Settings saved');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  if (!settings) return <div className="flex h-64 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#FF6B35] border-t-transparent" /></div>;

  const field = (key: keyof BusinessSettings, label: string, type = 'text') => (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      <input
        type={type}
        className="input-field"
        value={String(settings[key] ?? '')}
        onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
      />
    </div>
  );

  return (
    <div>
      <PageHeader title="Settings" description="Business information, pricing, and operating hours" actions={<button type="button" className="btn-primary" onClick={save} disabled={saving}><Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}</button>} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="admin-card space-y-4 p-6">
          <h2 className="font-semibold">Business Information</h2>
          {field('business_name', 'Business Name')}
          {field('tagline', 'Tagline')}
          {field('email', 'Email', 'email')}
          {field('phone', 'Phone')}
          <div>
            <label className="mb-1.5 block text-sm font-medium">Address</label>
            <textarea className="input-field min-h-[80px]" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
          </div>
          {field('gst_number', 'GST Number')}
        </div>

        <div className="admin-card space-y-4 p-6">
          <h2 className="font-semibold">Pricing & Delivery</h2>
          {field('tax_rate', 'Tax Rate (%)', 'number')}
          {field('pickup_fee', 'Pickup Fee (₹)', 'number')}
          {field('delivery_fee', 'Delivery Fee (₹)', 'number')}
          {field('free_delivery_threshold', 'Free Delivery Threshold (₹)', 'number')}
          <div className="grid grid-cols-2 gap-3">
            {field('operating_hours_start', 'Opens', 'time')}
            {field('operating_hours_end', 'Closes', 'time')}
          </div>
        </div>
      </div>
    </div>
  );
}
