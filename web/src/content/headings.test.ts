import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { homeText } from './home';
import { transportText } from './transport';
import { warehouseText } from './warehouse';

// Sáu trang kho: scripts/r25-headings.test.ts (chữ nằm trong Sanity).
const SPEC = readFileSync(new URL('../../../SPEC.md', import.meta.url), 'utf8');
const r25 = SPEC.slice(SPEC.indexOf('## R25'));

describe('dòng đầu trang chủ, Kho bãi, Vận tải (SPEC R25)', () => {
  it.each(['en', 'vi'] as const)('bản %s đúng nguyên văn SPEC', (l) => {
    expect(r25).toContain(`| ${warehouseText[l].landing.hero.title} |`);
    expect(r25).toContain(`| ${transportText[l].hero.title} |`);
    expect(r25).toContain(`: ${homeText[l].hero.offer} |`);
  });
});
