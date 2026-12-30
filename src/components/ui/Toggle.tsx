import { cn } from '@/lib/utils';

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  id?: string;
}

export function Toggle({ checked, onChange, label, description, disabled, id }: ToggleProps) {
  const controlId = id ?? (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);

  return (
    <label
      htmlFor={controlId}
      className={cn(
        'flex items-center justify-between gap-4 py-1.5 cursor-pointer select-none',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <span className="block text-[13.5px] font-medium text-primary leading-snug">
              {label}
            </span>
          )}
          {description && (
            <span className="block text-[12px] text-secondary leading-snug mt-0.5">
              {description}
            </span>
          )}
        </div>
      )}
      <button
        id={controlId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          'relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full border transition-colors duration-150 focus-ring',
          checked
            ? 'bg-brand border-brand'
            : 'bg-muted border-subtle'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-150',
            checked ? 'translate-x-[20px]' : 'translate-x-[2px]'
          )}
        />
      </button>
    </label>
  );
}
