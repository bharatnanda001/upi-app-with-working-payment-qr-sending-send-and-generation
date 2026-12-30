import { useRef } from 'react';
import { ImagePlus, Trash2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { validateImageFile } from '@/lib/validation';
import { readFileAsDataUrl } from '@/lib/utils';
import { useAppStore } from '@/store/app-store';

export interface LogoUploaderProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label?: string;
}

export function LogoUploader({
  value,
  onChange,
  label = 'Business logo',
}: LogoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const addToast = useAppStore((s) => s.addToast);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      addToast({ title: 'Invalid logo image', description: error, variant: 'error' });
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onChange(dataUrl);
    } catch {
      addToast({ title: 'Could not read logo file', variant: 'error' });
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-[13px] font-medium text-primary leading-none">{label}</label>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <div className="flex items-center gap-3.5 rounded-xl border border-subtle bg-muted/30 p-3">
        <div className="h-12 w-12 rounded-lg border border-subtle bg-white flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img src={value} alt="Business logo preview" className="h-full w-full object-contain p-1" />
          ) : (
            <ImagePlus className="h-5 w-5 text-secondary" strokeWidth={1.7} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-primary">
            {value ? 'Logo uploaded' : 'Add your business logo'}
          </p>
          <p className="text-[12px] text-secondary mt-0.5">
            Square PNG or JPG works best · Stored locally
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={value ? <RefreshCw className="h-3.5 w-3.5" /> : <ImagePlus className="h-3.5 w-3.5" />}
            onClick={() => inputRef.current?.click()}
          >
            {value ? 'Change' : 'Upload'}
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove logo"
              onClick={() => onChange(null)}
              className="h-8 w-8 text-secondary hover:text-status-error"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
