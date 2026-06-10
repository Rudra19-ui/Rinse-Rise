import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accent?: 'orange' | 'green' | 'blue' | 'red' | 'amber';
}

const accents = {
  orange: 'bg-[#FFF5EC] text-[#FF6B35]',
  green: 'bg-emerald-50 text-emerald-600',
  blue: 'bg-sky-50 text-sky-600',
  red: 'bg-red-50 text-red-600',
  amber: 'bg-amber-50 text-amber-600',
};

export function StatCard({ title, value, subtitle, icon: Icon, accent = 'orange' }: StatCardProps) {
  return (
    <div className="admin-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#1C0A00]/55">{title}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[#1C0A00]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#1C0A00]/45">{subtitle}</p>}
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accents[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
