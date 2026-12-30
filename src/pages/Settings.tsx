import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sun,
  Moon,
  Monitor,
  Users,
  Store,
  Download,
  Upload,
  Trash2,
  ChevronRight,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { Select } from '@/components/ui/Input';
import { useAppStore } from '@/store/app-store';
import { triggerDownload } from '@/lib/export';
import { triggerHaptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';
import type { SavedQRProfile, ThemeMode } from '@/types';

export function Settings() {
  const navigate = useNavigate();
  const importRef = useRef<HTMLInputElement | null>(null);

  const settings = useAppStore((s) => s.settings);
  const profiles = useAppStore((s) => s.profiles);
  const users = useAppStore((s) => s.users);
  const activeUserId = useAppStore((s) => s.activeUserId);
  const businessProfile = useAppStore((s) => s.businessProfile);
  const setTheme = useAppStore((s) => s.setTheme);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const setAccountSheetOpen = useAppStore((s) => s.setAccountSheetOpen);
  const importProfiles = useAppStore((s) => s.importProfiles);
  const clearActiveUserData = useAppStore((s) => s.clearActiveUserData);
  const addToast = useAppStore((s) => s.addToast);

  const [confirmClear, setConfirmClear] = useState(false);

  const activeUser = users.find((u) => u.id === activeUserId) ?? users[0];

  const themeOptions: { mode: ThemeMode; label: string; icon: typeof Sun }[] = [
    { mode: 'light', label: 'Light', icon: Sun },
    { mode: 'dark', label: 'Dark', icon: Moon },
    { mode: 'system', label: 'System', icon: Monitor },
  ];

  const handleExport = () => {
    const payload = {
      app: 'UPI Smart QR',
      version: 2,
      account: activeUser?.name ?? 'User',
      exportedAt: new Date().toISOString(),
      profiles,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    try {
      triggerDownload(url, `upi-smart-qr-backup-${new Date().toISOString().slice(0, 10)}.json`);
      addToast({ title: 'Profiles exported', variant: 'success' });
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: SavedQRProfile[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.profiles)
          ? parsed.profiles
          : [];
      const count = importProfiles(list);
      if (count > 0) {
        addToast({ title: `Imported ${count} profile(s)`, variant: 'success' });
      } else {
        addToast({ title: 'No valid profiles found', variant: 'warning' });
      }
    } catch {
      addToast({ title: 'Import failed', variant: 'error' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-5 pb-4"
    >
      <div className="pt-1">
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-primary leading-tight">
          Settings
        </h1>
        <p className="text-[13px] text-secondary mt-0.5">
          Accounts, appearance, and preferences.
        </p>
      </div>

      {/* Multi-User Account Section */}
      <section className="space-y-2">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-secondary px-1">
          Accounts ({users.length})
        </p>
        <div className="rounded-2xl border border-subtle bg-surface divide-y divide-subtle overflow-hidden shadow-card">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              setAccountSheetOpen(true);
            }}
            className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-muted/40 active:bg-muted transition-colors focus-ring"
          >
            <div
              className="h-10 w-10 rounded-full text-white flex items-center justify-center text-[14px] font-semibold shrink-0"
              style={{ backgroundColor: activeUser?.avatarColor ?? '#087F5B' }}
            >
              {activeUser?.name.slice(0, 2).toUpperCase() ?? 'MS'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-semibold text-primary truncate">
                {activeUser?.name ?? 'My Shop'}
              </p>
              <p className="text-[12px] text-secondary truncate">
                Switch or add local user accounts
              </p>
            </div>
            <div className="flex items-center gap-1 text-secondary shrink-0">
              <Users className="h-4 w-4" />
              <ChevronRight className="h-4 w-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/business-profile')}
            className="w-full h-[54px] px-4 flex items-center justify-between text-left hover:bg-muted/40 active:bg-muted transition-colors focus-ring"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Store className="h-[18px] w-[18px] text-secondary shrink-0" />
              <span className="text-[14.5px] font-medium text-primary truncate">
                Business Profile
              </span>
            </span>
            <span className="flex items-center gap-1 text-[12.5px] text-secondary shrink-0">
              <span className="truncate max-w-[110px]">
                {businessProfile.businessName || 'Set up'}
              </span>
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      </section>

      {/* Appearance */}
      <section className="space-y-2">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-secondary px-1">
          Appearance
        </p>
        <div className="rounded-2xl border border-subtle bg-surface p-3 shadow-card">
          <div className="grid grid-cols-3 gap-2">
            {themeOptions.map(({ mode, label, icon: Icon }) => {
              const active = settings.theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setTheme(mode);
                  }}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1.5 h-[68px] rounded-xl border text-[12.5px] font-medium transition-all focus-ring active:scale-[0.97]',
                    active
                      ? 'border-brand bg-brand-soft text-brand'
                      : 'border-subtle bg-surface text-secondary hover:text-primary'
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* QR Preferences */}
      <section className="space-y-2">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-secondary px-1">
          QR preferences
        </p>
        <div className="rounded-2xl border border-subtle bg-surface p-4 space-y-3 shadow-card">
          <Select
            label="Default QR size"
            value={String(settings.defaultQrSize)}
            onChange={(e) => updateSettings({ defaultQrSize: Number(e.target.value) })}
            className="h-11 rounded-xl"
          >
            <option value="200">Compact (200px)</option>
            <option value="220">Standard (220px)</option>
            <option value="240">Large (240px)</option>
            <option value="260">Extra Large (260px)</option>
          </Select>

          <div className="border-t border-subtle pt-2">
            <Toggle
              label="Show UPI Smart QR branding"
              checked={settings.defaultShowBranding}
              onChange={(val) => updateSettings({ defaultShowBranding: val })}
            />
          </div>
        </div>
      </section>

      {/* Data */}
      <section className="space-y-2">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-secondary px-1">
          Data ({profiles.length} saved)
        </p>

        <input
          ref={importRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            void handleImportFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <div className="rounded-2xl border border-subtle bg-surface divide-y divide-subtle overflow-hidden shadow-card">
          <button
            type="button"
            disabled={profiles.length === 0}
            onClick={handleExport}
            className="w-full h-[52px] px-4 flex items-center justify-between text-[14.5px] font-medium text-primary hover:bg-muted/40 disabled:opacity-45 transition-colors focus-ring"
          >
            <span className="flex items-center gap-3">
              <Download className="h-[18px] w-[18px] text-secondary" />
              <span>Export saved profiles</span>
            </span>
            <ChevronRight className="h-4 w-4 text-secondary" />
          </button>

          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="w-full h-[52px] px-4 flex items-center justify-between text-[14.5px] font-medium text-primary hover:bg-muted/40 transition-colors focus-ring"
          >
            <span className="flex items-center gap-3">
              <Upload className="h-[18px] w-[18px] text-secondary" />
              <span>Import profiles</span>
            </span>
            <ChevronRight className="h-4 w-4 text-secondary" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="w-full h-[52px] px-4 flex items-center gap-3 text-[14.5px] font-medium text-status-error hover:bg-red-500/10 transition-colors focus-ring"
          >
            <Trash2 className="h-[18px] w-[18px]" />
            <span>Clear this account&apos;s data</span>
          </button>
        </div>
      </section>

      {/* About */}
      <section className="space-y-2">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-secondary px-1">
          About
        </p>
        <div className="rounded-2xl border border-subtle bg-surface divide-y divide-subtle overflow-hidden shadow-card">
          <div className="px-4 py-3.5 flex items-start gap-3">
            <ShieldCheck className="h-[18px] w-[18px] text-brand shrink-0 mt-0.5" />
            <div>
              <p className="text-[13.5px] font-semibold text-primary">Private &amp; Local-First</p>
              <p className="text-[12px] text-secondary mt-0.5 leading-relaxed">
                All QR decoding, logos, and user accounts stay strictly on your phone. Never asks
                for UPI PINs, OTPs, or banking passwords.
              </p>
            </div>
          </div>

          <div className="px-4 py-3.5 flex items-center justify-between text-[13.5px]">
            <span className="flex items-center gap-3 text-primary font-medium">
              <Info className="h-[18px] w-[18px] text-secondary" />
              <span>Version</span>
            </span>
            <span className="font-mono text-[12px] text-secondary">v2.0 · PWA Ready</span>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          clearActiveUserData();
          addToast({ title: 'Account data cleared', variant: 'info' });
        }}
        title="Clear this account's data?"
        description={`All saved QR codes and business profile details inside "${activeUser?.name ?? 'this account'}" will be removed.`}
        confirmLabel="Clear data"
        destructive
      />
    </motion.div>
  );
}
