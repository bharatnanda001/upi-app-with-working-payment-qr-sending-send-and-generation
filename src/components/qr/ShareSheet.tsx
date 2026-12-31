import { useMemo, useState } from 'react';
import {
  Share2,
  MessageCircle,
  Download,
  Copy,
  Link2,
  Check,
  Hash,
} from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { generateQrPngDataUrl } from '@/lib/qr-generator';
import { buildWhatsAppShareUrl } from '@/lib/upi';
import { createShortPaymentLink } from '@/lib/short-link';
import { downloadCardAsPng, triggerDownload } from '@/lib/export';
import { formatINR, slugifyFilename } from '@/lib/utils';
import { triggerHaptic } from '@/lib/haptics';
import { useAppStore } from '@/store/app-store';
import type { QRConfig } from '@/types';

export interface ShareSheetProps {
  open: boolean;
  onClose: () => void;
  config: QRConfig;
  upiUri: string;
  cardElement: HTMLElement | null;
}

export function ShareSheet({
  open,
  onClose,
  config,
  upiUri,
  cardElement,
}: ShareSheetProps) {
  const addToast = useAppStore((s) => s.addToast);
  const exportScale = useAppStore((s) => s.settings.defaultExportScale);

  const [copiedId, setCopiedId] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);
  const [busy, setBusy] = useState(false);

  const displayName = config.payeeName.trim() || 'UPI Merchant';
  const numericAmount = Number(config.amount);
  const hasFixedAmount =
    config.amount !== '' && Number.isFinite(numericAmount) && numericAmount > 0;

  const shortLink = useMemo(() => {
    if (!upiUri) return { code: '', shortPath: '', url: '' };
    return createShortPaymentLink({
      upiId: config.upiId,
      payeeName: displayName,
      amount: config.amount,
      note: config.note,
      orderRef: config.orderRef,
      upiUri,
    });
  }, [upiUri, config.upiId, displayName, config.amount, config.note, config.orderRef]);

  const summaryText = hasFixedAmount
    ? `Pay ${formatINR(numericAmount)} to ${displayName} (${config.upiId})\n${shortLink.url || upiUri}`
    : `Pay ${displayName} (${config.upiId}) via UPI\n${shortLink.url || upiUri}`;

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    triggerHaptic(10);
    setBusy(true);
    try {
      const dataUrl = await generateQrPngDataUrl({
        data: upiUri,
        size: 1024,
        fgColor: config.appearance.fgColor,
        bgColor: config.appearance.bgColor,
        errorCorrection: config.appearance.errorCorrection,
        logoDataUrl: config.display.embedLogo ? config.logoDataUrl : null,
        margin: 3,
      });

      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `${slugifyFilename(displayName)}-upi-qr.png`, {
        type: 'image/png',
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `UPI Payment — ${displayName}`,
          text: summaryText,
          files: [file],
        });
        onClose();
        return;
      }

      await navigator.share({
        title: `UPI Payment — ${displayName}`,
        text: summaryText,
      });
      onClose();
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      try {
        await navigator.share({
          title: `UPI Payment — ${displayName}`,
          text: summaryText,
        });
        onClose();
      } catch {
        addToast({
          title: 'Use WhatsApp, Download, or Copy below',
          description: 'Your browser blocked direct image sharing.',
          variant: 'info',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleWhatsApp = () => {
    triggerHaptic(10);
    const url = buildWhatsAppShareUrl({
      payeeName: displayName,
      upiId: config.upiId,
      amount: config.amount,
      allowCustomerAmount: false,
      note: config.note,
      upiUri,
      paymentLink: shortLink.url,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const handleDownloadCard = async () => {
    triggerHaptic(10);
    setBusy(true);
    try {
      if (cardElement) {
        await downloadCardAsPng(cardElement, displayName, exportScale);
      } else {
        const dataUrl = await generateQrPngDataUrl({
          data: upiUri,
          size: 1024,
          fgColor: config.appearance.fgColor,
          bgColor: config.appearance.bgColor,
          errorCorrection: config.appearance.errorCorrection,
          logoDataUrl: config.display.embedLogo ? config.logoDataUrl : null,
          margin: 3,
        });
        triggerDownload(dataUrl, `${slugifyFilename(displayName)}-upi-qr.png`);
      }
      addToast({ title: 'QR image downloaded', variant: 'success' });
      onClose();
    } catch {
      try {
        const dataUrl = await generateQrPngDataUrl({
          data: upiUri,
          size: 1024,
          fgColor: config.appearance.fgColor,
          bgColor: config.appearance.bgColor,
          errorCorrection: config.appearance.errorCorrection,
          logoDataUrl: config.display.embedLogo ? config.logoDataUrl : null,
          margin: 3,
        });
        triggerDownload(dataUrl, `${slugifyFilename(displayName)}-upi-qr.png`);
        addToast({ title: 'QR image downloaded', variant: 'success' });
        onClose();
      } catch {
        addToast({ title: 'Could not download QR image', variant: 'error' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async (text: string, kind: 'id' | 'uri') => {
    triggerHaptic(8);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      if (kind === 'id') {
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 1800);
        addToast({ title: 'UPI ID copied', variant: 'success' });
      } else {
        setCopiedUri(true);
        setTimeout(() => setCopiedUri(false), 1800);
        addToast({
          title: 'Short payment link copied',
          description: shortLink.shortPath,
          variant: 'success',
        });
      }
    } catch {
      addToast({ title: 'Could not copy', variant: 'error' });
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Share Payment QR"
      description={`${displayName}${hasFixedAmount ? ` · ${formatINR(numericAmount)}` : ''}`}
    >
      <div className="space-y-1.5">
        {/* Short Hashed Link Preview */}
        {shortLink.code && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-brand-border bg-brand-soft px-3.5 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <Hash className="h-4 w-4 text-brand shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-secondary leading-none">
                  Short Payment Link (Base62)
                </p>
                <p className="font-mono text-[13px] font-semibold text-brand truncate mt-1">
                  {shortLink.shortPath}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(shortLink.url, 'uri')}
              className="h-8 px-2.5 rounded-lg bg-brand text-white text-[12px] font-semibold shrink-0 active:scale-[0.96] transition-transform focus-ring"
            >
              {copiedUri ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleWhatsApp}
          className="w-full py-3 px-3.5 rounded-2xl flex items-center gap-3.5 text-left bg-emerald-500/10 hover:bg-emerald-500/15 active:scale-[0.99] transition-all focus-ring"
        >
          <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px] font-semibold text-primary">Share on WhatsApp</p>
            <p className="text-[12px] text-secondary">Send amount &amp; short payment link</p>
          </div>
        </button>

        {canNativeShare && (
          <button
            type="button"
            disabled={busy}
            onClick={handleNativeShare}
            className="w-full py-3 px-3.5 rounded-2xl flex items-center gap-3.5 text-left hover:bg-muted active:bg-muted transition-colors focus-ring disabled:opacity-50"
          >
            <div className="h-9 w-9 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <Share2 className="h-[18px] w-[18px]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-medium text-primary">Share QR Image</p>
              <p className="text-[12px] text-secondary">Open device share sheet</p>
            </div>
          </button>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleDownloadCard}
          className="w-full py-3 px-3.5 rounded-2xl flex items-center gap-3.5 text-left hover:bg-muted active:bg-muted transition-colors focus-ring disabled:opacity-50"
        >
          <div className="h-9 w-9 rounded-xl bg-muted text-primary flex items-center justify-center shrink-0">
            <Download className="h-[18px] w-[18px]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px] font-medium text-primary">Download PNG</p>
            <p className="text-[12px] text-secondary">Save high-res payment card</p>
          </div>
        </button>

        <div className="my-2 border-t border-subtle" />

        <button
          type="button"
          onClick={() => handleCopy(shortLink.url || upiUri, 'uri')}
          className="w-full h-12 px-3.5 rounded-xl flex items-center gap-3.5 text-[14px] font-medium text-primary hover:bg-muted active:bg-muted transition-colors focus-ring"
        >
          {copiedUri ? (
            <Check className="h-[18px] w-[18px] text-emerald-600" />
          ) : (
            <Link2 className="h-[18px] w-[18px] text-secondary" />
          )}
          <span>{copiedUri ? 'Short link copied!' : 'Copy Short Payment Link'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleCopy(config.upiId, 'id')}
          className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between text-[14px] font-medium text-primary hover:bg-muted active:bg-muted transition-colors focus-ring"
        >
          <span className="flex items-center gap-3.5">
            {copiedId ? (
              <Check className="h-[18px] w-[18px] text-emerald-600" />
            ) : (
              <Copy className="h-[18px] w-[18px] text-secondary" />
            )}
            <span>{copiedId ? 'UPI ID copied!' : 'Copy UPI ID'}</span>
          </span>
          <span className="font-mono text-[11.5px] text-secondary truncate max-w-[130px]">
            {config.upiId}
          </span>
        </button>
      </div>
    </BottomSheet>
  );
}
