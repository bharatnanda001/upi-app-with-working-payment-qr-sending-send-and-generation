import { generateUpiUri, isValidUpiId } from './upi';

const BASE62_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const STORAGE_KEY = 'bnx-pay-short-links-v1';

export interface ShortLinkPayload {
  pa: string; // UPI ID
  pn: string; // Payee Name
  am?: string; // Amount
  tn?: string; // Note
  tr?: string; // Order ref
}

export interface ResolvedShortLink {
  code: string;
  upiId: string;
  payeeName: string;
  amount: string;
  note: string;
  orderRef: string;
  upiUri: string;
  hashVerified: boolean;
}

/**
 * Computes a deterministic 32-bit FNV-1a hash of the input string.
 */
function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Encodes an unsigned integer into Base62.
 */
function toBase62(num: number): string {
  if (num === 0) return '0';
  let value = num >>> 0;
  let result = '';
  while (value > 0) {
    result = BASE62_ALPHABET[value % 62] + result;
    value = Math.floor(value / 62);
  }
  return result;
}

/**
 * Generates a deterministic 7-character Base62 short hash code from a UPI URI.
 * Uses dual FNV-1a seeds to reduce collision probability in a compact code.
 */
export function generateShortCode(upiUri: string): string {
  const h1 = fnv1a32(upiUri);
  const h2 = fnv1a32(`bnx:${upiUri}`);
  const combined = `${toBase62(h1)}${toBase62(h2)}`;
  return combined.slice(0, 7).padEnd(7, '0');
}

/**
 * Encodes payment payload into a URL-safe Base64 string (supports Unicode/UTF-8).
 */
function encodeBase64Url(obj: ShortLinkPayload): string {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes a URL-safe Base64 string back into a ShortLinkPayload.
 */
function decodeBase64Url(encoded: string): ShortLinkPayload | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<ShortLinkPayload>;
    if (!parsed || typeof parsed.pa !== 'string') return null;
    return {
      pa: parsed.pa,
      pn: typeof parsed.pn === 'string' ? parsed.pn : '',
      am: typeof parsed.am === 'string' ? parsed.am : undefined,
      tn: typeof parsed.tn === 'string' ? parsed.tn : undefined,
      tr: typeof parsed.tr === 'string' ? parsed.tr : undefined,
    };
  } catch {
    return null;
  }
}

function saveLocalShortMap(code: string, payload: ShortLinkPayload): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const map: Record<string, ShortLinkPayload> = raw ? JSON.parse(raw) : {};
    map[code] = payload;
    // Keep the most recent 100 entries
    const keys = Object.keys(map);
    if (keys.length > 100) {
      delete map[keys[0]];
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalShortMap(code: string): ShortLinkPayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const map: Record<string, ShortLinkPayload> = JSON.parse(raw);
    return map[code] ?? null;
  } catch {
    return null;
  }
}

/**
 * Creates a shortened, hashed HTTPS payment link pointing to /p/<code>#<payload>.
 * Works across any device without requiring a backend database.
 */
export function createShortPaymentLink(input: {
  upiId: string;
  payeeName: string;
  amount?: string;
  note?: string;
  orderRef?: string;
  upiUri: string;
}): { code: string; shortPath: string; url: string } {
  const code = generateShortCode(input.upiUri);
  const payload: ShortLinkPayload = {
    pa: input.upiId.trim(),
    pn: input.payeeName.trim(),
  };

  const amt = input.amount ? Number(input.amount) : NaN;
  if (Number.isFinite(amt) && amt > 0) {
    payload.am = amt.toFixed(2);
  }
  if (input.note?.trim()) payload.tn = input.note.trim();
  if (input.orderRef?.trim()) payload.tr = input.orderRef.trim();

  saveLocalShortMap(code, payload);

  const encoded = encodeBase64Url(payload);
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://bnx-pay.vercel.app';
  const shortPath = `/p/${code}`;
  const url = `${origin}${shortPath}#${encoded}`;

  return { code, shortPath, url };
}

/**
 * Resolves a short payment link from the URL code and optional hash fragment.
 */
export function resolveShortPaymentLink(
  code: string,
  hashFragment: string
): ResolvedShortLink | null {
  const cleanHash = hashFragment.replace(/^#/, '').trim();
  const payload = cleanHash ? decodeBase64Url(cleanHash) : readLocalShortMap(code);

  if (!payload || !isValidUpiId(payload.pa)) {
    return null;
  }

  const upiUri = generateUpiUri({
    upiId: payload.pa,
    payeeName: payload.pn,
    amount: payload.am,
    note: payload.tn,
    orderRef: payload.tr,
    allowCustomerAmount: false,
  });

  if (!upiUri) return null;

  const expectedCode = generateShortCode(upiUri);

  return {
    code,
    upiId: payload.pa,
    payeeName: payload.pn || 'UPI Merchant',
    amount: payload.am || '',
    note: payload.tn || '',
    orderRef: payload.tr || '',
    upiUri,
    hashVerified: expectedCode === code,
  };
}
