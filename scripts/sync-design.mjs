// Chép token, font, logo từ gói hand-off sang nơi code dùng. Không sửa tay các file đích.
// Chạy lại khi có gói hand-off mới: npm run sync:design
import { cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const HANDOFF = 'design/handoff-2026-12-17/01-brand';
export const COPIES = [
  [`${HANDOFF}/tokens/tokens.css`, 'packages/ui/tokens.css'],
  [`${HANDOFF}/fonts`, 'packages/ui/fonts'],
  [`${HANDOFF}/logo/favicon/favicon.ico`, 'web/public/favicon.ico'],
  [`${HANDOFF}/logo/favicon/favicon.svg`, 'web/public/favicon.svg'],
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [from, to] of COPIES) {
    mkdirSync(to.split('/').slice(0, -1).join('/'), { recursive: true });
    cpSync(from, to, { recursive: true });
    console.log(`${from} -> ${to}`);
  }
}
