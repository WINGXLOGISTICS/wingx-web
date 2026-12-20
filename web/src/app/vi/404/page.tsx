import type { Metadata } from 'next';
import { NotFoundBody } from '@/components/pages/NotFoundBody';
import { notFoundText } from '@/content/not-found';

// Trang 404 tiếng Việt: hosting trả file này cho địa chỉ /vi/... không có (hosting/common.htaccess).
// Không lập chỉ mục, không nằm trong sitemap.
export const metadata: Metadata = {
  title: notFoundText.vi.meta,
  robots: { index: false, follow: true },
};

export default function NotFoundVi() {
  return <NotFoundBody locale="vi" />;
}
