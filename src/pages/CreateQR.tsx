import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Share2,
  Download,
  Maximize2,
  Settings2,
  Bookmark,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { QRCanvas } from '@/components/qr/QRCanvas';
import { ShareSheet } from '@/components/qr/ShareSheet';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/app-store';
import { generateUpiUri, isValidUpiId } from '@/lib/upi';
import { validateAmount } from '@/lib/validation';
import { downloadCardAsPng } from '@/lib/export';
import { formatINR, cn } from '@/lib/utils';
import { triggerHaptic } from '@/lib/haptics';

const QUICK_AMOUNTS = [50, 100, 200, 500, 1000];

export function CreateQR() {
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const amountInputRef = useRef<HTMLInputElement | null>(null);

  const businessProfile = useAppStore((s) => s.businessProfile);
  const config = useAppStore((s) => s.draftConfig);
  const source = useAppStore((s) => s.draftSource);
  const exportScale = useAppStore((s) => s.settings.defaultExportScale);

  const setDraftConfig = useAppStore((s) => s.setDraftConfig);
  const saveProfile = useAppStore((s) => s.saveProfile);
  const openFullscreen = useAppStore((s) => s.openFullscreen);
  const addToast = useAppStore((s) => s.addToast);

  const [isExporting, setIsExporting] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [isScannable, setIsScannable] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);

  const activePayeeName = config.payeeName.trim() || businessProfile.businessName.trim();
  const activeUpiId = config.upiId.trim() || businessProfile.upiId.trim();
  const activeLogo = config.logoDataUrl ?? businessProfile.logoDataUrl ?? null;
  const activeNote = config.note.trim() || businessProfile.defaultNote.trim();

  const isConfigured = isValidUpiId(activeUpiId);
  const amountError = validateAmount(config.amount, false);
  const numericAmount = Number(config.amount);
  const hasFixedAmount =
    config.amount !== '' && Number.isFinite(numericAmount) && numericAmount > 0;

  const effectiveConfig = useMemo(
    () => ({
      ...config,
      allowCustomerAmount: false,
      payeeName: activePayeeName || 'UPI Merchant',
      upiId: activeUpiId,
      logoDataUrl: activeLogo,
      note: activeNote,
    }),
    [config, activePayeeName, activeUpiId, activeLogo, activeNote]
  );

  const upiUri = useMemo(() => {
    if (!isConfigured || amountError || !hasFixedAmount) return '';
    return generateUpiUri({
      upiId: activeUpiId,
      payeeName: activePayeeName,
      amount: config.amount,
      note: activeNote,
      orderRef: config.orderRef,
      allowCustomerAmount: false,
    });
  }, [
    isConfigured,
    amountError,
    hasFixedAmount,
    activeUpiId,
    activePayeeName,
    config.amount,
    activeNote,
    config.orderRef,
  ]);

  const handleAmountChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;
    setDraftConfig({ amount: cleaned, allowCustomerAmount: false });
  };

  const handleShare = () => {
    if (!upiUri) return;
    triggerHaptic(12);
    setShareOpen(true);
  };

  const handleDownload = async () => {
    if (!cardRef.current || !upiUri) return;
    triggerHaptic(10);
    setIsExporting(true);
    try {
      await downloadCardAsPng(cardRef.current, activePayeeName || 'upi-qr', exportScale);
      addToast({ title: 'QR image saved', variant: 'success' });
    } catch {
      addToast({ title: 'Download failed', variant: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveProfile = () => {
    if (!upiUri) return;
    triggerHaptic(12);
    saveProfile(effectiveConfig, source);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
    addToast({ title: 'Saved to My QR Codes', variant: 'success' });
  };

  if (!isConfigured) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="min-h-[64vh] flex flex-col items-center justify-center text-center px-4"
      >
        <div className="h-14 w-14 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mb-4">
          <Settings2 className="h-7 w-7" strokeWidth={1.8} />
        </div>
        <h1 className="text-[20px] font-bold text-primary tracking-[-0.02em]">
          Set up UPI details first
        </h1>
        <p className="text-[13.5px] text-secondary mt-1.5 max-w-[280px] leading-relaxed">
          Enter your UPI ID or upload an existing QR in Admin. After that, only the amount and QR
          appear here.
        </p>
        <Button
          variant="primary"
          size="lg"
          className="mt-6 h-12 rounded-2xl px-6"
          leftIcon={<Settings2 className="h-4 w-4" />}
          onClick={() => navigate('/admin')}
        >
          Open Admin
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-3 pb-4"
    >
      {/* Merchant Amount Input */}
      <section className="rounded-3xl border border-subtle bg-surface p-3.5 shadow-card space-y-2.5">
        <div className="text-center">
          <span className="text-[12px] font-semibold uppercase tracking-[0.07em] text-secondary">
            Enter amount
          </span>
        </div>

        <div
          className={cn(
            'flex items-center justify-center gap-1 py-1.5 border-b-2 transition-colors',
            amountError
              ? 'border-status-error'
              : 'border-brand/30 focus-within:border-brand'
          )}
        >
          <span className="text-[30px] font-semibold text-secondary select-none leading-none">
            ₹
          </span>
          <input
            ref={amountInputRef}
            type="text"
            inputMode="decimal"
            value={config.amount}
            onChange={(e) => handleAmountChange(e.target.value)}
            placeholder="0.00"
            aria-label="Payment amount in INR"
            className="w-[190px] max-w-full bg-transparent text-center text-[40px] font-bold tracking-[-0.03em] text-primary tabular-nums leading-none placeholder:text-secondary/35 focus:outline-none"
          />
        </div>

        {amountError && (
          <p className="text-[12px] text-status-error text-center">{amountError}</p>
        )}

        <div className="grid grid-cols-5 gap-1.5">
          {QUICK_AMOUNTS.map((preset) => {
            const selected = Number.isFinite(numericAmount) && numericAmount === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setDraftConfig({ allowCustomerAmount: false, amount: String(preset) });
                }}
                className={cn(
                  'h-9 rounded-xl text-[12.5px] font-semibold tabular-nums border transition-all active:scale-[0.96] focus-ring',
                  selected
                    ? 'bg-brand text-white border-brand'
                    : 'bg-muted/60 text-primary border-subtle hover:border-brand/50'
                )}
              >
                ₹{preset}
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Generated QR Card Under Amount */}
      <div className="flex flex-col items-center">
        <div
          ref={cardRef}
          className="w-full max-w-[360px] rounded-3xl bg-white text-[#111827] border border-[#E2E8F0] shadow-standee overflow-hidden"
        >
          <div className="h-1.5 w-full bg-[#087F5B]" />

          <div className="px-5 py-4 flex flex-col items-center text-center">
            {activeLogo && (
              <div className="h-11 w-11 rounded-xl border border-[#E2E8F0] bg-white p-1 mb-2 overflow-hidden flex items-center justify-center">
                <img
                  src={activeLogo}
                  alt={activePayeeName}
                  className="h-full w-full object-contain"
                />
              </div>
            )}

            {config.display.showBusinessName && (
              <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#111827] leading-tight">
                {activePayeeName || 'UPI Merchant'}
              </h2>
            )}

            {config.display.showAmount && hasFixedAmount && (
              <p className="text-[28px] font-bold tracking-[-0.03em] text-[#111827] tabular-nums leading-none mt-1.5 mb-2">
                {formatINR(numericAmount)}
              </p>
            )}

            <div
              className="rounded-2xl p-2 border border-[#E2E8F0] mt-1"
              style={{ backgroundColor: config.appearance.bgColor || '#FFFFFF' }}
            >
              {upiUri ? (
                <QRCanvas
                  value={upiUri}
                  size={160}
                  fgColor={config.appearance.fgColor}
                  bgColor={config.appearance.bgColor}
                  errorCorrection={config.appearance.errorCorrection}
                  logoDataUrl={config.display.embedLogo ? activeLogo : null}
                  margin={1}
                  onScanabilityChange={setIsScannable}
                />
              ) : (
                <div className="w-[160px] h-[160px] flex items-center justify-center text-center text-[12.5px] font-medium text-[#64748B] px-3">
                  Enter an amount above to generate the QR code
                </div>
              )}
            </div>

            {config.display.showUpiId && (
              <p className="font-mono text-[12px] font-medium text-[#334155] bg-[#F1F5F9] px-3 py-1 rounded-lg mt-3">
                {activeUpiId}
              </p>
            )}

            <p className="text-[11px] text-[#94A3B8] mt-2.5">
              Scan using any UPI app to pay
            </p>
          </div>

          {config.display.showBranding && (
            <div className="border-t border-[#F1F5F9] bg-[#F8FAFC] px-4 py-2 text-center">
              <p className="text-[10.5px] text-[#64748B] font-medium">
                Powered by <span className="text-[#111827] font-semibold">UPI Smart QR</span>
              </p>
            </div>
          )}
        </div>

        {!isScannable && upiUri && (
          <div className="w-full max-w-[360px] mt-2.5 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[12px] text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Low contrast detected. Adjust colors in Admin.</span>
          </div>
        )}
      </div>

      {/* Share Button Under QR */}
      <div className="space-y-2.5 max-w-[360px] mx-auto w-full">
        <Button
          variant="primary"
          size="lg"
          disabled={!upiUri}
          className="w-full h-[52px] rounded-2xl text-[15.5px] font-semibold shadow-card"
          leftIcon={<Share2 className="h-5 w-5" />}
          onClick={handleShare}
        >
          Share QR
        </Button>

        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="md"
            disabled={!upiUri}
            className="h-11 rounded-xl text-[13px]"
            leftIcon={<Maximize2 className="h-4 w-4" />}
            onClick={() => openFullscreen(effectiveConfig)}
          >
            Display
          </Button>
          <Button
            variant="outline"
            size="md"
            loading={isExporting}
            disabled={!upiUri}
            className="h-11 rounded-xl text-[13px]"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleDownload}
          >
            Save PNG
          </Button>
          <Button
            variant="outline"
            size="md"
            disabled={!upiUri}
            className="h-11 rounded-xl text-[13px]"
            leftIcon={
              savedFlash ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )
            }
            onClick={handleSaveProfile}
          >
            {savedFlash ? 'Saved' : 'Save'}
          </Button>
        </div>
      </div>

      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        config={effectiveConfig}
        upiUri={upiUri}
        cardElement={cardRef.current}
      />
    </motion.div>
  );
}
