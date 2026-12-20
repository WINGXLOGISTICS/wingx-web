import type { ReactNode } from 'react';
import { SiteChrome } from '@/components/SiteChrome';

// Trang tiếng Việt (SPEC R14). <html lang="vi"> do scripts/html-lang.mjs ghi lúc build.
export default function VietnameseLayout({ children }: { children: ReactNode }) {
  return <SiteChrome locale="vi">{children}</SiteChrome>;
}
