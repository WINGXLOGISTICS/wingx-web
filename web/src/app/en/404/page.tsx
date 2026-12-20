import type { Metadata } from 'next';
import { NotFoundBody } from '@/components/pages/NotFoundBody';
import { notFoundText } from '@/content/not-found';

// Trang 404 tiếng Anh: hosting trả file này cho địa chỉ /en/... không có (hosting/common.htaccess).
// Không lập chỉ mục, không nằm trong sitemap.
export default function NotFoundEn() {
  return <NotFoundBody locale="en" />;
}

export const metadata: Metadata = {
  title: notFoundText.en.meta,
  robots: { index: false, follow: true },
};
