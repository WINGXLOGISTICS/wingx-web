import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { site } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'WingX Logistics', template: '%s | WingX Logistics' },
  description: 'Warehousing, transport and express services in Vietnam.',
  // Chỉ mở cho Google index khi ra mắt web thật (SPEC: yêu cầu chung).
  robots: site.indexable ? undefined : { index: false, follow: false },
  icons: {
    icon: [{ url: '/favicon.svg' }, { url: '/favicon.ico' }],
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
