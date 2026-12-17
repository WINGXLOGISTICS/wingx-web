import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { OUT, SLUGS, buildDocuments, toNdjson } from './seed-warehouses.mjs';

const handoff = JSON.parse(
  readFileSync('design/handoff-2026-12-17/04-content/warehouses.json', 'utf8'),
) as { code: string; name: string }[];

type Doc = Record<string, unknown> & { slug: { current: string } };
const docs = buildDocuments(handoff) as Doc[];

describe('file kho cho Sanity', () => {
  it('đủ 6 kho, slug đúng SPEC, theo thứ tự trong hand-off', () => {
    expect(docs.map((d) => d.slug.current)).toEqual([
      'an-suong',
      'dangerous-goods',
      'hiep-phuoc',
      'song-than-1',
      'song-than-3',
      'long-duc',
    ]);
    expect(docs.map((d) => d.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('_id cố định theo mã kho, nhập lại không tạo bản trùng', () => {
    expect(docs.map((d) => d._id)).toEqual(
      Object.keys(SLUGS).map((c) => `warehouse-${c.toLowerCase()}`),
    );
    expect(docs.every((d) => d._type === 'warehouse')).toBe(true);
  });

  it('chỉ kho DG là hàng nguy hiểm', () => {
    expect(docs.filter((d) => d.dangerousGoods).map((d) => d.code)).toEqual(['DG']);
  });

  it('chỉ có các trường R2 cần, mô tả ngắn không quá 60 ký tự', () => {
    for (const d of docs) {
      expect(Object.keys(d).sort()).toEqual(
        [
          '_id',
          '_type',
          'code',
          'dangerousGoods',
          'name',
          'order',
          'region',
          'short',
          'slug',
        ].sort(),
      );
      expect((d.short as string).length).toBeLessThanOrEqual(60);
    }
  });

  it('báo lỗi nếu hand-off có kho chưa có slug trong SPEC', () => {
    expect(() => buildDocuments([{ code: 'XX', name: 'X' }])).toThrow(/XX/);
  });

  it('file trong repo khớp với hand-off (chạy npm run seed:warehouses nếu lệch)', () => {
    expect(readFileSync(OUT, 'utf8')).toBe(toNdjson(docs));
  });
});
