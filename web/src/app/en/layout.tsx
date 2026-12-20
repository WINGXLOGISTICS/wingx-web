import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteChrome } from '@/components/SiteChrome';
import { OG_LOCALE } from '@/lib/i18n/locales';
import { OG_IMAGE, SITE_NAME, seoText } from '@/lib/seo';

// Thẻ chia sẻ mặc định cho trang tiếng Anh không tự khai (404, đã gửi, lỗi): layout gốc mặc định
// tiếng Việt (SPEC R18 mục 2). Trang có pageMeta vẫn dùng thẻ riêng.
export const metadata: Metadata = {
  description: seoText.en.siteDescription,
  openGraph: { type: 'website', siteName: SITE_NAME, locale: OG_LOCALE.en, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE] },
};

// Trang tiếng Anh, dưới /en/ (SPEC R18 mục 2). <html lang="en"> do scripts/html-lang.mjs ghi lúc build.
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteChrome locale="en">{children}</SiteChrome>;
}
