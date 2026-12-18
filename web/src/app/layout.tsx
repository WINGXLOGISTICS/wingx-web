import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'WingX Logistics', template: '%s | WingX Logistics' },
  description:
    'Warehousing and transport for SMEs in Ho Chi Minh City and Dong Nai. See warehouse prices instantly, or talk to a real person.',
  // Chỉ mở cho Google index khi ra mắt web thật (SPEC: yêu cầu chung).
  robots: site.indexable ? undefined : { index: false, follow: false },
  icons: {
    icon: [{ url: '/favicon.svg' }, { url: '/favicon.ico' }],
    apple: '/apple-touch-icon.png',
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { settings } = await getSiteData();
  return (
    // suppressHydrationWarning: lớp "js" do đoạn script dưới gắn trước khi React chạy.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Đánh dấu có JavaScript trước khi vẽ trang, để khối chỉ ẩn nội dung khi có JS. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter settings={settings} />
      </body>
    </html>
  );
}
