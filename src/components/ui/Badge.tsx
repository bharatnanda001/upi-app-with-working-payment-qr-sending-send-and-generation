import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'error';

const variants: Record<BadgeVariant, string> = {
  neutral: 'bg-muted text-secondary border-subtle',
  brand: 'bg-brand-soft text-brand border-brand-border',
  success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25',
  error: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/25',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium leading-tight whitespace-nowrap',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
