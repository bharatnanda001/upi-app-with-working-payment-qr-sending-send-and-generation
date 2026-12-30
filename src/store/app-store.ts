import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppSettings,
  BusinessProfile,
  PaymentSource,
  QRConfig,
  SavedQRProfile,
  ThemeMode,
  ToastMessage,
  UserAccount,
  UserWorkspaceData,
} from '@/types';
import { createId } from '@/lib/utils';

export const AVATAR_COLORS = [
  '#087F5B',
  '#0F766E',
  '#1D4ED8',
  '#4338CA',
  '#B45309',
  '#BE123C',
  '#334155',
];

export const DEFAULT_QR_CONFIG: QRConfig = {
  profileName: '',
  payeeName: '',
  upiId: '',
  amount: '',
  allowCustomerAmount: false,
  note: '',
  orderRef: '',
  logoDataUrl: null,
  display: {
    showBusinessName: true,
    showAmount: true,
    showUpiId: true,
    showNote: true,
    showBranding: true,
    embedLogo: true,
  },
  appearance: {
    fgColor: '#111827',
    bgColor: '#FFFFFF',
    size: 240,
    errorCorrection: 'M',
  },
  customMessage: 'Open your UPI app and scan to pay.',
};

export const DEFAULT_BUSINESS_PROFILE: BusinessProfile = {
  businessName: '',
  upiId: '',
  logoDataUrl: null,
  description: '',
  defaultNote: '',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  defaultQrSize: 240,
  defaultErrorCorrection: 'M',
  defaultShowBranding: true,
  defaultExportFormat: 'png',
  defaultExportScale: 3,
};

const DEFAULT_USER_ID = 'default-user';

function createDefaultUser(): UserAccount {
  return {
    id: DEFAULT_USER_ID,
    name: 'My Shop',
    roleLabel: 'Owner',
    avatarColor: AVATAR_COLORS[0],
    createdAt: new Date().toISOString(),
  };
}

function emptyWorkspace(): UserWorkspaceData {
  return {
    profiles: [],
    businessProfile: { ...DEFAULT_BUSINESS_PROFILE },
  };
}

interface AppState {
  // Multi-user persisted state
  users: UserAccount[];
  activeUserId: string;
  workspaces: Record<string, UserWorkspaceData>;
  settings: AppSettings;

  // Derived-sync convenience mirrors of active user's workspace
  profiles: SavedQRProfile[];
  businessProfile: BusinessProfile;

  // Ephemeral UI & editor state
  draftConfig: QRConfig;
  draftSource: PaymentSource;
  editingProfileId: string | null;
  lastGeneratedConfig: QRConfig | null;
  fullscreenConfig: QRConfig | null;
  accountSheetOpen: boolean;
  toasts: ToastMessage[];

  // Multi-user actions
  setAccountSheetOpen: (open: boolean) => void;
  addUser: (input: { name: string; roleLabel?: string; avatarColor?: string }) => UserAccount;
  updateUser: (id: string, partial: Partial<Pick<UserAccount, 'name' | 'roleLabel' | 'avatarColor'>>) => void;
  switchUser: (id: string) => void;
  deleteUser: (id: string) => boolean;

  // Theme & settings
  setTheme: (theme: ThemeMode) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;

  // Business profile (scoped to active user)
  saveBusinessProfile: (profile: BusinessProfile) => void;

  // Draft editor
  setDraftConfig: (config: Partial<QRConfig>) => void;
  setDraftDisplay: (partial: Partial<QRConfig['display']>) => void;
  setDraftAppearance: (partial: Partial<QRConfig['appearance']>) => void;
  setDraftSource: (source: PaymentSource) => void;
  loadProfileIntoDraft: (profile: SavedQRProfile) => void;
  applyBusinessProfileToDraft: () => void;
  resetDraft: () => void;

  // Saved profiles CRUD (scoped to active user)
  saveProfile: (config: QRConfig, source: PaymentSource) => SavedQRProfile;
  duplicateProfile: (id: string) => SavedQRProfile | null;
  deleteProfile: (id: string) => void;
  importProfiles: (profiles: SavedQRProfile[]) => number;
  clearActiveUserData: () => void;
  clearAllData: () => void;

  // Result & Fullscreen display
  setLastGeneratedConfig: (config: QRConfig | null) => void;
  openFullscreen: (config: QRConfig) => void;
  closeFullscreen: () => void;

  // Toasts
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const initialUser = createDefaultUser();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const writeActiveWorkspace = (updater: (ws: UserWorkspaceData) => UserWorkspaceData) => {
        set((state) => {
          const userId = state.activeUserId;
          const currentWs = state.workspaces[userId] ?? {
            profiles: state.profiles,
            businessProfile: state.businessProfile,
          };
          const nextWs = updater(currentWs);
          return {
            workspaces: { ...state.workspaces, [userId]: nextWs },
            profiles: nextWs.profiles,
            businessProfile: nextWs.businessProfile,
          };
        });
      };

      return {
        users: [initialUser],
        activeUserId: initialUser.id,
        workspaces: { [initialUser.id]: emptyWorkspace() },
        settings: DEFAULT_SETTINGS,

        profiles: [],
        businessProfile: { ...DEFAULT_BUSINESS_PROFILE },

        draftConfig: { ...DEFAULT_QR_CONFIG },
        draftSource: 'manual',
        editingProfileId: null,
        lastGeneratedConfig: null,
        fullscreenConfig: null,
        accountSheetOpen: false,
        toasts: [],

        setAccountSheetOpen: (open) => set({ accountSheetOpen: open }),

        addUser: ({ name, roleLabel, avatarColor }) => {
          const users = get().users;
          const newUser: UserAccount = {
            id: createId(),
            name: name.trim() || `User ${users.length + 1}`,
            roleLabel: roleLabel?.trim() || 'Merchant',
            avatarColor: avatarColor || AVATAR_COLORS[users.length % AVATAR_COLORS.length],
            createdAt: new Date().toISOString(),
          };
          const ws = emptyWorkspace();
          set((state) => ({
            users: [...state.users, newUser],
            workspaces: { ...state.workspaces, [newUser.id]: ws },
            activeUserId: newUser.id,
            profiles: ws.profiles,
            businessProfile: ws.businessProfile,
            editingProfileId: null,
            lastGeneratedConfig: null,
            draftConfig: { ...DEFAULT_QR_CONFIG },
            draftSource: 'manual',
          }));
          return newUser;
        },

        updateUser: (id, partial) =>
          set((state) => ({
            users: state.users.map((u) => (u.id === id ? { ...u, ...partial } : u)),
          })),

        switchUser: (id) => {
          const state = get();
          if (!state.users.some((u) => u.id === id)) return;
          const ws = state.workspaces[id] ?? emptyWorkspace();
          set({
            activeUserId: id,
            profiles: ws.profiles,
            businessProfile: ws.businessProfile,
            editingProfileId: null,
            lastGeneratedConfig: null,
            draftConfig: {
              ...DEFAULT_QR_CONFIG,
              payeeName: ws.businessProfile.businessName || '',
              upiId: ws.businessProfile.upiId || '',
              logoDataUrl: ws.businessProfile.logoDataUrl ?? null,
              note: ws.businessProfile.defaultNote || '',
              display: {
                ...DEFAULT_QR_CONFIG.display,
                showBranding: state.settings.defaultShowBranding,
              },
              appearance: {
                ...DEFAULT_QR_CONFIG.appearance,
                size: state.settings.defaultQrSize,
                errorCorrection: state.settings.defaultErrorCorrection,
              },
            },
            draftSource: 'manual',
          });
        },

        deleteUser: (id) => {
          const state = get();
          if (state.users.length <= 1) return false;
          const remainingUsers = state.users.filter((u) => u.id !== id);
          const nextWorkspaces = { ...state.workspaces };
          delete nextWorkspaces[id];
          const nextActiveId =
            state.activeUserId === id ? remainingUsers[0].id : state.activeUserId;
          const nextWs = nextWorkspaces[nextActiveId] ?? emptyWorkspace();

          set({
            users: remainingUsers,
            workspaces: nextWorkspaces,
            activeUserId: nextActiveId,
            profiles: nextWs.profiles,
            businessProfile: nextWs.businessProfile,
            editingProfileId: null,
            lastGeneratedConfig: null,
          });
          return true;
        },

        setTheme: (theme) =>
          set((state) => ({
            settings: { ...state.settings, theme },
          })),

        updateSettings: (partial) =>
          set((state) => ({
            settings: { ...state.settings, ...partial },
          })),

        saveBusinessProfile: (profile) => {
          writeActiveWorkspace((ws) => ({ ...ws, businessProfile: profile }));
        },

        setDraftConfig: (config) =>
          set((state) => ({
            draftConfig: { ...state.draftConfig, ...config },
          })),

        setDraftDisplay: (partial) =>
          set((state) => ({
            draftConfig: {
              ...state.draftConfig,
              display: { ...state.draftConfig.display, ...partial },
            },
          })),

        setDraftAppearance: (partial) =>
          set((state) => ({
            draftConfig: {
              ...state.draftConfig,
              appearance: { ...state.draftConfig.appearance, ...partial },
            },
          })),

        setDraftSource: (source) => set({ draftSource: source }),

        loadProfileIntoDraft: (profile) =>
          set({
            editingProfileId: profile.id,
            draftSource: profile.source ?? 'manual',
            draftConfig: {
              id: profile.id,
              profileName: profile.profileName,
              payeeName: profile.payeeName,
              upiId: profile.upiId,
              amount: profile.amount,
              allowCustomerAmount: profile.allowCustomerAmount,
              note: profile.note,
              orderRef: profile.orderRef,
              logoDataUrl: profile.logoDataUrl,
              display: { ...profile.display },
              appearance: { ...profile.appearance },
              customMessage: profile.customMessage ?? DEFAULT_QR_CONFIG.customMessage,
            },
          }),

        applyBusinessProfileToDraft: () => {
          const bp = get().businessProfile;
          set((state) => ({
            draftConfig: {
              ...state.draftConfig,
              payeeName: bp.businessName || state.draftConfig.payeeName,
              upiId: bp.upiId || state.draftConfig.upiId,
              logoDataUrl: bp.logoDataUrl ?? state.draftConfig.logoDataUrl,
              note: state.draftConfig.note || bp.defaultNote,
            },
          }));
        },

        resetDraft: () => {
          const { settings, businessProfile } = get();
          set({
            editingProfileId: null,
            draftSource: 'manual',
            draftConfig: {
              ...DEFAULT_QR_CONFIG,
              payeeName: businessProfile.businessName || '',
              upiId: businessProfile.upiId || '',
              logoDataUrl: businessProfile.logoDataUrl ?? null,
              note: businessProfile.defaultNote || '',
              display: {
                ...DEFAULT_QR_CONFIG.display,
                showBranding: settings.defaultShowBranding,
              },
              appearance: {
                ...DEFAULT_QR_CONFIG.appearance,
                size: settings.defaultQrSize,
                errorCorrection: settings.defaultErrorCorrection,
              },
            },
          });
        },

        saveProfile: (config, source) => {
          const now = new Date().toISOString();
          const editingId = get().editingProfileId;
          const existing = editingId
            ? get().profiles.find((p) => p.id === editingId)
            : undefined;

          const profileName =
            config.profileName?.trim() ||
            (config.allowCustomerAmount
              ? `${config.payeeName || 'UPI'} — Any Amount`
              : config.amount
                ? `${config.payeeName || 'UPI'} — ₹${Number(config.amount).toLocaleString('en-IN')}`
                : config.payeeName || 'Payment QR');

          if (existing) {
            const updated: SavedQRProfile = {
              ...config,
              id: existing.id,
              profileName,
              source,
              createdAt: existing.createdAt,
              updatedAt: now,
            };
            writeActiveWorkspace((ws) => ({
              ...ws,
              profiles: ws.profiles.map((p) => (p.id === existing.id ? updated : p)),
            }));
            set({ editingProfileId: existing.id, lastGeneratedConfig: updated });
            return updated;
          }

          const created: SavedQRProfile = {
            ...config,
            id: createId(),
            profileName,
            source,
            createdAt: now,
            updatedAt: now,
          };
          writeActiveWorkspace((ws) => ({
            ...ws,
            profiles: [created, ...ws.profiles],
          }));
          set({ editingProfileId: created.id, lastGeneratedConfig: created });
          return created;
        },

        duplicateProfile: (id) => {
          const target = get().profiles.find((p) => p.id === id);
          if (!target) return null;
          const now = new Date().toISOString();
          const copy: SavedQRProfile = {
            ...target,
            id: createId(),
            profileName: `${target.profileName} (Copy)`,
            createdAt: now,
            updatedAt: now,
          };
          writeActiveWorkspace((ws) => ({
            ...ws,
            profiles: [copy, ...ws.profiles],
          }));
          return copy;
        },

        deleteProfile: (id) => {
          writeActiveWorkspace((ws) => ({
            ...ws,
            profiles: ws.profiles.filter((p) => p.id !== id),
          }));
          set((state) => ({
            editingProfileId: state.editingProfileId === id ? null : state.editingProfileId,
          }));
        },

        importProfiles: (incoming) => {
          const existingIds = new Set(get().profiles.map((p) => p.id));
          const sanitized = incoming
            .filter((item) => item && typeof item.upiId === 'string' && typeof item.payeeName === 'string')
            .map((item) => ({
              ...DEFAULT_QR_CONFIG,
              ...item,
              id: existingIds.has(item.id) ? createId() : item.id || createId(),
              display: { ...DEFAULT_QR_CONFIG.display, ...item.display },
              appearance: { ...DEFAULT_QR_CONFIG.appearance, ...item.appearance },
              createdAt: item.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              source: item.source === 'upload' ? 'upload' : 'manual',
            })) as SavedQRProfile[];

          if (sanitized.length > 0) {
            writeActiveWorkspace((ws) => ({
              ...ws,
              profiles: [...sanitized, ...ws.profiles],
            }));
          }
          return sanitized.length;
        },

        clearActiveUserData: () => {
          writeActiveWorkspace(() => emptyWorkspace());
          set({
            editingProfileId: null,
            lastGeneratedConfig: null,
            draftConfig: { ...DEFAULT_QR_CONFIG },
            draftSource: 'manual',
          });
        },

        clearAllData: () => {
          const freshUser = createDefaultUser();
          const ws = emptyWorkspace();
          set({
            users: [freshUser],
            activeUserId: freshUser.id,
            workspaces: { [freshUser.id]: ws },
            profiles: ws.profiles,
            businessProfile: ws.businessProfile,
            editingProfileId: null,
            lastGeneratedConfig: null,
            draftConfig: { ...DEFAULT_QR_CONFIG },
            draftSource: 'manual',
          });
        },

        setLastGeneratedConfig: (config) => set({ lastGeneratedConfig: config }),
        openFullscreen: (config) => set({ fullscreenConfig: config }),
        closeFullscreen: () => set({ fullscreenConfig: null }),

        addToast: (toast) => {
          const id = createId();
          set((state) => ({
            toasts: [...state.toasts.slice(-3), { ...toast, id }],
          }));
          setTimeout(() => {
            get().removeToast(id);
          }, 3400);
        },

        removeToast: (id) =>
          set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
          })),
      };
    },
    {
      name: 'upi-smart-qr-storage-v2',
      partialize: (state) => ({
        users: state.users,
        activeUserId: state.activeUserId,
        workspaces: state.workspaces,
        settings: state.settings,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // Ensure active user's workspace mirrors are synced on reload
        const validUser = state.users.find((u) => u.id === state.activeUserId) ?? state.users[0];
        if (validUser) {
          const ws = state.workspaces[validUser.id] ?? emptyWorkspace();
          state.activeUserId = validUser.id;
          state.profiles = ws.profiles;
          state.businessProfile = ws.businessProfile;
        }
      },
    }
  )
);
