import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { umamiScript } from '@/lib/analytics';
import { OG_IMAGE, SITE_NAME, seoText } from '@/lib/seo';
import { site } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  // Tiếng Việt là mặc định (SPEC R18 mục 2); layout bản Anh (app/en/layout.tsx) tự khai bản tiếng Anh.
  description: seoText.vi.siteDescription,
  // Thẻ chia sẻ mặc định cho trang không tự khai (trang lỗi, trang đã gửi). SPEC R8 Đợt 1.
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'vi_VN', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE] },
  // Chỉ mở cho Google index khi ra mắt web thật (SPEC: yêu cầu chung).
  robots: site.indexable ? undefined : { index: false, follow: false },
  icons: {
    // ?v=2: favicon nền trong suốt (18/12/2026). File cache 1 năm, đổi địa chỉ để trình duyệt tải lại.
    icon: [{ url: '/favicon.svg?v=2' }, { url: '/favicon.ico?v=2' }],
    apple: '/apple-touch-icon.png',
  },
};

// Layout gốc chỉ có <html>, <head>, <body>. Đầu trang và chân trang nằm ở layout từng ngôn ngữ
// (app/(vi)/layout.tsx, app/en/layout.tsx; SPEC R14, R18). <html lang> của trang /en/ do
// scripts/html-lang.mjs ghi lúc build.
export default function RootLayout({ children }: { children: ReactNode }) {
  // Umami chỉ chạy trên web thật (SPEC R12 Đợt 2).
  const umami = umamiScript(site.env, process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID, site.url);
  return (
    // suppressHydrationWarning: lớp "js" do đoạn script dưới gắn trước khi React chạy.
    <html lang="vi" suppressHydrationWarning>
      <head>
        {/* Ảnh kho nằm trên CDN của Sanity: mở kết nối sớm để ảnh đầu trang tải nhanh (LCP). */}
        <link rel="preconnect" href="https://cdn.sanity.io" />
        {/* Đánh dấu có JavaScript trước khi vẽ trang, để khối chỉ ẩn nội dung khi có JS. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
        {umami && (
          <script
            defer
            src={umami.src}
            data-website-id={umami.websiteId}
            data-domains={umami.domains}
          />
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
