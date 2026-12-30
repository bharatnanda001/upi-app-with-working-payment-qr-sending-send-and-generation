import QRCode from 'qrcode';
import type { ErrorCorrectionLevel } from '@/types';

export interface QRRenderOptions {
  data: string;
  size: number;
  fgColor: string;
  bgColor: string;
  errorCorrection: ErrorCorrectionLevel;
  margin?: number;
}

/**
 * Generates an SVG string of a QR code.
 */
export async function generateQrSvgString(options: QRRenderOptions): Promise<string> {
  if (!options.data) return '';
  return QRCode.toString(options.data, {
    type: 'svg',
    width: options.size,
    margin: options.margin ?? 2,
    errorCorrectionLevel: options.errorCorrection,
    color: {
      dark: options.fgColor,
      light: options.bgColor,
    },
  });
}

/**
 * Generates a high-resolution PNG Data URL of a QR code (optionally with an embedded center logo).
 */
export async function generateQrPngDataUrl(
  options: QRRenderOptions & { logoDataUrl?: string | null }
): Promise<string> {
  if (!options.data) return '';

  const effectiveErrorCorrection: ErrorCorrectionLevel = options.logoDataUrl
    ? 'H'
    : options.errorCorrection;

  const canvas = document.createElement('canvas');
  await QRCode.toCanvas(canvas, options.data, {
    width: options.size,
    margin: options.margin ?? 2,
    errorCorrectionLevel: effectiveErrorCorrection,
    color: {
      dark: options.fgColor,
      light: options.bgColor,
    },
  });

  if (options.logoDataUrl) {
    await drawCenterLogo(canvas, options.logoDataUrl, options.bgColor);
  }

  return canvas.toDataURL('image/png');
}

function drawCenterLogo(
  canvas: HTMLCanvasElement,
  logoDataUrl: string,
  bgColor: string
): Promise<void> {
  return new Promise((resolve) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resolve();
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = canvas.width;
      const logoSize = Math.round(size * 0.2);
      const pad = Math.round(logoSize * 0.18);
      const boxSize = logoSize + pad * 2;
      const x = Math.round((size - boxSize) / 2);
      const y = Math.round((size - boxSize) / 2);
      const radius = Math.round(boxSize * 0.2);

      // Clean white/background rounded plate behind logo for scan safety
      ctx.save();
      ctx.fillStyle = bgColor || '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + boxSize, y, x + boxSize, y + boxSize, radius);
      ctx.arcTo(x + boxSize, y + boxSize, x, y + boxSize, radius);
      ctx.arcTo(x, y + boxSize, x, y, radius);
      ctx.arcTo(x, y, x + boxSize, y, radius);
      ctx.closePath();
      ctx.fill();

      // Subtle border
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = Math.max(1, size * 0.004);
      ctx.stroke();

      // Clip logo inside inner rounded rect
      const lx = x + pad;
      const ly = y + pad;
      const lr = Math.round(logoSize * 0.14);
      ctx.beginPath();
      ctx.moveTo(lx + lr, ly);
      ctx.arcTo(lx + logoSize, ly, lx + logoSize, ly + logoSize, lr);
      ctx.arcTo(lx + logoSize, ly + logoSize, lx, ly + logoSize, lr);
      ctx.arcTo(lx, ly + logoSize, lx, ly, lr);
      ctx.arcTo(lx, ly, lx + logoSize, ly, lr);
      ctx.closePath();
      ctx.clip();

      // Draw aspect-ratio-safe centered image
      const ratio = Math.min(logoSize / img.width, logoSize / img.height);
      const drawW = img.width * ratio;
      const drawH = img.height * ratio;
      ctx.drawImage(
        img,
        lx + (logoSize - drawW) / 2,
        ly + (logoSize - drawH) / 2,
        drawW,
        drawH
      );
      ctx.restore();
      resolve();
    };
    img.onerror = () => resolve();
    img.src = logoDataUrl;
  });
}

/**
 * Renders a QR code directly to an existing canvas element (with optional center logo).
 */
export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  options: QRRenderOptions & { logoDataUrl?: string | null }
): Promise<void> {
  if (!options.data) return;

  const effectiveErrorCorrection: ErrorCorrectionLevel = options.logoDataUrl
    ? 'H'
    : options.errorCorrection;

  await QRCode.toCanvas(canvas, options.data, {
    width: options.size,
    margin: options.margin ?? 2,
    errorCorrectionLevel: effectiveErrorCorrection,
    color: {
      dark: options.fgColor,
      light: options.bgColor,
    },
  });

  if (options.logoDataUrl) {
    await drawCenterLogo(canvas, options.logoDataUrl, options.bgColor);
  }
}
