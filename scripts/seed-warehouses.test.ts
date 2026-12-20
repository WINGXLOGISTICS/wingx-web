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

  it('chỉ kho Bình Chánh là hàng nguy hiểm', () => {
    expect(docs.filter((d) => d.dangerousGoods).map((d) => d._id)).toEqual(['warehouse-dg']);
  });

  it('kho Bình Chánh mang mã BC (Nhi chốt 20/12/2026); _id và mã dịch vụ DG giữ nguyên', () => {
    expect(docs.map((d) => d.code)).toEqual(['AS', 'BC', 'HP', 'ST1', 'ST3', 'LD']);
    const bc = docs.find((d) => d._id === 'warehouse-dg')!;
    expect(bc.code).toBe('BC');
    expect((bc.services as { code: string }[]).map((s) => s.code)).toContain('DG');
    expect(readFileSync(OUT, 'utf8')).not.toContain('"code":"DG","name"');
  });

  it('đủ trường cho Home và trang Chi tiết kho, mô tả ngắn không quá 60 ký tự', () => {
    for (const d of docs) {
      const keys = Object.keys(d).filter((k) => k !== 'note');
      expect(keys.sort()).toEqual(
        [
          '_id',
          '_type',
          'area',
          'availableArea',
          'availableAreaAsOf',
          'cargo',
          'cargoTypes',
          'code',
          'dangerousGoods',
          'fire',
          'loading',
          'mapUrl',
          'name',
          'order',
          'photos',
          'region',
          'security',
          'services',
          'short',
          'slug',
          'systems',
        ].sort(),
      );
      expect((d.short as string).length).toBeLessThanOrEqual(60);
    }
  });

  it('diện tích trống là số, kèm ngày của gói hand-off', () => {
    expect(docs.map((d) => d.availableArea)).toEqual([1000, 1000, 1000, 1000, 1000, 1000]);
    expect(new Set(docs.map((d) => d.availableAreaAsOf))).toEqual(new Set(['2026-12-17']));
  });

  it('loại hàng nhận suy ra từ dữ liệu kho', () => {
    expect(Object.fromEntries(docs.map((d) => [d.code, d.cargoTypes]))).toEqual({
      AS: ['general'],
      BC: ['chemicals'],
      HP: ['general'],
      ST1: ['general'],
      ST3: ['general'],
      LD: ['general', 'bonded'],
    });
  });

  it('ảnh: đủ số ảnh, ảnh đại diện đứng đầu, có alt, đường dẫn tương đối tới gói hand-off', () => {
    const photos = docs.map(
      (d) => d.photos as { _type: string; _key: string; _sanityAsset: string; alt: string }[],
    );
    expect(photos.map((p) => p.length)).toEqual([5, 6, 5, 7, 2, 6]);
    for (const [i, list] of photos.entries()) {
      // Ảnh theo mã trong hand-off (thư mục DG), không theo mã hiện trên trang.
      const code = handoff[i]!.code;
      expect(list[0]!._sanityAsset).toBe(
        `image@file://./../../design/handoff-2026-12-17/02-photos/warehouses/${code}/${code}-01.jpg`,
      );
      for (const p of list) {
        expect(p._type).toBe('image');
        expect(p.alt.length).toBeGreaterThan(0);
        expect(p._key).toMatch(/^[a-z0-9-]+$/);
      }
    }
  });

  it('dịch vụ giữ tên và mã, ghi chú rỗng thì bỏ qua', () => {
    const ld = docs.find((d) => d.code === 'LD')!;
    expect((ld.services as { code: string }[]).map((s) => s.code)).toEqual([
      'eCom FFM',
      'Retail FFM',
      'DC',
      'BONDED',
      'CBEC',
    ]);
    expect(docs.filter((d) => d.note).map((d) => d.code)).toEqual(['BC']);
  });

  it('báo lỗi nếu hand-off có kho chưa có slug trong SPEC', () => {
    expect(() => buildDocuments([{ code: 'XX', name: 'X' }])).toThrow(/XX/);
  });

  it('file trong repo khớp với hand-off (chạy npm run seed:warehouses nếu lệch)', () => {
    expect(readFileSync(OUT, 'utf8')).toBe(toNdjson(docs));
  });
});
