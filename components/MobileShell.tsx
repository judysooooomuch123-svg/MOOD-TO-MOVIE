'use client';

import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { getTheme } from '@/lib/theme';

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isDark } = useApp();
  const t = getTheme(isDark);

  return (
    <motion.div
      className="flex min-h-screen items-start justify-center"
      style={{
        background: t.bg,
        minHeight: '100svh',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      <div
        className="relative flex w-full flex-col overflow-x-hidden overflow-y-auto"
        style={{
          maxWidth: '390px',
          height: '100svh',
          minHeight: '100svh',
          background: t.bg,
        }}
      >
        <div key={pathname} className="flex min-h-0 flex-1 flex-col">
          {children}
        </div>
      </div>
    </motion.div>
  );
}
