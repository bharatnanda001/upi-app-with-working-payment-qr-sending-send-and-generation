import { cn } from '@/lib/utils';

const QUICK_AMOUNTS = [50, 100, 200, 500, 1000];

export interface AmountInputProps {
  value: string;
  onChange: (value: string) => void;
  allowCustomerAmount: boolean;
  onAllowCustomerAmountChange: (allow: boolean) => void;
  error?: string | null;
}

export function AmountInput({
  value,
  onChange,
  allowCustomerAmount,
  onAllowCustomerAmountChange,
  error,
}: AmountInputProps) {
  const numeric = Number(value);

  const handleInputChange = (raw: string) => {
    // Allow empty, digits, and single decimal point with up to 2 decimals
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;
    onChange(cleaned);
  };

  return (
    <div className="space-y-4">
      <div
        className={cn(
          'relative rounded-xl border bg-surface px-4 py-4 transition-all duration-150',
          allowCustomerAmount
            ? 'border-subtle opacity-60 bg-muted/40'
            : error
              ? 'border-status-error'
              : 'border-subtle focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20'
        )}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-[28px] sm:text-[32px] font-semibold text-secondary select-none leading-none">
            ₹
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={allowCustomerAmount ? '' : value}
            onChange={(e) => handleInputChange(e.target.value)}
            disabled={allowCustomerAmount}
            placeholder={allowCustomerAmount ? 'Customer enters amount' : '0.00'}
            aria-label="Payment amount in INR"
            className={cn(
              'w-full bg-transparent text-[34px] sm:text-[42px] font-bold tracking-[-0.03em] text-primary tabular-nums leading-none',
              'placeholder:text-secondary/40 focus:outline-none disabled:cursor-not-allowed',
              allowCustomerAmount && 'text-[18px] sm:text-[20px] font-medium tracking-normal'
            )}
          />
        </div>
      </div>

      {error && <p className="text-[12px] text-status-error -mt-2">{error}</p>}

      {/* Quick amount preset buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {QUICK_AMOUNTS.map((preset) => {
          const isSelected = !allowCustomerAmount && Number.isFinite(numeric) && numeric === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => {
                if (allowCustomerAmount) onAllowCustomerAmountChange(false);
                onChange(String(preset));
              }}
              className={cn(
                'h-8 px-3.5 rounded-full text-[13px] font-medium tabular-nums border transition-all duration-150 focus-ring',
                isSelected
                  ? 'bg-brand text-white border-brand shadow-subtle'
                  : 'bg-surface text-primary border-subtle hover:border-brand/50 hover:bg-brand-soft'
              )}
            >
              ₹{preset.toLocaleString('en-IN')}
            </button>
          );
        })}
      </div>

      {/* Let customer enter amount checkbox */}
      <div className="pt-1">
        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={allowCustomerAmount}
            onChange={(e) => onAllowCustomerAmountChange(e.target.checked)}
            className="h-4 w-4 rounded border-subtle accent-[#087F5B] cursor-pointer focus-ring"
          />
          <span className="text-[13.5px] font-medium text-primary">
            Let customer enter amount
          </span>
        </label>
        <p className="text-[12px] text-secondary mt-1 pl-[26px]">
          {allowCustomerAmount
            ? 'No fixed amount will be encoded. Customers enter the amount inside their UPI app.'
            : 'The amount will be prefilled when your customer scans the QR.'}
        </p>
      </div>
    </div>
  );
}
