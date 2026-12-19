import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { RevealOnScroll } from '@/components/shared/RevealOnScroll';
import { ContactClicks } from '@/components/shared/ContactClicks';
import { SourceCapture } from '@/components/shared/SourceCapture';
import { umamiScript } from '@/lib/analytics';
import { privacyState } from '@/lib/privacy';
import { getSiteData } from '@/lib/sanity';
import { OG_IMAGE, SITE_NAME, siteDescription } from '@/lib/seo';
import { site } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: siteDescription,
  // Thẻ chia sẻ mặc định cho trang không tự khai (trang lỗi, trang đã gửi). SPEC R8 Đợt 1.
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE] },
  // Chỉ mở cho Google index khi ra mắt web thật (SPEC: yêu cầu chung).
  robots: site.indexable ? undefined : { index: false, follow: false },
  icons: {
    // ?v=2: favicon nền trong suốt (18/12/2026). File cache 1 năm, đổi địa chỉ để trình duyệt tải lại.
    icon: [{ url: '/favicon.svg?v=2' }, { url: '/favicon.ico?v=2' }],
    apple: '/apple-touch-icon.png',
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { settings, privacy, posts } = await getSiteData();
  const showPrivacy = privacyState(privacy, site.env) !== 'hidden';
  // Mục Blog chỉ hiện khi đã có bài tiếng Anh (SPEC R9).
  const showBlog = posts.length > 0;
  // Umami chỉ chạy trên web thật (SPEC R12 Đợt 2).
  const umami = umamiScript(site.env, process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID, site.url);
  return (
    // suppressHydrationWarning: lớp "js" do đoạn script dưới gắn trước khi React chạy.
    <html lang="en" suppressHydrationWarning>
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
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader showBlog={showBlog} />
        <main id="main">{children}</main>
        <RevealOnScroll />
        <SourceCapture />
        <ContactClicks />
        <SiteFooter settings={settings} showPrivacy={showPrivacy} showBlog={showBlog} />
      </body>
    </html>
  );
}
