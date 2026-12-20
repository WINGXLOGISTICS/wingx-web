// Ghi <html lang="en"> cho mọi trang dưới out/en/ sau `next build` (SPEC R14 mục 5, R18 mục 2).
// Web chỉ có một layout gốc (Next cần vậy để trang 404 chạy khi xuất tĩnh), nên lang mặc định
// là "vi" (tiếng Việt ở gốc); bước này sửa lại cho trang tiếng Anh. Dùng: node scripts/html-lang.mjs web/out
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Đổi lang của thẻ <html> đầu tiên. */
export function setHtmlLang(html, lang) {
  return html.replace(/<html([^>]*?)\slang="[^"]*"/, `<html$1 lang="${lang}"`);
}

/** Đổi mọi file .html trong `dir` (cả thư mục con); trả số file đã đổi. */
export function setLangInDir(dir, lang) {
  if (!existsSync(dir)) return 0;
  let count = 0;
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) {
      count += setLangInDir(p, lang);
    } else if (name.endsWith('.html')) {
      const html = readFileSync(p, 'utf8');
      const next = setHtmlLang(html, lang);
      if (next !== html) {
        writeFileSync(p, next);
        count += 1;
      }
    }
  }
  return count;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ?? 'out';
  const n = setLangInDir(path.join(out, 'en'), 'en');
  console.log(`html-lang: ${n} trang /en/ có lang="en".`);
}
