import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteChrome } from '@/components/SiteChrome';
import { OG_LOCALE } from '@/lib/i18n/locales';
import { OG_IMAGE, SITE_NAME, seoText } from '@/lib/seo';

// Thẻ chia sẻ mặc định cho trang tiếng Việt không tự khai (404, đã gửi, lỗi): mô tả và og:locale
// tiếng Việt thay cho bản tiếng Anh của layout gốc. Trang có pageMeta vẫn dùng thẻ riêng.
export const metadata: Metadata = {
  description: seoText.vi.siteDescription,
  openGraph: { type: 'website', siteName: SITE_NAME, locale: OG_LOCALE.vi, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE] },
};

// Trang tiếng Việt (SPEC R14). <html lang="vi"> do scripts/html-lang.mjs ghi lúc build.
export default function VietnameseLayout({ children }: { children: ReactNode }) {
  return <SiteChrome locale="vi">{children}</SiteChrome>;
}
