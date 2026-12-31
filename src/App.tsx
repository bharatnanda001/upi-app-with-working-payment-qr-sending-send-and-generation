import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { QRDisplay } from '@/components/qr/QRDisplay';
import { ToastContainer } from '@/components/ui/Toast';
import { CreateQR } from '@/pages/CreateQR';
import { Admin } from '@/pages/Admin';
import { MyQRCodes } from '@/pages/MyQRCodes';
import { BusinessProfile } from '@/pages/BusinessProfile';
import { Settings } from '@/pages/Settings';
import { PayLink } from '@/pages/PayLink';
import { useAppStore } from '@/store/app-store';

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
        <Routes>
          {/* Standalone customer-facing short payment link page */}
          <Route path="/p/:code" element={<PayLink />} />

          {/* Merchant app shell */}
          <Route
            path="*"
            element={
              <>
                <AppShell>
                  <Routes>
                    <Route path="/" element={<CreateQR />} />
                    <Route path="/create" element={<CreateQR />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="/qr-codes" element={<MyQRCodes />} />
                    <Route path="/business-profile" element={<BusinessProfile />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </AppShell>
                <QRDisplay />
                <ToastContainer />
              </>
            }
          />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
