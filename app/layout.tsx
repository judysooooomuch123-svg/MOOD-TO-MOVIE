import type { Metadata, Viewport } from 'next';
import { Inter, Diplomata_SC, Playfair_Display } from 'next/font/google';
import { AppProvider } from '@/context/AppContext';
import { MobileShell } from '@/components/MobileShell';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const diplomata = Diplomata_SC({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-diplomata',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  title: 'Mood-to-Movie',
  description: 'A private film archive — match films by colour and object.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Mood-to-Movie',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#080808',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} ${diplomata.variable} ${playfair.variable}`}
    >
      <body className={inter.className}>
        <AppProvider>
          <MobileShell>{children}</MobileShell>
        </AppProvider>
      </body>
    </html>
  );
}
