import type { Metadata } from 'next';
import { Caveat, Fraunces, Geist, Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/AppContext';
import { AppShell } from '@/components/AppShell';
import { CookieBanner } from '@/components/CookieBanner';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const caveat = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
  weight: ['700'],
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://zivanahub.com'),
  alternates: {
    canonical: '/',
  },
  title: 'ZivanaHub — Creator Commerce & Digital Storefront Studio',
  description:
    'Turn your knowledge into global digital income. Sell ebooks, video courses, UI kits, 1:1 bookings & paid communities with instant delivery and T+1 bank payouts.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icon-192x192.png', type: 'image/png', sizes: '192x192' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  verification: {
    google: 'eKukjB4tdQZXVH1m2N59GzwSB9Uxj0rqSs1iINPN7eU',
  },
  openGraph: {
    type: 'website',
    siteName: 'ZivanaHub',
    title: 'ZivanaHub — Turn your knowledge into global digital income',
    description:
      'The all-in-one storefront studio for African and global creators. Sell ebooks, video courses, UI kits, 1:1 bookings & paid communities with automated delivery and T+1 bank payouts.',
    url: '/',
    images: [
      {
        url: '/og-zivanahub.jpg',
        width: 1200,
        height: 630,
        alt: 'ZivanaHub — Creator Commerce & Digital Storefront Studio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ZivanaHub — Turn your knowledge into global digital income',
    description:
      'Sell ebooks, video courses, UI kits, 1:1 bookings & paid communities in NGN, USD, GHS & KES with T+1 bank payouts.',
    images: ['/og-zivanahub.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jakarta.variable} ${fraunces.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <AppProvider>
          <AppShell>{children}</AppShell>
          <CookieBanner />
        </AppProvider>
      </body>
    </html>
  );
}
