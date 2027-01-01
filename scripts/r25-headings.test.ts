import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { firstUseIssues } from '../web/src/lib/i18n/glossary';
// @ts-expect-error: file .mjs không có kiểu
import { plan } from './r18-warehouses.mjs';
// @ts-expect-error: file .mjs không có kiểu
import { HEADINGS, INTROS, STEPS } from './r25-headings.mjs';

type Pair = { en: string; vi: string };
const headings = HEADINGS as Record<string, Pair>;
const intros = INTROS as Record<string, Pair>;
const SPEC = readFileSync(new URL('../SPEC.md', import.meta.url), 'utf8');
const r25 = SPEC.slice(SPEC.indexOf('## R25'));

describe('dòng đầu 6 trang kho (SPEC R25)', () => {
  it('chữ đúng nguyên văn SPEC R25, hai ngôn ngữ', () => {
    for (const p of Object.values(headings))
      for (const s of [p.en, p.vi]) expect(r25).toContain(`| ${s} |`);
    for (const s of [intros.LD!.en, intros.LD!.vi]) expect(r25).toContain(`"${s}"`);
  });

  it('từ viết tắt trong dòng lớn được viết đủ ở câu mở đầu ngay dưới (R14 mục 8)', () => {
    for (const [code, h] of Object.entries(headings)) {
      const issues = firstUseIssues(h.vi);
      expect(issues, code).toEqual(code === 'LD' ? ['CFS'] : []);
      expect(firstUseIssues(intros[code]?.vi ?? ''), code).toEqual([]);
    }
    expect(intros.LD!.vi).toContain('CFS (Container Freight Station,');
  });

  it('ghi đủ 6 kho, chỉ đụng hai ô mới, chạy lại thì không đổi gì', () => {
    const docs = Object.keys(headings).map((code) => ({
      _id: `warehouse-${code.toLowerCase()}`,
      _rev: 'r1',
      _type: 'warehouse',
      code,
      name: 'X',
    }));
    const changes = plan(docs, 'R25', STEPS) as { id: string; set: Record<string, unknown> }[];
    expect(changes).toHaveLength(6);
    for (const c of changes)
      expect(Object.keys(c.set)).toEqual(
        c.id === 'warehouse-ld' ? ['pageHeading', 'pageIntro'] : ['pageHeading'],
      );
    const done = docs.map((d) => ({ ...d, ...changes.find((c) => c.id === d._id)!.set }));
    expect(plan(done, 'R25', STEPS)).toEqual([]);
  });
});
