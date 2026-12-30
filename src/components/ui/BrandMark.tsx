import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'h-8 w-8 rounded-lg bg-brand flex items-center justify-center text-white shrink-0 shadow-subtle',
        className
      )}
      aria-hidden="true"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2.2" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2.2" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2.2" />
        <rect x="14" y="14" width="3" height="3" rx="0.6" fill="currentColor" />
        <rect x="18" y="18" width="3" height="3" rx="0.6" fill="currentColor" />
        <rect x="18" y="14" width="3" height="3" rx="0.6" fill="currentColor" fillOpacity="0.6" />
        <rect x="14" y="18" width="3" height="3" rx="0.6" fill="currentColor" fillOpacity="0.6" />
      </svg>
    </div>
  );
}
