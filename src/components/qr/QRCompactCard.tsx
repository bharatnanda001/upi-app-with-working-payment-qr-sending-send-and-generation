import { MoreVertical } from 'lucide-react';
import { QRCanvas } from './QRCanvas';
import { generateUpiUri } from '@/lib/upi';
import { formatINR } from '@/lib/utils';
import type { SavedQRProfile } from '@/types';

export interface QRCompactCardProps {
  profile: SavedQRProfile;
  onOpen: (profile: SavedQRProfile) => void;
  onMore: (profile: SavedQRProfile) => void;
}

export function QRCompactCard({ profile, onOpen, onMore }: QRCompactCardProps) {
  const uri = generateUpiUri({
    upiId: profile.upiId,
    payeeName: profile.payeeName,
    amount: profile.amount,
    note: profile.note,
    orderRef: profile.orderRef,
    allowCustomerAmount: profile.allowCustomerAmount,
  });

  const num = Number(profile.amount);
  const hasFixed =
    !profile.allowCustomerAmount &&
    profile.amount !== '' &&
    Number.isFinite(num) &&
    num > 0;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-subtle bg-surface p-3 shadow-card active:scale-[0.995] transition-transform">
      {/* Main tappable area opens full-screen display */}
      <button
        type="button"
        onClick={() => onOpen(profile)}
        className="flex items-center gap-3 flex-1 min-w-0 text-left focus-ring rounded-xl"
      >
        {/* Small QR thumbnail */}
        <div
          className="h-[58px] w-[58px] rounded-xl border border-subtle p-1 bg-white shrink-0 flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: profile.appearance.bgColor || '#FFFFFF' }}
        >
          <QRCanvas
            value={uri}
            size={48}
            fgColor={profile.appearance.fgColor}
            bgColor={profile.appearance.bgColor}
            errorCorrection={profile.appearance.errorCorrection}
            logoDataUrl={profile.display.embedLogo ? profile.logoDataUrl : null}
            margin={0}
          />
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {profile.logoDataUrl && (
              <img
                src={profile.logoDataUrl}
                alt=""
                className="h-4 w-4 rounded object-contain bg-white border border-subtle shrink-0"
              />
            )}
            <p className="text-[14.5px] font-semibold text-primary truncate leading-snug">
              {profile.profileName || profile.payeeName}
            </p>
          </div>
          <p className="font-mono text-[11.5px] text-secondary truncate mt-0.5">
            {profile.upiId}
          </p>
          <p className="text-[13.5px] font-bold text-brand tabular-nums mt-1 leading-none">
            {hasFixed ? formatINR(num) : 'Any amount'}
          </p>
        </div>
      </button>

      {/* Three-dot More button (44x44 touch target) */}
      <button
        type="button"
        onClick={() => onMore(profile)}
        aria-label={`More actions for ${profile.profileName}`}
        className="h-11 w-11 rounded-full flex items-center justify-center text-secondary hover:text-primary hover:bg-muted active:bg-muted transition-colors shrink-0 focus-ring"
      >
        <MoreVertical className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}
