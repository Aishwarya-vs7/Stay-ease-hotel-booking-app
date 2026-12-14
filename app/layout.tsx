import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'StayEase — Curated Hotel Search & Booking',
  description: 'Curated coastal and luxury hotel search, room selection, and seamless trip management.',
  openGraph: {
    title: 'StayEase — Curated Hotel Search & Booking',
    description: 'Curated coastal and luxury hotel search, room selection, and seamless trip management.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StayEase — Curated Hotel Search & Booking',
    description: 'Curated coastal and luxury hotel search, room selection, and seamless trip management.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${dmSans.variable}`}>
      <body
        suppressHydrationWarning
        className="bg-surface text-on-surface dark:bg-[#121518] dark:text-[#eff1f4] antialiased selection:bg-primary-fixed selection:text-on-primary-fixed min-h-screen"
      >
        {children}
      </body>
    </html>
  );
}
