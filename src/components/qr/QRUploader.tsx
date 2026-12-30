import { useRef, useState, type DragEvent } from 'react';
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Trash2,
  QrCode,
} from 'lucide-react';
import { readFileAsDataUrl, formatINR, cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { DecodedUpiResult } from '@/types';

export interface QRUploaderProps {
  onDecoded: (result: DecodedUpiResult) => void;
  onClear?: () => void;
  compact?: boolean;
}

type UploadStatus = 'idle' | 'decoding' | 'success' | 'error';

export function QRUploader({ onDecoded, onClear, compact = false }: QRUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [decoded, setDecoded] = useState<DecodedUpiResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const processFile = async (file: File) => {
    setStatus('decoding');
    setErrorMessage(null);
    setDecoded(null);
    setFileName(file.name);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPreviewUrl(dataUrl);

      const { decodeUpiQrFromFile } = await import('@/lib/qr-decoder');
      const result = await decodeUpiQrFromFile(file);
      setDecoded(result);
      setStatus('success');
      onDecoded(result);
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not decode this QR image. Please try another file.'
      );
    }
  };

  const handleFileChange = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    void processFile(files[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void processFile(e.dataTransfer.files[0]);
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setPreviewUrl(null);
    setFileName('');
    setDecoded(null);
    setErrorMessage(null);
    if (inputRef.current) inputRef.current.value = '';
    onClear?.();
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        className="hidden"
        onChange={(e) => handleFileChange(e.target.files)}
      />

      {status === 'idle' ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={cn(
            'group relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all duration-150 cursor-pointer focus-ring text-center',
            compact ? 'px-4 py-7' : 'px-6 py-10',
            isDragging
              ? 'border-brand bg-brand-soft'
              : 'border-subtle bg-muted/40 hover:border-brand/50 hover:bg-muted/70'
          )}
        >
          <div className="h-11 w-11 rounded-xl bg-surface border border-subtle shadow-subtle flex items-center justify-center text-secondary group-hover:text-brand group-hover:border-brand-border transition-colors mb-3">
            <Upload className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <p className="text-[14px] font-medium text-primary">Drop your UPI QR here</p>
          <p className="text-[12.5px] text-secondary mt-1">
            PNG, JPG, JPEG or WEBP · Decoded privately in your browser
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            Browse file
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-subtle bg-muted/30 p-4 space-y-3">
          <div className="flex items-start gap-3.5">
            <div className="h-16 w-16 rounded-lg border border-subtle bg-white shrink-0 overflow-hidden flex items-center justify-center">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded QR code preview"
                  className="h-full w-full object-contain p-1"
                />
              ) : (
                <QrCode className="h-6 w-6 text-secondary" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13.5px] font-medium text-primary truncate">{fileName}</p>
                {status === 'decoding' && (
                  <Badge variant="neutral">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Decoding
                  </Badge>
                )}
                {status === 'success' && (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified UPI QR
                  </Badge>
                )}
                {status === 'error' && (
                  <Badge variant="error">
                    <AlertCircle className="h-3 w-3" />
                    Failed
                  </Badge>
                )}
              </div>

              {status === 'decoding' && (
                <p className="text-[12.5px] text-secondary mt-1">
                  Scanning QR image and extracting payment details…
                </p>
              )}

              {status === 'success' && decoded && (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px]">
                  <div className="truncate">
                    <span className="text-secondary">UPI ID: </span>
                    <span className="font-medium text-primary font-mono text-[12px]">
                      {decoded.upiId}
                    </span>
                  </div>
                  {decoded.payeeName && (
                    <div className="truncate">
                      <span className="text-secondary">Payee: </span>
                      <span className="font-medium text-primary">{decoded.payeeName}</span>
                    </div>
                  )}
                  {decoded.amount && (
                    <div>
                      <span className="text-secondary">Original amount: </span>
                      <span className="font-medium text-primary tabular-nums">
                        {formatINR(decoded.amount)}
                      </span>
                    </div>
                  )}
                  {decoded.note && (
                    <div className="truncate">
                      <span className="text-secondary">Note: </span>
                      <span className="font-medium text-primary">{decoded.note}</span>
                    </div>
                  )}
                </div>
              )}

              {status === 'error' && errorMessage && (
                <p className="text-[12.5px] text-status-error mt-1.5 leading-snug">
                  {errorMessage}
                </p>
              )}

              <div className="flex items-center gap-2 mt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                  onClick={() => inputRef.current?.click()}
                >
                  Replace
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={handleReset}
                  className="text-secondary hover:text-status-error"
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
