import { cn } from '@/lib/utils';

const FG_PRESETS = [
  { label: 'Obsidian', hex: '#111827' },
  { label: 'Emerald', hex: '#087F5B' },
  { label: 'Navy', hex: '#0F172A' },
  { label: 'Indigo', hex: '#1E3A8A' },
  { label: 'Slate', hex: '#334155' },
];

const BG_PRESETS = [
  { label: 'White', hex: '#FFFFFF' },
  { label: 'Soft Gray', hex: '#F8FAFC' },
  { label: 'Mint Tint', hex: '#ECFDF5' },
  { label: 'Warm Paper', hex: '#FAFAF9' },
];

export interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  presets: 'fg' | 'bg';
}

export function ColorPicker({ label, value, onChange, presets }: ColorPickerProps) {
  const list = presets === 'fg' ? FG_PRESETS : BG_PRESETS;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-primary">{label}</span>
        <span className="font-mono text-[11.5px] text-secondary uppercase">{value}</span>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {list.map((swatch) => {
          const active = value.toLowerCase() === swatch.hex.toLowerCase();
          return (
            <button
              key={swatch.hex}
              type="button"
              onClick={() => onChange(swatch.hex)}
              title={swatch.label}
              aria-label={`${label}: ${swatch.label}`}
              className={cn(
                'h-7 w-7 rounded-full border transition-transform duration-150 focus-ring',
                active
                  ? 'ring-2 ring-brand ring-offset-2 ring-offset-surface scale-105 border-subtle'
                  : 'border-subtle hover:scale-105'
              )}
              style={{ backgroundColor: swatch.hex }}
            />
          );
        })}

        <label
          title="Custom color"
          className="relative h-7 w-7 rounded-full border border-dashed border-secondary/50 hover:border-brand flex items-center justify-center cursor-pointer overflow-hidden focus-within:ring-2 focus-within:ring-brand/40"
        >
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
            aria-label={`Custom ${label.toLowerCase()}`}
          />
          <span
            className="h-4 w-4 rounded-full border border-subtle"
            style={{ backgroundColor: value }}
          />
        </label>
      </div>
    </div>
  );
}
