import type { DecodedUpiResult } from '@/types';

export interface GenerateUpiParams {
  upiId: string;
  payeeName: string;
  amount?: string | number | null;
  note?: string;
  orderRef?: string;
  allowCustomerAmount?: boolean;
}

/**
 * Generates an official UPI payment URI using URLSearchParams.
 * Example: upi://pay?pa=merchant@oksbi&pn=Bhanu%20Confectionary&am=250.00&cu=INR&tn=Order%20104
 */
export function generateUpiUri({
  upiId,
  payeeName,
  amount,
  note,
  orderRef,
  allowCustomerAmount = false,
}: GenerateUpiParams): string {
  const cleanUpiId = upiId.trim();
  const cleanPayeeName = payeeName.trim();

  if (!cleanUpiId) {
    return '';
  }

  const params = new URLSearchParams();
  params.set('pa', cleanUpiId);

  if (cleanPayeeName) {
    params.set('pn', cleanPayeeName);
  }

  params.set('cu', 'INR');

  const numericAmount =
    amount !== null && amount !== undefined && amount !== ''
      ? Number(amount)
      : NaN;

  if (!allowCustomerAmount && Number.isFinite(numericAmount) && numericAmount > 0) {
    params.set('am', numericAmount.toFixed(2));
    params.set('mam', '0');
  }

  const trimmedNote = note?.trim() ?? '';
  const trimmedRef = orderRef?.trim() ?? '';

  if (trimmedNote) {
    params.set('tn', trimmedNote);
  }

  if (trimmedRef) {
    params.set('tr', trimmedRef);
  }

  return `upi://pay?${params.toString()}`;
}

/**
 * Safely parses a scanned QR string and verifies it is a valid UPI payment URI.
 */
export function parseUpiUri(raw: string): DecodedUpiResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('The QR code is empty.');
  }

  if (!trimmed.toLowerCase().startsWith('upi://pay')) {
    throw new Error(
      'This QR code does not contain a valid UPI payment link (upi://pay).'
    );
  }

  const queryIndex = trimmed.indexOf('?');
  if (queryIndex === -1) {
    throw new Error('UPI payment URI is missing query parameters.');
  }

  const queryString = trimmed.slice(queryIndex + 1);
  const params = new URLSearchParams(queryString);

  const upiId = (params.get('pa') ?? '').trim();
  if (!upiId) {
    throw new Error('UPI QR code is missing the payee UPI ID (pa parameter).');
  }

  if (!isValidUpiId(upiId)) {
    throw new Error(`Extracted UPI ID "${upiId}" does not appear to be valid.`);
  }

  const payeeName = (params.get('pn') ?? '').trim();
  const rawAmount = (params.get('am') ?? '').trim();
  const currency = (params.get('cu') ?? 'INR').trim().toUpperCase();
  const note = (params.get('tn') ?? '').trim();
  const orderRef = (params.get('tr') ?? '').trim();

  let amount = '';
  if (rawAmount) {
    const parsed = Number(rawAmount);
    if (Number.isFinite(parsed) && parsed > 0) {
      amount = parsed.toFixed(2);
    }
  }

  return {
    raw: trimmed,
    upiId,
    payeeName,
    amount,
    currency: currency || 'INR',
    note,
    orderRef,
  };
}

/**
 * Validates standard UPI Virtual Payment Address (VPA) format: handle@provider
 */
export function isValidUpiId(upiId: string): boolean {
  const trimmed = upiId.trim();
  if (!trimmed) return false;
  // Standard NPCI VPA format: 2-256 chars before @, 2-64 alphanumeric chars after @
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9._-]{1,63}$/.test(trimmed);
}

/**
 * Builds a clean WhatsApp share URL with payment request summary.
 */
export function buildWhatsAppShareUrl(params: {
  payeeName: string;
  upiId: string;
  amount: string;
  allowCustomerAmount: boolean;
  note?: string;
  upiUri: string;
  paymentLink?: string;
}): string {
  const lines: string[] = [];
  lines.push(`*Payment Request — ${params.payeeName || 'UPI Merchant'}*`);

  if (!params.allowCustomerAmount && params.amount && Number(params.amount) > 0) {
    lines.push(`Amount: ₹${Number(params.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  } else {
    lines.push('Amount: Enter any amount');
  }

  lines.push(`UPI ID: ${params.upiId}`);
  if (params.note?.trim()) {
    lines.push(`Note: ${params.note.trim()}`);
  }
  lines.push('');
  lines.push(`Pay directly using any UPI app:`);
  lines.push(params.upiUri);

  if (params.paymentLink) {
    lines.push('');
    lines.push(`Or open QR page:`);
    lines.push(params.paymentLink);
  }

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}
