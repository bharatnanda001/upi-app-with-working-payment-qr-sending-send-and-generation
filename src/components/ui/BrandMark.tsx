import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'h-9 w-9 rounded-xl bg-white border border-subtle flex items-center justify-center shrink-0 overflow-hidden shadow-subtle p-0.5',
        className
      )}
    >
      <img
        src="/logo.png"
        alt="BNX-PAY"
        className="h-full w-full object-contain"
      />
    </div>
  );
}
