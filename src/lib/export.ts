import { toPng, toBlob } from 'html-to-image';
import { generateQrPngDataUrl, generateQrSvgString } from './qr-generator';
import { slugifyFilename } from './utils';
import type { ErrorCorrectionLevel } from '@/types';

export function triggerDownload(href: string, filename: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadCardAsPng(
  element: HTMLElement,
  name: string,
  scale: number = 3
): Promise<void> {
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: scale,
    backgroundColor: '#FFFFFF',
  });
  triggerDownload(dataUrl, `${slugifyFilename(name)}-payment-card.png`);
}

export async function downloadRawQrPng(options: {
  data: string;
  name: string;
  size?: number;
  fgColor: string;
  bgColor: string;
  errorCorrection: ErrorCorrectionLevel;
  logoDataUrl?: string | null;
}): Promise<void> {
  const dataUrl = await generateQrPngDataUrl({
    data: options.data,
    size: options.size ?? 1024,
    fgColor: options.fgColor,
    bgColor: options.bgColor,
    errorCorrection: options.errorCorrection,
    logoDataUrl: options.logoDataUrl,
    margin: 3,
  });
  triggerDownload(dataUrl, `${slugifyFilename(options.name)}-qr.png`);
}

export async function downloadRawQrSvg(options: {
  data: string;
  name: string;
  size?: number;
  fgColor: string;
  bgColor: string;
  errorCorrection: ErrorCorrectionLevel;
}): Promise<void> {
  const svgString = await generateQrSvgString({
    data: options.data,
    size: options.size ?? 512,
    fgColor: options.fgColor,
    bgColor: options.bgColor,
    errorCorrection: options.errorCorrection,
    margin: 3,
  });
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    triggerDownload(url, `${slugifyFilename(options.name)}-qr.svg`);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function shareCardImage(
  element: HTMLElement,
  metadata: { title: string; text: string; filename: string }
): Promise<'shared' | 'unsupported'> {
  if (typeof navigator === 'undefined' || !navigator.share) {
    return 'unsupported';
  }

  const blob = await toBlob(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#FFFFFF',
  });

  if (blob && typeof File !== 'undefined') {
    const file = new File([blob], `${slugifyFilename(metadata.filename)}.png`, {
      type: 'image/png',
    });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: metadata.title,
        text: metadata.text,
        files: [file],
      });
      return 'shared';
    }
  }

  await navigator.share({
    title: metadata.title,
    text: metadata.text,
  });
  return 'shared';
}
