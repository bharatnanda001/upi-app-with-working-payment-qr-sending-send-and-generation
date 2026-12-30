import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, CheckCircle2, AlertCircle, QrCode, Save } from 'lucide-react';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LogoUploader } from '@/components/payment/LogoUploader';
import { useAppStore } from '@/store/app-store';
import { isValidUpiId } from '@/lib/upi';
import { triggerHaptic } from '@/lib/haptics';

export function BusinessProfile() {
  const navigate = useNavigate();
  const stored = useAppStore((s) => s.businessProfile);
  const saveBusinessProfile = useAppStore((s) => s.saveBusinessProfile);
  const applyBusinessProfileToDraft = useAppStore((s) => s.applyBusinessProfileToDraft);
  const resetDraft = useAppStore((s) => s.resetDraft);
  const addToast = useAppStore((s) => s.addToast);

  const [form, setForm] = useState(stored);
  const upiValid = form.upiId.trim() === '' || isValidUpiId(form.upiId);

  const handleSave = () => {
    if (form.upiId.trim() && !isValidUpiId(form.upiId)) {
      addToast({
        title: 'Invalid UPI ID',
        description: 'Example: merchant@oksbi',
        variant: 'error',
      });
      return;
    }
    triggerHaptic(12);
    saveBusinessProfile(form);
    addToast({ title: 'Business profile saved', variant: 'success' });
  };

  const handleCreateWithProfile = () => {
    if (form.upiId.trim() && !isValidUpiId(form.upiId)) {
      addToast({ title: 'Fix UPI ID before continuing', variant: 'error' });
      return;
    }
    saveBusinessProfile(form);
    resetDraft();
    applyBusinessProfileToDraft();
    navigate('/create');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-5 pb-4"
    >
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="h-9 pl-0.5 pr-2.5 -ml-1 rounded-full inline-flex items-center gap-1 text-[14px] font-medium text-secondary hover:text-primary focus-ring"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Settings</span>
        </button>

        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-primary leading-tight">
            Business Profile
          </h1>
          <p className="text-[13px] text-secondary mt-0.5">
            Prefill new QR codes automatically for this account.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-subtle bg-surface p-4 space-y-4 shadow-card">
        <LogoUploader
          value={form.logoDataUrl}
          onChange={(logoDataUrl) => setForm((f) => ({ ...f, logoDataUrl }))}
        />

        <Input
          label="Business name"
          placeholder="e.g., Bhanu Confectionary"
          value={form.businessName}
          onChange={(e) => setForm((f) => ({ ...f, businessName: e.target.value }))}
          className="h-[50px] text-[15px] rounded-xl"
        />

        <Input
          label="Default UPI ID"
          placeholder="merchant@oksbi"
          value={form.upiId}
          onChange={(e) => setForm((f) => ({ ...f, upiId: e.target.value }))}
          className="h-[50px] text-[15px] font-mono rounded-xl"
          error={!upiValid ? 'Enter a valid UPI ID (e.g., merchant@oksbi)' : undefined}
          rightAddon={
            form.upiId.trim() ? (
              upiValid ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="h-5 w-5 text-status-error" />
              )
            ) : undefined
          }
        />

        <Input
          label="Default payment note"
          placeholder="e.g., Thank you for shopping with us"
          value={form.defaultNote}
          onChange={(e) => setForm((f) => ({ ...f, defaultNote: e.target.value }))}
          className="h-[50px] text-[15px] rounded-xl"
        />

        <Textarea
          label="Description (optional)"
          placeholder="Short description of your store or service."
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="rounded-xl text-[14.5px]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="primary"
          size="lg"
          className="h-12 rounded-2xl"
          leftIcon={<Save className="h-4 w-4" />}
          onClick={handleSave}
        >
          Save
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="h-12 rounded-2xl"
          leftIcon={<QrCode className="h-4 w-4" />}
          onClick={handleCreateWithProfile}
        >
          Create QR
        </Button>
      </div>
    </motion.div>
  );
}
