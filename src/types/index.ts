export type ThemeMode = 'light' | 'dark' | 'system';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export type PaymentSource = 'manual' | 'upload';

export interface QRDisplayOptions {
  showBusinessName: boolean;
  showAmount: boolean;
  showUpiId: boolean;
  showNote: boolean;
  showBranding: boolean;
  embedLogo: boolean;
}

export interface QRAppearance {
  fgColor: string;
  bgColor: string;
  size: number;
  errorCorrection: ErrorCorrectionLevel;
}

export interface QRConfig {
  id?: string;
  profileName: string;
  payeeName: string;
  upiId: string;
  amount: string;
  allowCustomerAmount: boolean;
  note: string;
  orderRef: string;
  logoDataUrl: string | null;
  display: QRDisplayOptions;
  appearance: QRAppearance;
  customMessage?: string;
}

export interface SavedQRProfile extends QRConfig {
  id: string;
  createdAt: string;
  updatedAt: string;
  source: PaymentSource;
}

export interface BusinessProfile {
  businessName: string;
  upiId: string;
  logoDataUrl: string | null;
  description: string;
  defaultNote: string;
}

export interface UserAccount {
  id: string;
  name: string;
  roleLabel?: string; // e.g., "Owner", "Counter 1", "Personal"
  avatarColor: string;
  createdAt: string;
}

export interface UserWorkspaceData {
  profiles: SavedQRProfile[];
  businessProfile: BusinessProfile;
}

export interface AppSettings {
  theme: ThemeMode;
  defaultQrSize: number;
  defaultErrorCorrection: ErrorCorrectionLevel;
  defaultShowBranding: boolean;
  defaultExportFormat: 'png' | 'svg';
  defaultExportScale: 2 | 3 | 4;
}

export interface DecodedUpiResult {
  raw: string;
  upiId: string;
  payeeName: string;
  amount: string;
  currency: string;
  note: string;
  orderRef: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}
