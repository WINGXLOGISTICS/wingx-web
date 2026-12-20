import type { Metadata } from 'next';
import { SiteChrome } from '@/components/SiteChrome';
import { NotFoundBody } from '@/components/pages/NotFoundBody';
import { notFoundText } from '@/content/not-found';

// Build xuất ra 404.html; hosting trỏ ErrorDocument 404 tới file này (hosting/common.htaccess).
// Tiếng Việt là mặc định (SPEC R18 mục 2); địa chỉ /en/... không có thì hosting trả /en/404/.
// Next tự thêm <meta name="robots" content="noindex"> cho trang này.
export const metadata: Metadata = { title: notFoundText.vi.meta };

export default function NotFound() {
  // Trang lỗi nằm ngoài layout từng ngôn ngữ nên tự gọi khung chung (SPEC R14).
  return (
    <SiteChrome locale="vi">
      <NotFoundBody locale="vi" />
    </SiteChrome>
  );
}
