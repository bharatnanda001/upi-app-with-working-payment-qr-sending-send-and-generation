import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Keyboard,
  Upload,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  AlertTriangle,
  Save,
  ArrowRight,
  Users,
} from 'lucide-react';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { QRUploader } from '@/components/qr/QRUploader';
import { LogoUploader } from '@/components/payment/LogoUploader';
import { ColorPicker } from '@/components/payment/ColorPicker';
import { useAppStore } from '@/store/app-store';
import { isValidUpiId } from '@/lib/upi';
import { getContrastRatio, cn } from '@/lib/utils';
import { triggerHaptic } from '@/lib/haptics';
import type { DecodedUpiResult, ErrorCorrectionLevel } from '@/types';

export function Admin() {
  const navigate = useNavigate();

  const users = useAppStore((s) => s.users);
  const activeUserId = useAppStore((s) => s.activeUserId);
  const businessProfile = useAppStore((s) => s.businessProfile);
  const config = useAppStore((s) => s.draftConfig);
  const source = useAppStore((s) => s.draftSource);

  const setDraftSource = useAppStore((s) => s.setDraftSource);
  const setDraftConfig = useAppStore((s) => s.setDraftConfig);
  const setDraftDisplay = useAppStore((s) => s.setDraftDisplay);
  const setDraftAppearance = useAppStore((s) => s.setDraftAppearance);
  const saveBusinessProfile = useAppStore((s) => s.saveBusinessProfile);
  const setAccountSheetOpen = useAppStore((s) => s.setAccountSheetOpen);
  const addToast = useAppStore((s) => s.addToast);

  const activeUser = users.find((u) => u.id === activeUserId) ?? users[0];

  const [payeeName, setPayeeName] = useState(
    config.payeeName || businessProfile.businessName || ''
  );
  const [upiId, setUpiId] = useState(config.upiId || businessProfile.upiId || '');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(
    config.logoDataUrl ?? businessProfile.logoDataUrl ?? null
  );
  const [defaultNote, setDefaultNote] = useState(
    config.note || businessProfile.defaultNote || ''
  );
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const upiIdValid = isValidUpiId(upiId);
  const contrastRatio = getContrastRatio(config.appearance.fgColor, config.appearance.bgColor);
  const lowContrast = contrastRatio < 3;

  const handleDecoded = (result: DecodedUpiResult) => {
    triggerHaptic(15);
    setUpiId(result.upiId);
    if (result.payeeName) setPayeeName(result.payeeName);
    if (result.note) setDefaultNote(result.note);

    addToast({
      title: 'UPI QR decoded',
      description: `Loaded ${result.upiId}`,
      variant: 'success',
    });
  };

  const handleSave = (goToQR: boolean) => {
    setSubmitted(true);
    if (payeeName.trim().length < 2) {
      triggerHaptic([10, 40, 10]);
      addToast({ title: 'Enter business name', variant: 'error' });
      return;
    }
    if (!upiIdValid) {
      triggerHaptic([10, 40, 10]);
      addToast({
        title: 'Enter a valid UPI ID',
        description: 'Example: merchant@oksbi',
        variant: 'error',
      });
      return;
    }

    triggerHaptic(16);

    saveBusinessProfile({
      ...businessProfile,
      businessName: payeeName.trim(),
      upiId: upiId.trim(),
      logoDataUrl,
      defaultNote: defaultNote.trim(),
    });

    setDraftConfig({
      payeeName: payeeName.trim(),
      upiId: upiId.trim(),
      logoDataUrl,
      note: defaultNote.trim(),
    });

    addToast({
      title: 'Admin settings saved',
      description: 'Ready to enter amounts and show QR.',
      variant: 'success',
    });

    if (goToQR) {
      navigate('/create');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-5 pb-20"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pt-1">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-primary leading-tight">
            Admin Setup
          </h1>
          <p className="text-[13px] text-secondary mt-0.5">
            Configure UPI details &amp; branding once for {activeUser?.name ?? 'this account'}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(8);
            setAccountSheetOpen(true);
          }}
          className="h-9 px-3 rounded-full border border-subtle bg-surface text-[12px] font-medium text-primary inline-flex items-center gap-1.5 shrink-0 focus-ring active:scale-[0.97]"
        >
          <Users className="h-3.5 w-3.5 text-brand" />
          <span>Switch</span>
        </button>
      </div>

      {/* Payment Source (Moved from Create QR) */}
      <section className="space-y-3">
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-secondary px-0.5">
          Payment source
        </p>

        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              setDraftSource('manual');
            }}
            className={cn(
              'w-full flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all focus-ring active:scale-[0.99]',
              source === 'manual'
                ? 'border-brand bg-brand-soft ring-1 ring-brand/20'
                : 'border-subtle bg-surface'
            )}
          >
            <div
              className={cn(
                'h-11 w-11 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                source === 'manual' ? 'bg-brand text-white' : 'bg-muted text-secondary'
              )}
            >
              <Keyboard className="h-5 w-5" strokeWidth={1.9} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-primary">Enter UPI Details</p>
              <p className="text-[12.5px] text-secondary mt-0.5 leading-snug">
                Enter your UPI ID and business information manually.
              </p>
            </div>
            <div
              className={cn(
                'h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0',
                source === 'manual' ? 'border-brand bg-brand' : 'border-subtle'
              )}
            >
              {source === 'manual' && <span className="h-2 w-2 rounded-full bg-white" />}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              setDraftSource('upload');
            }}
            className={cn(
              'w-full flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all focus-ring active:scale-[0.99]',
              source === 'upload'
                ? 'border-brand bg-brand-soft ring-1 ring-brand/20'
                : 'border-subtle bg-surface'
            )}
          >
            <div
              className={cn(
                'h-11 w-11 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                source === 'upload' ? 'bg-brand text-white' : 'bg-muted text-secondary'
              )}
            >
              <Upload className="h-5 w-5" strokeWidth={1.9} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-primary">Upload Existing QR</p>
              <p className="text-[12.5px] text-secondary mt-0.5 leading-snug">
                Import a payment QR and extract its UPI details.
              </p>
            </div>
            <div
              className={cn(
                'h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0',
                source === 'upload' ? 'border-brand bg-brand' : 'border-subtle'
              )}
            >
              {source === 'upload' && <span className="h-2 w-2 rounded-full bg-white" />}
            </div>
          </button>
        </div>

        {source === 'upload' && <QRUploader onDecoded={handleDecoded} compact />}
      </section>

      {/* Business Details (Moved from Create QR) */}
      <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-4 shadow-card">
        <h2 className="text-[14px] font-semibold text-primary">Business details</h2>

        <Input
          label="Business / Payee Name"
          placeholder="e.g., Bhanu Confectionary"
          value={payeeName}
          onChange={(e) => setPayeeName(e.target.value)}
          className="h-[50px] text-[15px] rounded-xl"
          error={
            submitted && payeeName.trim().length < 2
              ? 'Enter a payee name (min 2 chars)'
              : undefined
          }
        />

        <Input
          label="UPI ID"
          type="text"
          inputMode="text"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="merchant@oksbi"
          value={upiId}
          onChange={(e) => setUpiId(e.target.value)}
          helper="Example: merchant@oksbi"
          className="h-[50px] text-[15px] font-mono rounded-xl"
          error={
            upiId.trim().length > 0 && !upiIdValid
              ? 'Enter a valid UPI ID (e.g., name@bank)'
              : submitted && !upiIdValid
                ? 'UPI ID is required'
                : undefined
          }
          rightAddon={
            upiId.trim().length > 0 ? (
              upiIdValid ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="h-5 w-5 text-status-error" />
              )
            ) : undefined
          }
        />

        <Input
          label="Default payment note (optional)"
          placeholder="e.g., Thank you for your payment"
          value={defaultNote}
          onChange={(e) => setDefaultNote(e.target.value)}
          className="h-[48px] text-[14.5px] rounded-xl"
          maxLength={80}
        />
      </section>

      {/* Branding & Appearance */}
      <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-3.5 shadow-card">
        <h2 className="text-[14px] font-semibold text-primary">Business branding</h2>

        <LogoUploader value={logoDataUrl} onChange={setLogoDataUrl} />

        <div className="divide-y divide-subtle border-t border-subtle pt-1">
          <Toggle
            label="Display business name"
            checked={config.display.showBusinessName}
            onChange={(val) => setDraftDisplay({ showBusinessName: val })}
          />
          <Toggle
            label="Display amount"
            checked={config.display.showAmount}
            onChange={(val) => setDraftDisplay({ showAmount: val })}
          />
          <Toggle
            label="Show UPI ID on card"
            checked={config.display.showUpiId}
            onChange={(val) => setDraftDisplay({ showUpiId: val })}
          />
        </div>

        <div className="border-t border-subtle pt-2">
          <button
            type="button"
            onClick={() => setAppearanceOpen((v) => !v)}
            className="w-full py-2 flex items-center justify-between text-[13.5px] font-medium text-brand focus-ring rounded-lg"
          >
            <span>Customize QR appearance</span>
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-200',
                appearanceOpen && 'rotate-180'
              )}
            />
          </button>

          {appearanceOpen && (
            <div className="pt-3 space-y-4">
              <ColorPicker
                label="QR color"
                presets="fg"
                value={config.appearance.fgColor}
                onChange={(fgColor) => setDraftAppearance({ fgColor })}
              />
              <ColorPicker
                label="Background"
                presets="bg"
                value={config.appearance.bgColor}
                onChange={(bgColor) => setDraftAppearance({ bgColor })}
              />

              {lowContrast && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[12px] text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Low contrast ({contrastRatio.toFixed(1)}:1). Use darker QR colors.</span>
                </div>
              )}

              <Select
                label="Error correction"
                value={
                  config.display.embedLogo && logoDataUrl
                    ? 'H'
                    : config.appearance.errorCorrection
                }
                disabled={Boolean(config.display.embedLogo && logoDataUrl)}
                onChange={(e) =>
                  setDraftAppearance({ errorCorrection: e.target.value as ErrorCorrectionLevel })
                }
                className="h-[48px] rounded-xl"
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </Select>

              <Toggle
                label="Embed logo inside QR center"
                checked={config.display.embedLogo}
                onChange={(val) => setDraftDisplay({ embedLogo: val })}
              />
              <Toggle
                label="Show BNX-PAY branding"
                checked={config.display.showBranding}
                onChange={(val) => setDraftDisplay({ showBranding: val })}
              />
            </div>
          )}
        </div>
      </section>

      {/* Sticky Save Actions */}
      <div className="fixed bottom-above-nav left-1/2 -translate-x-1/2 w-full max-w-[540px] z-30 px-4 py-3 bg-canvas/90 backdrop-blur-md border-t border-subtle/60 flex gap-2.5">
        <Button
          variant="outline"
          size="lg"
          className="h-[50px] rounded-2xl px-4"
          leftIcon={<Save className="h-4 w-4" />}
          onClick={() => handleSave(false)}
        >
          Save
        </Button>
        <Button
          variant="primary"
          size="lg"
          className="flex-1 h-[50px] rounded-2xl text-[15px] font-semibold"
          rightIcon={<ArrowRight className="h-4 w-4" />}
          onClick={() => handleSave(true)}
        >
          Save &amp; Collect
        </Button>
      </div>
    </motion.div>
  );
}
