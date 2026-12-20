import { describe, expect, it } from 'vitest';
import { localeField, localeTypes, viGap } from './locale';

// SPEC R14 mục 4: ô chữ hai ngôn ngữ { en, vi }, hiện cạnh nhau; thiếu vi thì cảnh báo, không chặn Publish.
describe('ô hai ngôn ngữ', () => {
  it('bốn kiểu: chữ một dòng, đoạn văn, danh sách ngắn, danh sách dòng; en và vi cạnh nhau (2 cột)', () => {
    expect(localeTypes.map((t) => t.name)).toEqual([
      'localeString',
      'localeText',
      'localeStringList',
      'localeLines',
    ]);
    for (const t of localeTypes) {
      expect((t as { options?: { columns?: number } }).options?.columns).toBe(2);
      expect((t as { fields: { name: string }[] }).fields.map((f) => f.name)).toEqual(['en', 'vi']);
    }
  });

  it('thiếu bản tiếng Việt: có chữ en mà vi trống', () => {
    expect(viGap({ en: 'Forklifts', vi: 'Xe nâng' })).toBe(false);
    expect(viGap({ en: 'Forklifts', vi: ' ' })).toBe(true);
    expect(viGap({ en: 'Forklifts' })).toBe(true);
    expect(viGap({ en: ['8 km'], vi: [] })).toBe(true);
    expect(viGap({ en: ['8 km'], vi: ['8 km'] })).toBe(false);
    expect(viGap(undefined)).toBe(false);
    expect(viGap({ en: '' })).toBe(false);
  });

  it('localeField: cảnh báo (không chặn) khi thiếu vi; bắt buộc thì chặn khi thiếu en', () => {
    const levels: string[] = [];
    const results: unknown[] = [];
    const rule = {
      custom(fn: (v: unknown) => unknown) {
        results.push(fn);
        return {
          warning: () => levels.push('warning'),
          error: () => levels.push('error'),
        };
      },
    };
    const f = localeField({ name: 'label', title: 'Nhãn', kind: 'string', required: true }) as {
      type: string;
      validation: unknown;
    };
    expect(f.type).toBe('localeString');
    (f.validation as (r: unknown) => unknown)(rule);
    expect(levels).toEqual(['warning', 'error']);
    const [warn, req] = results as ((v: unknown) => unknown)[];
    expect(warn!({ en: 'A' })).toMatch(/tiếng Việt/);
    expect(warn!({ en: 'A', vi: 'B' })).toBe(true);
    expect(req!({ vi: 'B' })).toMatch(/tiếng Anh/);
    expect(req!({ en: 'A' })).toBe(true);
  });
});
