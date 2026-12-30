import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Check,
  CheckCircle2,
  Share2,
  Download,
  Copy,
  Link2,
  Pencil,
  Plus,
  Maximize2,
  AlertTriangle,
  MessageCircle,
} from 'lucide-react';
import { QRCanvas } from '@/components/qr/QRCanvas';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/app-store';
import { generateUpiUri, buildWhatsAppShareUrl } from '@/lib/upi';
import { downloadCardAsPng, shareCardImage } from '@/lib/export';
import { formatINR } from '@/lib/utils';
import { triggerHaptic } from '@/lib/haptics';

export function QRReady() {
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const lastGenerated = useAppStore((s) => s.lastGeneratedConfig);
  const draftConfig = useAppStore((s) => s.draftConfig);
  const exportScale = useAppStore((s) => s.settings.defaultExportScale);
  const openFullscreen = useAppStore((s) => s.openFullscreen);
  const resetDraft = useAppStore((s) => s.resetDraft);
  const addToast = useAppStore((s) => s.addToast);

  const config = lastGenerated ?? draftConfig;

  const [copiedId, setCopiedId] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isScannable, setIsScannable] = useState(true);

  const upiUri = generateUpiUri({
    upiId: config.upiId,
    payeeName: config.payeeName,
    amount: config.amount,
    note: config.note,
    orderRef: config.orderRef,
    allowCustomerAmount: config.allowCustomerAmount,
  });

  if (!config.upiId || !upiUri) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <p className="text-[16px] font-semibold text-primary">No payment QR generated yet</p>
        <p className="text-[13.5px] text-secondary mt-1">
          Enter your UPI details and amount to create a QR code.
        </p>
        <Button
          variant="primary"
          size="lg"
          className="mt-5 h-12 rounded-2xl px-6"
          onClick={() => navigate('/create')}
        >
          Create Payment QR
        </Button>
      </div>
    );
  }

  const numericAmount = Number(config.amount);
  const hasFixedAmount =
    !config.allowCustomerAmount &&
    config.amount !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0;

  const displayName = config.payeeName.trim() || 'UPI Merchant';
  const exportName = config.profileName.trim() || displayName;

  const handleShare = async () => {
    if (!cardRef.current) return;
    triggerHaptic(12);
    const summaryText = hasFixedAmount
      ? `Pay ${formatINR(numericAmount)} to ${displayName} (${config.upiId})\n${upiUri}`
      : `Pay ${displayName} (${config.upiId}) via UPI\n${upiUri}`;

    try {
      const result = await shareCardImage(cardRef.current, {
        title: `UPI Payment — ${displayName}`,
        text: summaryText,
        filename: `${exportName}-upi-qr`,
      });
      if (result === 'unsupported') {
        const waUrl = buildWhatsAppShareUrl({
          payeeName: displayName,
          upiId: config.upiId,
          amount: config.amount,
          allowCustomerAmount: config.allowCustomerAmount,
          note: config.note,
          upiUri,
        });
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    triggerHaptic(12);
    setIsExporting(true);
    try {
      await downloadCardAsPng(cardRef.current, exportName, exportScale);
      addToast({ title: 'Payment QR saved as PNG', variant: 'success' });
    } catch {
      addToast({ title: 'Could not download image', variant: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopy = async (text: string, type: 'id' | 'uri') => {
    triggerHaptic(8);
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'id') {
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 1800);
        addToast({ title: 'UPI ID copied', variant: 'success' });
      } else {
        setCopiedUri(true);
        setTimeout(() => setCopiedUri(false), 1800);
        addToast({ title: 'Payment link copied', variant: 'success' });
      }
    } catch {
      addToast({ title: 'Copy failed', variant: 'error' });
    }
  };

  const handleWhatsApp = () => {
    triggerHaptic(10);
    const url = buildWhatsAppShareUrl({
      payeeName: displayName,
      upiId: config.upiId,
      amount: config.amount,
      allowCustomerAmount: config.allowCustomerAmount,
      note: config.note,
      upiUri,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-5 pb-20"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => navigate('/create')}
          className="h-10 pl-1 pr-3 -ml-1 rounded-full inline-flex items-center gap-1 text-[14.5px] font-medium text-primary hover:bg-muted active:scale-[0.97] transition-all focus-ring"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => openFullscreen(config)}
          className="h-10 px-3 rounded-full inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand bg-brand-soft active:scale-[0.97] transition-transform focus-ring"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Display QR</span>
        </button>
      </div>

      {/* Success Header */}
      <div className="flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          className="h-11 w-11 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5"
        >
          <CheckCircle2 className="h-6 w-6" strokeWidth={2.2} />
        </motion.div>
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-primary leading-tight">
          Payment QR Ready
        </h1>
        <p className="text-[13.5px] text-secondary mt-1">
          Your UPI payment QR is ready to share.
        </p>
      </div>

      {/* Centered Exportable Payment Card */}
      <div className="flex flex-col items-center">
        <div
          ref={cardRef}
          className="w-full max-w-[360px] rounded-3xl bg-white text-[#111827] border border-[#E2E8F0] shadow-standee overflow-hidden"
        >
          <div className="h-1.5 w-full bg-[#087F5B]" />

          <div className="px-6 py-6 flex flex-col items-center text-center">
            {config.logoDataUrl && (
              <div className="h-12 w-12 rounded-xl border border-[#E2E8F0] bg-white p-1.5 mb-2.5 shadow-subtle overflow-hidden flex items-center justify-center">
                <img
                  src={config.logoDataUrl}
                  alt={displayName}
                  className="h-full w-full object-contain"
                />
              </div>
            )}

            {config.display.showBusinessName && (
              <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#111827] leading-tight">
                {displayName}
              </h2>
            )}

            <p className="text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#64748B] mt-1">
              Accepting UPI Payments
            </p>

            {config.display.showAmount && (
              <div className="mt-4 mb-3">
                {hasFixedAmount ? (
                  <p className="text-[38px] font-bold tracking-[-0.03em] text-[#111827] tabular-nums leading-none">
                    {formatINR(numericAmount)}
                  </p>
                ) : (
                  <span className="inline-block text-[14px] font-semibold text-[#087F5B] bg-[#087F5B]/10 px-3.5 py-1 rounded-full">
                    Enter any amount
                  </span>
                )}
              </div>
            )}

            <div
              className="rounded-2xl p-3 border border-[#E2E8F0] my-2"
              style={{ backgroundColor: config.appearance.bgColor || '#FFFFFF' }}
            >
              <QRCanvas
                value={upiUri}
                size={176}
                fgColor={config.appearance.fgColor}
                bgColor={config.appearance.bgColor}
                errorCorrection={config.appearance.errorCorrection}
                logoDataUrl={config.display.embedLogo ? config.logoDataUrl : null}
                margin={1}
                onScanabilityChange={setIsScannable}
              />
            </div>

            {config.display.showUpiId && (
              <p className="font-mono text-[12.5px] font-medium text-[#334155] bg-[#F1F5F9] px-3 py-1 rounded-lg mt-3">
                {config.upiId}
              </p>
            )}

            {config.display.showNote && config.note.trim() && (
              <p className="text-[12px] text-[#64748B] mt-2 max-w-[260px] line-clamp-2">
                {config.note.trim()}
              </p>
            )}

            <p className="text-[11.5px] text-[#94A3B8] mt-3.5">
              Scan using any UPI app to pay
            </p>
          </div>

          {config.display.showBranding && (
            <div className="border-t border-[#F1F5F9] bg-[#F8FAFC] px-4 py-2.5 text-center">
              <p className="text-[11px] text-[#64748B] font-medium">
                Powered by <span className="text-[#111827] font-semibold">UPI Smart QR</span>
              </p>
            </div>
          )}
        </div>

        {!isScannable && (
          <div className="w-full max-w-[360px] mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[12px] text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Low scanability detected. Tap Back and choose a darker QR color or remove the center
              logo.
            </span>
          </div>
        )}
      </div>

      {/* Primary Two Large Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button
          variant="primary"
          size="lg"
          className="h-[52px] rounded-2xl text-[15px] font-semibold"
          leftIcon={<Share2 className="h-[18px] w-[18px]" />}
          onClick={handleShare}
        >
          Share QR
        </Button>
        <Button
          variant="outline"
          size="lg"
          loading={isExporting}
          className="h-[52px] rounded-2xl text-[15px] font-semibold"
          leftIcon={<Download className="h-[18px] w-[18px]" />}
          onClick={handleDownload}
        >
          Download QR
        </Button>
      </div>

      {/* Compact Secondary Actions */}
      <div className="rounded-2xl border border-subtle bg-surface divide-y divide-subtle overflow-hidden">
        <button
          type="button"
          onClick={() => handleCopy(config.upiId, 'id')}
          className="w-full h-12 px-4 flex items-center justify-between text-[14px] font-medium text-primary hover:bg-muted/50 active:bg-muted transition-colors focus-ring"
        >
          <span className="flex items-center gap-3">
            {copiedId ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4 text-secondary" />
            )}
            <span>{copiedId ? 'UPI ID copied!' : 'Copy UPI ID'}</span>
          </span>
          <span className="font-mono text-[11.5px] text-secondary truncate max-w-[140px]">
            {config.upiId}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleCopy(upiUri, 'uri')}
          className="w-full h-12 px-4 flex items-center gap-3 text-[14px] font-medium text-primary hover:bg-muted/50 active:bg-muted transition-colors focus-ring"
        >
          {copiedUri ? (
            <Check className="h-4 w-4 text-emerald-600" />
          ) : (
            <Link2 className="h-4 w-4 text-secondary" />
          )}
          <span>{copiedUri ? 'Payment link copied!' : 'Copy Payment Link'}</span>
        </button>

        <button
          type="button"
          onClick={handleWhatsApp}
          className="w-full h-12 px-4 flex items-center gap-3 text-[14px] font-medium text-primary hover:bg-muted/50 active:bg-muted transition-colors focus-ring"
        >
          <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>Send on WhatsApp</span>
        </button>
      </div>

      {/* Edit & Generate Another */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          size="md"
          className="h-11 rounded-xl"
          leftIcon={<Pencil className="h-4 w-4" />}
          onClick={() => navigate('/create')}
        >
          Edit Amount
        </Button>
        <Button
          variant="outline"
          size="md"
          className="h-11 rounded-xl"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            resetDraft();
            navigate('/create');
          }}
        >
          New QR
        </Button>
      </div>
    </motion.div>
  );
}
