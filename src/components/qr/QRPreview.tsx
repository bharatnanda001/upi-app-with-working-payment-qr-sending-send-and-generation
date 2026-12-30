import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Maximize2,
  Share2,
  ShieldCheck,
  AlertTriangle,
  MessageCircle,
} from 'lucide-react';
import { QRCanvas } from './QRCanvas';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatINR, cn } from '@/lib/utils';
import { buildWhatsAppShareUrl, isValidUpiId } from '@/lib/upi';
import {
  downloadCardAsPng,
  downloadRawQrPng,
  downloadRawQrSvg,
  shareCardImage,
} from '@/lib/export';
import { useAppStore } from '@/store/app-store';
import type { QRConfig } from '@/types';

export interface QRPreviewProps {
  config: QRConfig;
  upiUri: string;
}

export function QRPreview({ config, upiUri }: QRPreviewProps) {
  const standeeRef = useRef<HTMLDivElement | null>(null);
  const addToast = useAppStore((s) => s.addToast);
  const openFullscreen = useAppStore((s) => s.openFullscreen);
  const exportScale = useAppStore((s) => s.settings.defaultExportScale);

  const [copiedUri, setCopiedUri] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isScannable, setIsScannable] = useState<boolean>(true);

  const hasValidUpi = isValidUpiId(config.upiId) && Boolean(upiUri);
  const numericAmount = Number(config.amount);
  const hasFixedAmount =
    !config.allowCustomerAmount &&
    config.amount !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0;

  const displayName = config.payeeName.trim() || 'Your Business Name';
  const displayUpiId = config.upiId.trim() || 'merchant@oksbi';
  const exportName = config.profileName.trim() || config.payeeName.trim() || 'upi-payment';

  const handleCopy = async (text: string, kind: 'uri' | 'id') => {
    if (!hasValidUpi) return;
    try {
      await navigator.clipboard.writeText(text);
      if (kind === 'uri') {
        setCopiedUri(true);
        setTimeout(() => setCopiedUri(false), 1800);
        addToast({ title: 'UPI payment URI copied', variant: 'success' });
      } else {
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 1800);
        addToast({ title: 'UPI ID copied to clipboard', variant: 'success' });
      }
    } catch {
      addToast({ title: 'Could not copy to clipboard', variant: 'error' });
    }
  };

  const handleDownloadCard = async () => {
    if (!standeeRef.current || !hasValidUpi) return;
    setIsExporting(true);
    try {
      await downloadCardAsPng(standeeRef.current, exportName, exportScale);
      addToast({
        title: 'Payment card downloaded',
        description: 'High-resolution PNG saved to your device.',
        variant: 'success',
      });
    } catch {
      addToast({ title: 'Export failed', description: 'Please try again.', variant: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadQrOnly = async () => {
    if (!hasValidUpi) return;
    setIsExporting(true);
    try {
      await downloadRawQrPng({
        data: upiUri,
        name: exportName,
        size: 1024,
        fgColor: config.appearance.fgColor,
        bgColor: config.appearance.bgColor,
        errorCorrection: config.appearance.errorCorrection,
        logoDataUrl: config.display.embedLogo ? config.logoDataUrl : null,
      });
      addToast({ title: 'QR image downloaded (PNG)', variant: 'success' });
    } catch {
      addToast({ title: 'Failed to export QR PNG', variant: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSvg = async () => {
    if (!hasValidUpi) return;
    try {
      await downloadRawQrSvg({
        data: upiUri,
        name: exportName,
        size: 512,
        fgColor: config.appearance.fgColor,
        bgColor: config.appearance.bgColor,
        errorCorrection: config.appearance.errorCorrection,
      });
      addToast({ title: 'QR vector downloaded (SVG)', variant: 'success' });
    } catch {
      addToast({ title: 'Failed to export SVG', variant: 'error' });
    }
  };

  const handleShare = async () => {
    if (!standeeRef.current || !hasValidUpi) return;
    const summaryText = hasFixedAmount
      ? `Pay ${formatINR(numericAmount)} to ${displayName} (${displayUpiId})\n${upiUri}`
      : `Pay ${displayName} (${displayUpiId}) via UPI\n${upiUri}`;

    try {
      const result = await shareCardImage(standeeRef.current, {
        title: `UPI Payment — ${displayName}`,
        text: summaryText,
        filename: `${exportName}-upi-qr`,
      });
      if (result === 'unsupported') {
        await handleCopy(upiUri, 'uri');
      }
    } catch {
      // User dismissed share sheet; no toast needed
    }
  };

  const handleWhatsAppShare = () => {
    if (!hasValidUpi) return;
    const url = buildWhatsAppShareUrl({
      payeeName: displayName,
      upiId: displayUpiId,
      amount: config.amount,
      allowCustomerAmount: config.allowCustomerAmount,
      note: config.note,
      upiUri,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      {/* Preview panel header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-primary tracking-[-0.01em]">
            Live Preview
          </h2>
          <p className="text-[12px] text-secondary mt-0.5">
            Customer-facing payment standee
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasValidUpi && !isScannable ? (
            <Badge variant="warning">
              <AlertTriangle className="h-3 w-3" />
              Low contrast
            </Badge>
          ) : (
            <Badge variant="brand">
              <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
              Live updates
            </Badge>
          )}
        </div>
      </div>

      {/* Standee surface wrapper */}
      <div className="rounded-2xl border border-subtle bg-muted/40 p-4 sm:p-6 flex flex-col items-center">
        {/* Exportable Payment Card */}
        <motion.div
          ref={standeeRef}
          layout
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[340px] rounded-2xl bg-white text-[#111827] border border-[#E5E7EB] shadow-standee overflow-hidden"
        >
          {/* Subtle top emerald accent bar */}
          <div className="h-1.5 w-full bg-[#087F5B]" />

          <div className="px-6 py-6 flex flex-col items-center text-center">
            {/* Business Logo */}
            {config.logoDataUrl && (
              <div className="h-12 w-12 rounded-xl border border-[#E5E7EB] bg-white p-1.5 mb-3 shadow-subtle overflow-hidden flex items-center justify-center">
                <img
                  src={config.logoDataUrl}
                  alt={displayName}
                  className="h-full w-full object-contain"
                />
              </div>
            )}

            {/* Business Name */}
            {config.display.showBusinessName && (
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-[#111827] leading-tight">
                {displayName}
              </h3>
            )}

            <p className="text-[10.5px] font-semibold tracking-[0.12em] uppercase text-[#6B7280] mt-1.5">
              Accepting UPI Payments
            </p>

            {/* Divider */}
            <div className="w-full h-px bg-[#F1F5F9] my-4" />

            {/* Scan & Pay + Amount */}
            <p className="text-[12.5px] font-medium text-[#4B5563]">Scan &amp; Pay</p>

            {config.display.showAmount && (
              <motion.div
                key={hasFixedAmount ? config.amount : 'any'}
                initial={{ opacity: 0.5, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.16 }}
                className="mt-1 mb-3"
              >
                {hasFixedAmount ? (
                  <p className="text-[34px] font-bold tracking-[-0.03em] text-[#111827] tabular-nums leading-none">
                    {formatINR(numericAmount)}
                  </p>
                ) : (
                  <p className="text-[15px] font-semibold text-[#087F5B] bg-[#087F5B]/8 px-3 py-1 rounded-full inline-block">
                    Enter any amount
                  </p>
                )}
              </motion.div>
            )}

            {/* Actual Generated QR Code */}
            <div
              className="rounded-xl p-3 border border-[#E5E7EB] my-2 transition-colors"
              style={{ backgroundColor: config.appearance.bgColor || '#FFFFFF' }}
            >
              {hasValidUpi ? (
                <motion.div
                  key={`${upiUri}-${config.appearance.fgColor}-${config.appearance.bgColor}-${config.display.embedLogo}`}
                  initial={{ opacity: 0.65, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.18 }}
                >
                  <QRCanvas
                    value={upiUri}
                    size={Math.min(220, Math.max(168, config.appearance.size))}
                    fgColor={config.appearance.fgColor}
                    bgColor={config.appearance.bgColor}
                    errorCorrection={config.appearance.errorCorrection}
                    logoDataUrl={config.display.embedLogo ? config.logoDataUrl : null}
                    margin={2}
                    onScanabilityChange={setIsScannable}
                  />
                </motion.div>
              ) : (
                <div className="w-[200px] h-[200px] rounded-lg border border-dashed border-[#D1D5DB] bg-[#F9FAFB] flex flex-col items-center justify-center p-4 text-center">
                  <ShieldCheck className="h-7 w-7 text-[#9CA3AF] mb-2" strokeWidth={1.6} />
                  <p className="text-[12.5px] font-medium text-[#374151]">Enter a valid UPI ID</p>
                  <p className="text-[11px] text-[#6B7280] mt-1 leading-snug">
                    Your live scannable payment QR will appear here
                  </p>
                </div>
              )}
            </div>

            {/* UPI ID */}
            {config.display.showUpiId && (
              <div className="mt-3 flex items-center justify-center gap-1.5 max-w-full">
                <span className="font-mono text-[12px] font-medium text-[#374151] bg-[#F3F4F6] px-2.5 py-1 rounded-md truncate">
                  {displayUpiId}
                </span>
              </div>
            )}

            {/* Payment Note */}
            {config.display.showNote && config.note.trim() && (
              <p className="text-[12px] text-[#6B7280] mt-2.5 line-clamp-2 max-w-[260px]">
                {config.note.trim()}
              </p>
            )}

            {/* Supported Instruction */}
            <p className="text-[11px] text-[#9CA3AF] mt-4">
              Open any UPI app · GPay · PhonePe · Paytm · BHIM
            </p>
          </div>

          {/* Card Footer Branding */}
          {config.display.showBranding && (
            <div className="border-t border-[#F1F5F9] bg-[#F9FAFB] px-4 py-2.5 text-center">
              <p className="text-[10.5px] text-[#6B7280] font-medium tracking-[0.01em]">
                Powered by <span className="text-[#111827] font-semibold">UPI Smart QR</span>
              </p>
            </div>
          )}
        </motion.div>

        {/* Scanability warning if needed */}
        {hasValidUpi && !isScannable && (
          <div className="w-full max-w-[340px] mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 flex items-start gap-2 text-[12px] text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              This color or logo combination may reduce scan reliability. Try darker foreground
              colors or disable the center logo.
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            variant="primary"
            size="md"
            loading={isExporting}
            disabled={!hasValidUpi}
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleDownloadCard}
          >
            Download PNG
          </Button>
          <Button
            variant="outline"
            size="md"
            disabled={!hasValidUpi}
            leftIcon={<Maximize2 className="h-4 w-4" />}
            onClick={() => openFullscreen(config)}
          >
            Display on Screen
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!hasValidUpi}
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={handleDownloadQrOnly}
          >
            QR PNG
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasValidUpi}
            leftIcon={<FileCode2 className="h-3.5 w-3.5" />}
            onClick={handleDownloadSvg}
          >
            SVG
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasValidUpi}
            leftIcon={copiedUri ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            onClick={() => handleCopy(upiUri, 'uri')}
          >
            {copiedUri ? 'Copied' : 'Copy URI'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasValidUpi}
            leftIcon={<Share2 className="h-3.5 w-3.5" />}
            onClick={handleShare}
          >
            Share
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            disabled={!hasValidUpi}
            leftIcon={<MessageCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
            onClick={handleWhatsAppShare}
          >
            Share on WhatsApp
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasValidUpi}
            leftIcon={copiedId ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            onClick={() => handleCopy(displayUpiId, 'id')}
            className={cn(copiedId && 'text-emerald-600')}
          >
            {copiedId ? 'UPI Copied' : 'Copy UPI ID'}
          </Button>
        </div>
      </div>

      {/* Live UPI URI Preview */}
      {hasValidUpi && (
        <div className="rounded-lg border border-subtle bg-surface px-3.5 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-secondary mb-1">
            Encoded UPI Payment URI
          </p>
          <p className="font-mono text-[11.5px] text-primary break-all leading-relaxed select-all">
            {upiUri}
          </p>
        </div>
      )}
    </div>
  );
}
