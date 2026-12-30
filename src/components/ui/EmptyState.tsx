import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6 rounded-xl border border-dashed border-subtle bg-surface/50',
        className
      )}
    >
      <div className="h-11 w-11 rounded-xl bg-muted border border-subtle flex items-center justify-center text-secondary mb-3.5">
        {icon}
      </div>
      <h3 className="text-[15px] font-semibold text-primary tracking-[-0.01em]">{title}</h3>
      <p className="text-[13px] text-secondary mt-1 max-w-sm leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
