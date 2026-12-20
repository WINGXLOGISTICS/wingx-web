import type { ReactNode } from 'react';
import { SiteChrome } from '@/components/SiteChrome';

// Trang tiếng Anh (SPEC R14). Nhóm route (en) không đổi địa chỉ: /about/ vẫn là /about/.
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteChrome locale="en">{children}</SiteChrome>;
}
