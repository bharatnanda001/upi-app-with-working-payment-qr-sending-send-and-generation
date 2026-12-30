import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { QrCode, Upload, Monitor, Keyboard, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Modal';
import { QRCompactCard } from '@/components/qr/QRCompactCard';
import { QRActionsSheet } from '@/components/qr/QRActionsSheet';
import { useAppStore } from '@/store/app-store';
import { getTimeGreeting } from '@/lib/utils';
import { generateUpiUri, buildWhatsAppShareUrl } from '@/lib/upi';
import { downloadRawQrPng } from '@/lib/export';
import { triggerHaptic } from '@/lib/haptics';
import type { SavedQRProfile } from '@/types';

export function Dashboard() {
  const navigate = useNavigate();
  const profiles = useAppStore((s) => s.profiles);
  const users = useAppStore((s) => s.users);
  const activeUserId = useAppStore((s) => s.activeUserId);
  const resetDraft = useAppStore((s) => s.resetDraft);
  const setDraftSource = useAppStore((s) => s.setDraftSource);
  const loadProfileIntoDraft = useAppStore((s) => s.loadProfileIntoDraft);
  const openFullscreen = useAppStore((s) => s.openFullscreen);
  const duplicateProfile = useAppStore((s) => s.duplicateProfile);
  const deleteProfile = useAppStore((s) => s.deleteProfile);
  const addToast = useAppStore((s) => s.addToast);

  const [sheetProfile, setSheetProfile] = useState<SavedQRProfile | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SavedQRProfile | null>(null);

  const activeUser = users.find((u) => u.id === activeUserId) ?? users[0];
  const recentProfiles = profiles.slice(0, 5);

  const handleStartCreate = (source: 'manual' | 'upload', target: '/create' | '/admin' = '/create') => {
    triggerHaptic(10);
    resetDraft();
    setDraftSource(source);
    navigate(target);
  };

  const handleEdit = (profile: SavedQRProfile) => {
    loadProfileIntoDraft(profile);
    navigate('/create');
  };

  const handleDuplicate = (profile: SavedQRProfile) => {
    const copy = duplicateProfile(profile.id);
    if (copy) {
      addToast({ title: 'QR duplicated', description: copy.profileName, variant: 'success' });
    }
  };

  const handleDownload = async (profile: SavedQRProfile) => {
    const uri = generateUpiUri({
      upiId: profile.upiId,
      payeeName: profile.payeeName,
      amount: profile.amount,
      note: profile.note,
      orderRef: profile.orderRef,
      allowCustomerAmount: profile.allowCustomerAmount,
    });
    try {
      await downloadRawQrPng({
        data: uri,
        name: profile.profileName || profile.payeeName,
        size: 1024,
        fgColor: profile.appearance.fgColor,
        bgColor: profile.appearance.bgColor,
        errorCorrection: profile.appearance.errorCorrection,
        logoDataUrl: profile.display.embedLogo ? profile.logoDataUrl : null,
      });
      addToast({ title: 'QR downloaded', variant: 'success' });
    } catch {
      addToast({ title: 'Download failed', variant: 'error' });
    }
  };

  const handleShare = (profile: SavedQRProfile) => {
    const uri = generateUpiUri({
      upiId: profile.upiId,
      payeeName: profile.payeeName,
      amount: profile.amount,
      note: profile.note,
      orderRef: profile.orderRef,
      allowCustomerAmount: profile.allowCustomerAmount,
    });
    if (navigator.share) {
      navigator
        .share({
          title: `UPI Payment — ${profile.payeeName}`,
          text: `Pay ${profile.payeeName} (${profile.upiId})\n${uri}`,
        })
        .catch(() => {});
    } else {
      window.open(
        buildWhatsAppShareUrl({
          payeeName: profile.payeeName,
          upiId: profile.upiId,
          amount: profile.amount,
          allowCustomerAmount: profile.allowCustomerAmount,
          note: profile.note,
          upiUri: uri,
        }),
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  const handleDisplayClick = () => {
    triggerHaptic(10);
    if (profiles.length > 0) {
      openFullscreen(profiles[0]);
    } else {
      handleStartCreate('manual');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Greeting */}
      <div className="pt-1">
        <h1 className="text-[24px] font-bold tracking-[-0.025em] text-primary leading-tight">
          {getTimeGreeting()}!
        </h1>
        <p className="text-[14px] text-secondary mt-1">
          Create your payment QR in seconds
          {activeUser ? ` · ${activeUser.name}` : ''}.
        </p>
      </div>

      {/* Prominent Primary Action Card */}
      <div className="rounded-3xl bg-brand text-white p-5 shadow-standee relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] leading-snug">
              Create Payment QR
            </h2>
            <p className="text-[13px] text-white/85 leading-relaxed">
              Generate a branded UPI payment QR with a custom amount.
            </p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <QrCode className="h-6 w-6 text-white" strokeWidth={1.9} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleStartCreate('manual')}
          className="relative z-10 mt-5 w-full h-12 rounded-2xl bg-white text-[#065F46] font-semibold text-[14.5px] flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform focus-ring"
        >
          <span>Create QR</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 3 Quick Actions */}
      <section className="space-y-2.5">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-secondary px-0.5">
          Quick actions
        </h2>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            {
              label: 'Enter UPI Details',
              icon: Keyboard,
              onClick: () => handleStartCreate('manual', '/admin'),
            },
            {
              label: 'Upload Existing QR',
              icon: Upload,
              onClick: () => handleStartCreate('upload', '/admin'),
            },
            {
              label: 'Display Payment QR',
              icon: Monitor,
              onClick: handleDisplayClick,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="flex flex-col items-center justify-center text-center gap-2 rounded-2xl border border-subtle bg-surface px-2 py-4 shadow-card active:scale-[0.97] hover:border-brand-border transition-all focus-ring min-h-[104px]"
              >
                <div className="h-10 w-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" strokeWidth={1.9} />
                </div>
                <span className="text-[12px] font-medium text-primary leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent QR Codes — Compact Mobile Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-secondary">
            Recent QR codes
          </h2>
          {profiles.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('/qr-codes')}
              className="text-[13px] font-semibold text-brand focus-ring rounded px-1 py-0.5"
            >
              See all ({profiles.length})
            </button>
          )}
        </div>

        {recentProfiles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-subtle bg-surface/60 px-5 py-9 flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mb-3">
              <QrCode className="h-6 w-6" strokeWidth={1.7} />
            </div>
            <h3 className="text-[15.5px] font-semibold text-primary">
              Your payment QR starts here.
            </h3>
            <p className="text-[13px] text-secondary mt-1 max-w-[260px] leading-relaxed">
              Create your first QR and share it with customers.
            </p>
            <Button
              variant="primary"
              size="md"
              className="mt-4 h-11 rounded-xl px-5"
              onClick={() => handleStartCreate('manual')}
            >
              Create Payment QR
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentProfiles.map((profile) => (
              <QRCompactCard
                key={profile.id}
                profile={profile}
                onOpen={(p) => openFullscreen(p)}
                onMore={(p) => {
                  triggerHaptic(8);
                  setSheetProfile(p);
                }}
              />
            ))}
          </div>
        )}
      </section>

      <QRActionsSheet
        profile={sheetProfile}
        onClose={() => setSheetProfile(null)}
        onPreview={(p) => openFullscreen(p)}
        onEdit={handleEdit}
        onDuplicate={handleDuplicate}
        onDownload={handleDownload}
        onShare={handleShare}
        onDelete={(p) => setPendingDelete(p)}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteProfile(pendingDelete.id);
            addToast({ title: 'QR profile deleted', variant: 'info' });
          }
        }}
        title="Delete saved QR?"
        description={`"${pendingDelete?.profileName ?? ''}" will be permanently removed from this account.`}
        confirmLabel="Delete"
        destructive
      />
    </motion.div>
  );
}
