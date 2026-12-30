import { useEffect, useRef, useState } from 'react';
import { renderQrToCanvas } from '@/lib/qr-generator';
import { verifyQrCanvasReadability } from '@/lib/qr-decoder';
import type { ErrorCorrectionLevel } from '@/types';
import { cn } from '@/lib/utils';

export interface QRCanvasProps {
  value: string;
  size: number;
  fgColor: string;
  bgColor: string;
  errorCorrection: ErrorCorrectionLevel;
  logoDataUrl?: string | null;
  className?: string;
  margin?: number;
  onScanabilityChange?: (scannable: boolean) => void;
}

export function QRCanvas({
  value,
  size,
  fgColor,
  bgColor,
  errorCorrection,
  logoDataUrl,
  className,
  margin = 2,
  onScanabilityChange,
}: QRCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value) return;

    let cancelled = false;
    setRenderError(false);

    // Render at crisp pixel density for retina displays
    const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
    const renderSize = Math.round(size * dpr);

    renderQrToCanvas(canvas, {
      data: value,
      size: renderSize,
      fgColor,
      bgColor,
      errorCorrection,
      logoDataUrl,
      margin,
    })
      .then(() => {
        if (cancelled) return;
        if (onScanabilityChange && canvas) {
          const ok = verifyQrCanvasReadability(canvas, value);
          onScanabilityChange(ok);
        }
      })
      .catch(() => {
        if (!cancelled) setRenderError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [value, size, fgColor, bgColor, errorCorrection, logoDataUrl, margin, onScanabilityChange]);

  if (renderError) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-lg border border-dashed border-status-error/40 bg-red-50 dark:bg-red-950/20 text-[12px] text-status-error text-center p-4',
          className
        )}
        style={{ width: size, height: size }}
      >
        Unable to render QR code for the provided input.
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={cn('block rounded-md', className)}
      aria-label="Generated UPI Payment QR Code"
    />
  );
}
