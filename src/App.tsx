import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { QRDisplay } from '@/components/qr/QRDisplay';
import { ToastContainer } from '@/components/ui/Toast';
import { CreateQR } from '@/pages/CreateQR';
import { useAppStore } from '@/store/app-store';

const Admin = lazy(() => import('@/pages/Admin').then((m) => ({ default: m.Admin })));
const QRReady = lazy(() => import('@/pages/QRReady').then((m) => ({ default: m.QRReady })));
const MyQRCodes = lazy(() => import('@/pages/MyQRCodes').then((m) => ({ default: m.MyQRCodes })));
const BusinessProfile = lazy(() =>
  import('@/pages/BusinessProfile').then((m) => ({ default: m.BusinessProfile }))
);
const Settings = lazy(() => import('@/pages/Settings').then((m) => ({ default: m.Settings })));

function PageFallback() {
  return (
    <div className="space-y-4 pt-2 animate-pulse" aria-hidden="true">
      <div className="h-7 w-40 rounded-lg bg-muted" />
      <div className="h-28 w-full rounded-2xl bg-muted" />
      <div className="h-20 w-full rounded-2xl bg-muted" />
    </div>
  );
}

function ThemeManager() {
  const theme = useAppStore((s) => s.settings.theme);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark = theme === 'dark' || (theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldBeDark);
    };

    apply();

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ThemeManager />
        <AppShell>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<CreateQR />} />
              <Route path="/create" element={<CreateQR />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/qr-ready" element={<QRReady />} />
              <Route path="/qr-codes" element={<MyQRCodes />} />
              <Route path="/business-profile" element={<BusinessProfile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppShell>
        <QRDisplay />
        <ToastContainer />
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
