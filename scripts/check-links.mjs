// Kiểm link nội bộ sau `next build` (SPEC R18 mục 2): mọi href="/..." trong out/**/*.html phải trỏ
// tới file có thật. Bỏ qua link ngoài, mailto/tel, phần ?query và #hash, và đường dẫn API (PHP).
// Dùng: node scripts/check-links.mjs web/out
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Các href nội bộ (bắt đầu bằng một dấu /) trong một trang HTML, đã bỏ ?query và #hash. */
export function internalHrefs(html) {
  const out = new Set();
  for (const m of html.matchAll(/\shref="(\/(?!\/)[^"]*)"/g)) {
    const p = m[1].replace(/&amp;/g, '&').split(/[?#]/)[0];
    if (p && !p.startsWith('/api/')) out.add(p);
  }
  return [...out];
}

/** Đường dẫn có trang hoặc file trong thư mục build không. */
export function existsInOut(out, p) {
  const rel = decodeURIComponent(p).replace(/^\/+/, '');
  const full = path.join(out, rel);
  if (p.endsWith('/')) return existsSync(path.join(full, 'index.html'));
  return (
    existsSync(full) || existsSync(`${full}.html`) || existsSync(path.join(full, 'index.html'))
  );
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return name === '_next' ? [] : htmlFiles(p);
    return name.endsWith('.html') ? [p] : [];
  });
}

/** Danh sách link hỏng dạng "trang: link". */
export function brokenLinks(out) {
  const broken = [];
  for (const file of htmlFiles(out)) {
    const page = `/${path.relative(out, file)}`;
    for (const href of internalHrefs(readFileSync(file, 'utf8'))) {
      if (!existsInOut(out, href)) broken.push(`${page}: ${href}`);
    }
  }
  return broken;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ?? 'web/out';
  const broken = brokenLinks(out);
  if (broken.length) {
    console.error(`check-links: ${broken.length} link nội bộ hỏng:\n${broken.join('\n')}`);
    process.exit(1);
  }
  console.log('check-links: mọi link nội bộ đều có trang.');
}
