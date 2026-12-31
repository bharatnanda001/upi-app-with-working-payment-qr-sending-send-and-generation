import { useMemo, useState } from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { QRCanvas } from '@/components/qr/QRCanvas';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { resolveShortPaymentLink } from '@/lib/short-link';
import { formatINR } from '@/lib/utils';

export function PayLink() {
  const { code = '' } = useParams();
  const location = useLocation();
  const [copiedId, setCopiedId] = useState(false);

  const resolved = useMemo(
    () => resolveShortPaymentLink(code, location.hash),
    [code, location.hash]
  );

  const handleCopyUpi = async () => {
    if (!resolved) return;
    try {
      await navigator.clipboard.writeText(resolved.upiId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = resolved.upiId;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    }
  };

  if (!resolved) {
    return (
      <div className="min-h-[100dvh] bg-canvas text-primary flex items-center justify-center p-5">
        <div className="w-full max-w-[380px] rounded-3xl border border-subtle bg-surface p-7 text-center shadow-card space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-red-500/10 text-status-error mx-auto flex items-center justify-center">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[18px] font-bold text-primary">Invalid payment link</h1>
            <p className="text-[13.5px] text-secondary mt-1.5 leading-relaxed">
              This short payment link is incomplete or could not be verified. Ask the merchant for
              a fresh link.
            </p>
          </div>
          <Link to="/" className="inline-block w-full">
            <Button
              variant="primary"
              size="lg"
              className="w-full h-11 rounded-xl"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Open BNX-PAY
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const numericAmount = Number(resolved.amount);
  const hasAmount = Number.isFinite(numericAmount) && numericAmount > 0;

  return (
    <div className="min-h-[100dvh] bg-canvas text-primary flex flex-col items-center justify-center p-4 pt-safe pb-safe">
      <div className="w-full max-w-[390px] space-y-4">
        {/* Compact Brand Header */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <BrandMark className="h-8 w-8 rounded-xl" />
            <div className="leading-tight">
              <p className="text-[14px] font-bold tracking-[-0.02em] text-primary">BNX-PAY</p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.06em] text-secondary">
                Payment Demand
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-brand-soft px-2.5 py-1 text-[11px] font-mono font-medium text-brand">
            <ShieldCheck className="h-3.5 w-3.5" />
            #{resolved.code}
          </span>
        </div>

        {/* Clean Customer Payment Card */}
        <div className="rounded-3xl bg-white text-[#111827] border border-[#E2E8F0] shadow-standee overflow-hidden">
          <div className="h-1.5 w-full bg-[#087F5B]" />

          <div className="px-6 py-6 flex flex-col items-center text-center">
            <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#111827] leading-tight">
              {resolved.payeeName}
            </h1>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#64748B] mt-1">
              Accepting UPI Payments
            </p>

            {hasAmount && (
              <p className="text-[36px] font-bold tracking-[-0.03em] text-[#111827] tabular-nums leading-none mt-4 mb-3">
                {formatINR(numericAmount)}
              </p>
            )}

            <div className="rounded-2xl p-2.5 border border-[#E2E8F0] mt-2 bg-white">
              <QRCanvas
                value={resolved.upiUri}
                size={188}
                fgColor="#111827"
                bgColor="#FFFFFF"
                errorCorrection="M"
                margin={1}
              />
            </div>

            <button
              type="button"
              onClick={handleCopyUpi}
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-[12.5px] font-medium text-[#334155] bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>{resolved.upiId}</span>
              {copiedId ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#64748B]" />
              )}
            </button>

            {resolved.note && (
              <p className="text-[12.5px] text-[#64748B] mt-2.5 max-w-[280px]">
                {resolved.note}
              </p>
            )}

            <p className="text-[11.5px] text-[#94A3B8] mt-3">
              Tap below or scan with any UPI app to pay
            </p>
          </div>

          <div className="border-t border-[#F1F5F9] bg-[#F8FAFC] px-4 py-2 text-center">
            <p className="text-[10.5px] text-[#64748B] font-medium">
              Powered by <span className="text-[#111827] font-semibold">BNX-PAY</span>
            </p>
          </div>
        </div>

        {/* Explicit user-initiated UPI App Launch button */}
        <a
          href={resolved.upiUri}
          className="w-full h-[52px] rounded-2xl bg-brand hover:bg-brand-hover text-white font-semibold text-[15.5px] flex items-center justify-center gap-2 shadow-card active:scale-[0.98] transition-all focus-ring"
        >
          <span>Pay with UPI App</span>
          <ExternalLink className="h-4 w-4" />
        </a>

        <p className="text-[11px] text-secondary text-center">
          This page opens your installed UPI app to complete payment. BNX-PAY never asks for PIN
          or OTP.
        </p>
      </div>
    </div>
  );
}
