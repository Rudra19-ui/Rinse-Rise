import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supportApi, type SupportTicket } from '../../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';

export function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selected, setSelected] = useState<SupportTicket | null>(null);
  const [reply, setReply] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => supportApi.list({ status: statusFilter || undefined }).then((data) => setTickets(Array.isArray(data) ? data : [])).catch(() => { toast.error('Failed to load'); setTickets([]); });

  useEffect(() => { load(); }, [statusFilter]);

  const open = async (ticketNumber: string) => {
    try { setSelected(await supportApi.get(ticketNumber)); } catch { toast.error('Failed to load ticket'); }
  };

  const sendReply = async () => {
    if (!selected || !reply.trim()) return;
    try {
      await supportApi.reply(selected.ticket_number, reply);
      toast.success('Reply sent');
      setReply('');
      open(selected.ticket_number);
      load();
    } catch { toast.error('Reply failed'); }
  };

  const escalate = async () => {
    if (!selected) return;
    try { await supportApi.escalate(selected.ticket_number); toast.success('Escalated'); open(selected.ticket_number); load(); } catch { toast.error('Failed'); }
  };

  const close = async () => {
    if (!selected) return;
    try { await supportApi.close(selected.ticket_number); toast.success('Ticket closed'); setSelected(null); load(); } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <PageHeader title="Customer Support" description="Manage support tickets and replies" />

      <div className="mb-4">
        <select className="input-field w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All tickets</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="escalated">Escalated</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="admin-card divide-y">
          {tickets.map((t) => (
            <button key={t.id} type="button" className="w-full p-4 text-left hover:bg-[#FFF5EC]/50" onClick={() => open(t.ticket_number)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{t.ticket_number}</span>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-1 text-sm font-medium">{t.subject}</p>
              <p className="text-xs text-[#1C0A00]/45">{t.customer_name} · {new Date(t.created_at).toLocaleString()}</p>
            </button>
          ))}
        </div>

        <div className="admin-card p-5">
          {!selected ? <p className="text-sm text-[#1C0A00]/45">Select a ticket</p> : (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">{selected.subject}</h3>
                <p className="text-sm text-[#1C0A00]/55">{selected.customer_name} · {selected.customer_email}</p>
                <StatusBadge status={selected.status} />
              </div>
              <p className="rounded-lg bg-[#FFF5EC] p-3 text-sm">{selected.message}</p>
              {selected.replies?.map((r, i) => (
                <div key={i} className="rounded-lg border p-3 text-sm">
                  <p className="text-xs font-semibold text-[#993C1D]">{r.author_name}</p>
                  <p>{r.message}</p>
                  <p className="mt-1 text-xs text-[#1C0A00]/35">{new Date(r.created_at).toLocaleString()}</p>
                </div>
              ))}
              {selected.status !== 'closed' && (
                <>
                  <textarea className="input-field min-h-[80px]" placeholder="Write a reply..." value={reply} onChange={(e) => setReply(e.target.value)} />
                  <div className="flex gap-2">
                    <button type="button" className="btn-primary" onClick={sendReply}>Reply</button>
                    <button type="button" className="btn-secondary" onClick={escalate}>Escalate</button>
                    <button type="button" className="btn-secondary text-red-600" onClick={close}>Close</button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
