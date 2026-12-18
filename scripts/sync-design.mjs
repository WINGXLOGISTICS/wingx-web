// Chép token, font, logo từ gói hand-off sang nơi code dùng. Không sửa tay các file đích.
// Chạy lại khi có gói hand-off mới: npm run sync:design
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const HANDOFF = 'design/handoff-2026-12-17/01-brand';
export const COPIES = [
  [`${HANDOFF}/tokens/tokens.css`, 'packages/ui/tokens.css'],
  [`${HANDOFF}/fonts`, 'packages/ui/fonts'],
  [`${HANDOFF}/logo/favicon/apple-touch-icon.png`, 'web/public/apple-touch-icon.png'],
  [`${HANDOFF}/logo/wingx-logistics-logo-primary.svg`, 'web/public/logo.svg'],
  [`${HANDOFF}/logo/wingx-logistics-logo-reversed.svg`, 'web/public/logo-reversed.svg'],
  [`${HANDOFF}/logo/wingx-ghost-x.svg`, 'web/public/ghost-x.svg'],
  [`${HANDOFF}/icons/feature-light/svg`, 'web/public/icons'],
  [
    'design/handoff-2026-12-17/03-design-reference/code-snippets/home-warehouse-map.svg',
    'web/public/home-map.svg',
  ],
];

// Favicon: lấy từ gói hand-off nhưng bỏ nền trắng (Nhi yêu cầu 18/12/2026).
// favicon.ico dựng lại từ file này bằng scripts/favicon-ico.mjs.
export const FAVICON = [`${HANDOFF}/logo/favicon/favicon.svg`, 'web/public/favicon.svg'];

/** Bỏ ô nền trắng phủ kín khung, giữ nguyên phần chữ X. */
export function transparentFavicon(svg) {
  const out = svg.replace(/<rect\b[^>]*fill="#FFFFFF"[^>]*\/>/i, '');
  if (out === svg) throw new Error('Không thấy nền trắng trong favicon.svg của gói hand-off');
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(FAVICON[1], transparentFavicon(readFileSync(FAVICON[0], 'utf8')));
  console.log(`${FAVICON[0]} -> ${FAVICON[1]} (nền trong suốt)`);
  for (const [from, to] of COPIES) {
    mkdirSync(to.split('/').slice(0, -1).join('/'), { recursive: true });
    cpSync(from, to, { recursive: true });
    console.log(`${from} -> ${to}`);
  }
}
