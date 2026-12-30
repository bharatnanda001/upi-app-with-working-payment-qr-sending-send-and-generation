import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, Minimize2, ChevronLeft, Eye, EyeOff } from 'lucide-react';
import { QRCanvas } from './QRCanvas';
import { generateUpiUri } from '@/lib/upi';
import { formatINR } from '@/lib/utils';
import { useAppStore } from '@/store/app-store';

export function QRDisplay() {
  const config = useAppStore((s) => s.fullscreenConfig);
  const closeFullscreen = useAppStore((s) => s.closeFullscreen);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  const [hideBranding, setHideBranding] = useState(false);

  useEffect(() => {
    if (!config) return;
    setHideBranding(!config.display.showBranding);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        closeFullscreen();
      }
    };

    const onFullscreenChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [config, closeFullscreen]);

  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API unavailable in this context
    }
  };

  const handleExit = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
    closeFullscreen();
  };

  return (
    <AnimatePresence>
      {config && (() => {
        const upiUri = generateUpiUri({
          upiId: config.upiId,
          payeeName: config.payeeName,
          amount: config.amount,
          note: config.note,
          orderRef: config.orderRef,
          allowCustomerAmount: config.allowCustomerAmount,
        });

        const numericAmount = Number(config.amount);
        const hasFixedAmount =
          !config.allowCustomerAmount &&
          config.amount !== '' &&
          Number.isFinite(numericAmount) &&
          numericAmount > 0;

        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[90] flex flex-col items-center justify-center p-4 sm:p-8 bg-[#F4F6F9] dark:bg-[#070B11] overflow-y-auto"
          >
            {/* Ambient subtle radial glow */}
            <div
              className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, rgba(8, 127, 91, 0.08), transparent 55%)',
              }}
            />

            {/* Floating minimal control bar — Back button on top-left */}
            <div className="fixed top-[calc(var(--safe-top)+12px)] inset-x-4 z-20 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleExit}
                className="h-10 pl-2 pr-3.5 rounded-full bg-surface/95 backdrop-blur border border-subtle text-[14px] font-semibold text-primary hover:bg-muted inline-flex items-center gap-1 shadow-card transition-colors active:scale-[0.97] focus-ring"
              >
                <ChevronLeft className="h-5 w-5" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHideBranding((v) => !v)}
                  className="h-10 px-3 rounded-full bg-surface/95 backdrop-blur border border-subtle text-[12.5px] font-medium text-secondary hover:text-primary inline-flex items-center gap-1.5 shadow-card transition-colors focus-ring"
                  title={hideBranding ? 'Show branding' : 'Hide branding'}
                >
                  {hideBranding ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  <span className="hidden sm:inline">
                    {hideBranding ? 'Show' : 'Hide'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={toggleBrowserFullscreen}
                  className="h-10 w-10 rounded-full bg-surface/95 backdrop-blur border border-subtle text-secondary hover:text-primary inline-flex items-center justify-center shadow-card transition-colors focus-ring"
                  title={isBrowserFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  aria-label={isBrowserFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                >
                  {isBrowserFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Centered Digital Standee Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-[440px] rounded-3xl bg-white text-[#111827] border border-[#E5E7EB] shadow-standee overflow-hidden my-auto"
            >
              <div className="h-2 w-full bg-[#087F5B]" />

              <div className="px-8 py-8 sm:px-10 sm:py-9 flex flex-col items-center text-center">
                {config.logoDataUrl && (
                  <div className="h-14 w-14 rounded-2xl border border-[#E5E7EB] bg-white p-1.5 mb-3.5 shadow-subtle overflow-hidden flex items-center justify-center">
                    <img
                      src={config.logoDataUrl}
                      alt={config.payeeName}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}

                <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#111827] leading-tight">
                  {config.payeeName || 'UPI Merchant'}
                </h1>
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#6B7280] mt-1.5">
                  Accepting UPI Payments
                </p>

                <div className="w-full h-px bg-[#F1F5F9] my-5" />

                <p className="text-[15px] font-semibold text-[#374151]">Scan &amp; Pay</p>

                {hasFixedAmount ? (
                  <p className="text-[44px] sm:text-[50px] font-bold tracking-[-0.035em] text-[#111827] tabular-nums leading-none mt-1.5 mb-5">
                    {formatINR(numericAmount)}
                  </p>
                ) : (
                  <p className="text-[16px] font-semibold text-[#087F5B] bg-[#087F5B]/8 px-4 py-1.5 rounded-full mt-2 mb-5">
                    Enter any amount
                  </p>
                )}

                <div
                  className="rounded-2xl p-4 border border-[#E5E7EB]"
                  style={{ backgroundColor: config.appearance.bgColor || '#FFFFFF' }}
                >
                  <QRCanvas
                    value={upiUri}
                    size={210}
                    fgColor={config.appearance.fgColor}
                    bgColor={config.appearance.bgColor}
                    errorCorrection={config.appearance.errorCorrection}
                    logoDataUrl={config.display.embedLogo ? config.logoDataUrl : null}
                    margin={2}
                  />
                </div>

                <p className="font-mono text-[13.5px] font-medium text-[#374151] bg-[#F3F4F6] px-3.5 py-1.5 rounded-lg mt-5">
                  {config.upiId}
                </p>

                {config.note.trim() && (
                  <p className="text-[13px] text-[#4B5563] mt-3 max-w-[320px]">
                    {config.note.trim()}
                  </p>
                )}

                <p className="text-[12.5px] text-[#6B7280] mt-5">
                  {config.customMessage || 'Open any UPI app and scan the QR code to pay.'}
                </p>
              </div>

              {!hideBranding && (
                <div className="border-t border-[#F1F5F9] bg-[#F9FAFB] px-6 py-3 text-center">
                  <p className="text-[11.5px] text-[#6B7280] font-medium">
                    Powered by <span className="text-[#111827] font-semibold">BNX-PAY</span>
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        );
      })()}
    </AnimatePresence>
  );
}
