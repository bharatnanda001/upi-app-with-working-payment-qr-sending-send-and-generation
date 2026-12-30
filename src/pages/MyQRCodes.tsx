import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, QrCode, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Modal';
import { QRCompactCard } from '@/components/qr/QRCompactCard';
import { QRActionsSheet } from '@/components/qr/QRActionsSheet';
import { useAppStore } from '@/store/app-store';
import { generateUpiUri, buildWhatsAppShareUrl } from '@/lib/upi';
import { downloadRawQrPng } from '@/lib/export';
import { triggerHaptic } from '@/lib/haptics';
import type { SavedQRProfile } from '@/types';

export function MyQRCodes() {
  const navigate = useNavigate();
  const profiles = useAppStore((s) => s.profiles);
  const resetDraft = useAppStore((s) => s.resetDraft);
  const loadProfileIntoDraft = useAppStore((s) => s.loadProfileIntoDraft);
  const openFullscreen = useAppStore((s) => s.openFullscreen);
  const duplicateProfile = useAppStore((s) => s.duplicateProfile);
  const deleteProfile = useAppStore((s) => s.deleteProfile);
  const addToast = useAppStore((s) => s.addToast);

  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [sheetProfile, setSheetProfile] = useState<SavedQRProfile | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SavedQRProfile | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(
      (p) =>
        p.profileName.toLowerCase().includes(q) ||
        p.payeeName.toLowerCase().includes(q) ||
        p.upiId.toLowerCase().includes(q)
    );
  }, [profiles, search]);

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

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-primary leading-tight">
            My QR Codes
          </h1>
          <p className="text-[13px] text-secondary mt-0.5">
            Your saved payment profiles ({profiles.length})
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {profiles.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                if (searchOpen) setSearch('');
              }}
              aria-label="Search QR codes"
              className="h-10 w-10 rounded-full border border-subtle bg-surface flex items-center justify-center text-secondary hover:text-primary active:scale-[0.96] transition-all focus-ring"
            >
              {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>
          )}
          <Button
            variant="primary"
            size="sm"
            className="h-10 px-3.5 rounded-full"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              resetDraft();
              navigate('/create');
            }}
          >
            New QR
          </Button>
        </div>
      </div>

      {/* Collapsible Search Input */}
      {searchOpen && (
        <div className="relative">
          <Search className="h-4 w-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or UPI ID…"
            autoFocus
            className="w-full h-11 rounded-xl border border-subtle bg-surface pl-10 pr-4 text-[14.5px] text-primary placeholder:text-secondary/70 focus-ring"
          />
        </div>
      )}

      {/* List */}
      {profiles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-subtle bg-surface/60 px-6 py-12 flex flex-col items-center text-center mt-4">
          <div className="h-12 w-12 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mb-3">
            <QrCode className="h-6 w-6" strokeWidth={1.7} />
          </div>
          <h2 className="text-[16px] font-semibold text-primary">No saved QR codes yet</h2>
          <p className="text-[13px] text-secondary mt-1 max-w-[260px] leading-relaxed">
            Generate your first branded UPI QR code to keep it ready here.
          </p>
          <Button
            variant="primary"
            size="md"
            className="mt-5 h-11 rounded-xl px-5"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              resetDraft();
              navigate('/create');
            }}
          >
            Create Payment QR
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-subtle bg-surface p-8 text-center">
          <p className="text-[14.5px] font-semibold text-primary">No matching QR codes</p>
          <p className="text-[13px] text-secondary mt-1">Try a different search term.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => setSearch('')}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((profile) => (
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
        title="Delete QR profile?"
        description={`"${pendingDelete?.profileName ?? ''}" will be permanently removed from this account.`}
        confirmLabel="Delete"
        destructive
      />
    </motion.div>
  );
}
