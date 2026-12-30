import type { ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { QrCode, FolderKanban, ShieldCheck, Settings, Sun, Moon } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { AccountSwitcherSheet } from './AccountSwitcherSheet';
import { useAppStore } from '@/store/app-store';
import { triggerHaptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';

const bottomNavItems = [
  { label: 'QR', to: '/', icon: QrCode },
  { label: 'My QR', to: '/qr-codes', icon: FolderKanban },
  { label: 'Admin', to: '/admin', icon: ShieldCheck },
];

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();

  const settings = useAppStore((s) => s.settings);
  const setTheme = useAppStore((s) => s.setTheme);
  const users = useAppStore((s) => s.users);
  const activeUserId = useAppStore((s) => s.activeUserId);
  const setAccountSheetOpen = useAppStore((s) => s.setAccountSheetOpen);

  const activeUser = users.find((u) => u.id === activeUserId) ?? users[0];

  const currentIsDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleTheme = () => {
    triggerHaptic(8);
    setTheme(currentIsDark ? 'light' : 'dark');
  };

  const isQRReady = location.pathname === '/qr-ready';

  return (
    <div className="min-h-[100dvh] bg-canvas text-primary flex flex-col items-center">
      {/* Subtle centered mobile app frame on desktop/tablet, full-width on smartphones */}
      <div className="w-full max-w-[540px] min-h-[100dvh] flex flex-col bg-canvas sm:border-x sm:border-subtle/70 sm:shadow-[0_0_60px_rgba(15,23,42,0.06)] dark:sm:shadow-[0_0_60px_rgba(0,0,0,0.45)] relative">
        {/* Compact Mobile Header (58px + safe top) */}
        {!isQRReady && (
          <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-subtle pt-safe">
            <div className="h-[58px] px-4 flex items-center justify-between gap-2">
              {/* Brand */}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex items-center gap-2.5 min-w-0 focus-ring rounded-xl py-1 -ml-1 px-1"
              >
                <BrandMark className="h-9 w-9 rounded-xl" />
                <div className="min-w-0 text-left leading-tight">
                  <p className="text-[15px] font-bold tracking-[-0.02em] text-primary truncate">
                    BNX-PAY
                  </p>
                  <p className="text-[9.5px] font-semibold tracking-[0.06em] uppercase text-secondary truncate">
                    Payment Demand App
                  </p>
                </div>
              </button>

              {/* Right compact controls */}
              <div className="flex items-center gap-1 shrink-0">
                {activeUser && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setAccountSheetOpen(true);
                    }}
                    aria-label={`Switch account (current: ${activeUser.name})`}
                    className="h-9 pl-1 pr-2.5 rounded-full border border-subtle bg-surface hover:bg-muted flex items-center gap-1.5 transition-colors focus-ring active:scale-[0.97]"
                  >
                    <span
                      className="h-6 w-6 rounded-full text-white text-[10.5px] font-semibold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: activeUser.avatarColor }}
                    >
                      {activeUser.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-[12px] font-medium text-primary max-w-[68px] truncate">
                      {activeUser.name}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={currentIsDark ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="h-10 w-10 rounded-full flex items-center justify-center text-secondary hover:text-primary hover:bg-muted transition-colors focus-ring active:scale-[0.96]"
                >
                  {currentIsDark ? (
                    <Sun className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  ) : (
                    <Moon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/settings')}
                  aria-label="Open settings"
                  className="h-10 w-10 rounded-full flex items-center justify-center text-secondary hover:text-primary hover:bg-muted transition-colors focus-ring active:scale-[0.96]"
                >
                  <Settings className="h-[18px] w-[18px]" strokeWidth={1.9} />
                </button>
              </div>
            </div>
          </header>
        )}

        {/* Main Scrollable Content */}
        <main
          className={cn(
            'flex-1 w-full px-4 sm:px-5 pt-4',
            isQRReady ? 'pb-8 pt-safe' : 'pb-nav-safe'
          )}
        >
          {children}
        </main>

        {/* Fixed 4-item Bottom Navigation Bar */}
        <nav
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[540px] z-40 bg-surface/95 backdrop-blur-md border-t border-subtle pb-safe"
          aria-label="Primary navigation"
        >
          <div className="h-[64px] px-2 grid grid-cols-3 items-center">
            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : item.to === '/create'
                    ? location.pathname === '/create' || location.pathname === '/qr-ready'
                    : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => triggerHaptic(6)}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 h-[50px] rounded-2xl mx-0.5 transition-all duration-150 focus-ring active:scale-[0.95]',
                    isActive
                      ? 'bg-brand-soft text-brand'
                      : 'text-secondary hover:text-primary'
                  )}
                >
                  <Icon
                    className="h-[20px] w-[20px]"
                    strokeWidth={isActive ? 2.25 : 1.75}
                  />
                  <span
                    className={cn(
                      'text-[11px] leading-none',
                      isActive ? 'font-semibold' : 'font-medium'
                    )}
                  >
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Multi-user Account Switcher Bottom Sheet */}
      <AccountSwitcherSheet />
    </div>
  );
}
