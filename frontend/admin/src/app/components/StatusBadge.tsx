const statusColors: Record<string, string> = {
  placed: 'bg-amber-100 text-amber-800',
  pickup_assigned: 'bg-sky-100 text-sky-800',
  picked_up: 'bg-indigo-100 text-indigo-800',
  washing: 'bg-blue-100 text-blue-800',
  dry_cleaning: 'bg-violet-100 text-violet-800',
  ironing: 'bg-purple-100 text-purple-800',
  quality_check: 'bg-fuchsia-100 text-fuchsia-800',
  ready_for_delivery: 'bg-teal-100 text-teal-800',
  out_for_delivery: 'bg-cyan-100 text-cyan-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
  completed: 'bg-emerald-100 text-emerald-800',
  pending: 'bg-amber-100 text-amber-800',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-gray-100 text-gray-700',
  open: 'bg-amber-100 text-amber-800',
  in_progress: 'bg-blue-100 text-blue-800',
  escalated: 'bg-red-100 text-red-800',
  closed: 'bg-gray-100 text-gray-700',
};

export function StatusBadge({ status }: { status: string }) {
  const label = status.replace(/_/g, ' ');
  return (
    <span className={`badge capitalize ${statusColors[status] || 'bg-gray-100 text-gray-700'}`}>
      {label}
    </span>
  );
}
