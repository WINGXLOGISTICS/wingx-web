import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { optOutPage } from '@/lib/staff-opt-out';

// Xuất tĩnh thành /khong-dem/index.html lúc build (SPEC R22). Dùng route thay cho page.tsx vì layout
// gốc tải Umami ở mọi trang, còn trang này không được tự tính một lượt xem.
// Địa chỉ cố ý không có trong lib/i18n/routes.ts, sitemap.ts, menu, chân trang và robots.txt.
export const dynamic = 'force-static';

export async function GET() {
  const tokens = await readFile(path.join(process.cwd(), '../packages/ui/tokens.css'), 'utf8');
  return new Response(optOutPage(tokens), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
