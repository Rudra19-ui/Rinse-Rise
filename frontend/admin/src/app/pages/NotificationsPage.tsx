import { useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { notificationsApi } from '../../api/client';
import { PageHeader } from '../components/PageHeader';

const TYPES = [
  { value: 'promotional', label: 'Promotional' },
  { value: 'service_update', label: 'Service Update' },
  { value: 'maintenance', label: 'Maintenance Alert' },
  { value: 'offer', label: 'Offer' },
  { value: 'system', label: 'System' },
];

export function NotificationsPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('promotional');
  const [broadcast, setBroadcast] = useState(true);
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!title || !message) return toast.error('Title and message required');
    setSending(true);
    try {
      await notificationsApi.send({ title, message, notification_type: type, broadcast });
      toast.success('Notification sent to customers');
      setTitle('');
      setMessage('');
    } catch { toast.error('Failed to send'); }
    finally { setSending(false); }
  };

  return (
    <div>
      <PageHeader title="Notification Center" description="Send push notifications to customer app" />

      <div className="admin-card max-w-2xl space-y-4 p-6">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Notification Type</label>
          <select className="input-field" value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Title</label>
          <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Notification title" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Message</label>
          <textarea className="input-field min-h-[120px]" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your message..." />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={broadcast} onChange={(e) => setBroadcast(e.target.checked)} />
          Broadcast to all customers
        </label>
        <button type="button" className="btn-primary" onClick={send} disabled={sending}>
          <Send className="h-4 w-4" /> {sending ? 'Sending...' : 'Send Notification'}
        </button>
      </div>
    </div>
  );
}
