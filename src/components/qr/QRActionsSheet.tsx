import { Eye, Pencil, Copy, Download, Trash2, Share2 } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { formatINR } from '@/lib/utils';
import type { SavedQRProfile } from '@/types';

export interface QRActionsSheetProps {
  profile: SavedQRProfile | null;
  onClose: () => void;
  onPreview: (profile: SavedQRProfile) => void;
  onEdit: (profile: SavedQRProfile) => void;
  onDuplicate: (profile: SavedQRProfile) => void;
  onDownload: (profile: SavedQRProfile) => void;
  onShare: (profile: SavedQRProfile) => void;
  onDelete: (profile: SavedQRProfile) => void;
}

export function QRActionsSheet({
  profile,
  onClose,
  onPreview,
  onEdit,
  onDuplicate,
  onDownload,
  onShare,
  onDelete,
}: QRActionsSheetProps) {
  if (!profile) {
    return <BottomSheet open={false} onClose={onClose}>{null}</BottomSheet>;
  }

  const num = Number(profile.amount);
  const hasFixed =
    !profile.allowCustomerAmount &&
    profile.amount !== '' &&
    Number.isFinite(num) &&
    num > 0;

  const actions = [
    {
      label: 'Display on Screen',
      icon: Eye,
      onClick: () => onPreview(profile),
    },
    {
      label: 'Share QR',
      icon: Share2,
      onClick: () => onShare(profile),
    },
    {
      label: 'Edit',
      icon: Pencil,
      onClick: () => onEdit(profile),
    },
    {
      label: 'Duplicate',
      icon: Copy,
      onClick: () => onDuplicate(profile),
    },
    {
      label: 'Download PNG',
      icon: Download,
      onClick: () => onDownload(profile),
    },
  ];

  return (
    <BottomSheet
      open={Boolean(profile)}
      onClose={onClose}
      title={profile.profileName}
      description={`${profile.upiId} · ${hasFixed ? formatINR(num) : 'Any amount'}`}
    >
      <div className="space-y-1">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                onClose();
                item.onClick();
              }}
              className="w-full h-12 px-3 rounded-xl flex items-center gap-3.5 text-[14.5px] font-medium text-primary hover:bg-muted active:bg-muted transition-colors focus-ring"
            >
              <Icon className="h-[18px] w-[18px] text-secondary" strokeWidth={1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="my-2 border-t border-subtle" />

        <button
          type="button"
          onClick={() => {
            onClose();
            onDelete(profile);
          }}
          className="w-full h-12 px-3 rounded-xl flex items-center gap-3.5 text-[14.5px] font-medium text-status-error hover:bg-red-500/10 active:bg-red-500/15 transition-colors focus-ring"
        >
          <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
          <span>Delete</span>
        </button>
      </div>
    </BottomSheet>
  );
}
