import { BrowserQRCodeReader } from '@zxing/browser';
import { parseUpiUri } from './upi';
import { validateImageFile } from './validation';
import type { DecodedUpiResult } from '@/types';

/**
 * Decodes a QR code image file completely client-side using @zxing/browser.
 * Includes a multi-pass image scaling fallback for dense or low-contrast screenshots.
 */
export async function decodeUpiQrFromFile(file: File): Promise<DecodedUpiResult> {
  const fileError = validateImageFile(file);
  if (fileError) {
    throw new Error(fileError);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const rawText = await decodeQrFromImageUrl(objectUrl);
    return parseUpiUri(rawText);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function decodeQrFromImageUrl(imageUrl: string): Promise<string> {
  const reader = new BrowserQRCodeReader();

  // Attempt 1: direct decode from image URL
  try {
    const result = await reader.decodeFromImageUrl(imageUrl);
    const text = result.getText();
    if (text) return text;
  } catch {
    // Fall through to canvas preprocessing attempts
  }

  // Load image into HTMLImageElement for scaled/contrasted retries
  const img = await loadImage(imageUrl);
  const scales = [1, 1.5, 0.75];

  for (const scale of scales) {
    const canvas = document.createElement('canvas');
    const targetW = Math.max(200, Math.min(2000, Math.round(img.width * scale)));
    const targetH = Math.max(200, Math.min(2000, Math.round(img.height * scale)));
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    // Paint solid white background (handles transparent PNG QR codes)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    try {
      const result = reader.decodeFromCanvas(canvas);
      const text = result.getText();
      if (text) return text;
    } catch {
      // Try next scale
    }
  }

  throw new Error(
    'No QR code could be detected in this image. Please upload a clearer, uncropped QR image.'
  );
}

/**
 * Verifies that a rendered QR canvas can actually be decoded back to the expected text.
 */
export function verifyQrCanvasReadability(
  canvas: HTMLCanvasElement,
  expectedUri: string
): boolean {
  try {
    const reader = new BrowserQRCodeReader();
    const result = reader.decodeFromCanvas(canvas);
    return result.getText() === expectedUri;
  } catch {
    return false;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load the selected image.'));
    img.src = src;
  });
}
