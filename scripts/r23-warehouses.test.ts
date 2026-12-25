import { describe, expect, it } from 'vitest';
import { firstUseIssues, glossaryNote } from '../web/src/lib/i18n/glossary';
import { parseStory } from '../web/src/lib/warehouse-story';
// @ts-expect-error: file .mjs không có kiểu
import { plan } from './r18-warehouses.mjs';
// @ts-expect-error: file .mjs không có kiểu
import { HIDDEN_PHOTOS, STEPS } from './r23-warehouses.mjs';
// @ts-expect-error: file .mjs không có kiểu
import { SPECS, STORIES } from './r23-warehouses-content.mjs';

type Pair = { en: string; vi: string };
interface Story {
  storyTitle: Pair;
  storyIntro: Pair;
  storySections: { _key: string; heading: Pair; body: Pair }[];
  readMore: { _ref: string }[];
  seoDescription: Pair;
}
const CODES = ['AS', 'DG', 'HP', 'ST1', 'ST3', 'LD'];
const stories = STORIES as Record<string, Story>;
const texts = (s: Story, l: 'en' | 'vi') => [
  s.storyTitle[l],
  s.storyIntro[l],
  ...s.storySections.flatMap((x) => [x.heading[l], x.body[l]]),
];

type Doc = Record<string, unknown> & { _id: string };
const docs = (): Doc[] =>
  CODES.map((code) => ({
    _id: `warehouse-${code.toLowerCase()}`,
    _rev: 'r1',
    _type: 'warehouse',
    code,
    hubDistances: ['cat-lai', 'tan-son-nhat', 'long-thanh', 'cai-mep-thi-vai'].map((target) => ({
      _key: target,
      _type: 'hubDistance',
      target,
      km: 95,
    })),
    photos: ['ld-01', ...(HIDDEN_PHOTOS as string[])].map((_key) => ({ _key })),
  }));

describe('nội dung 6 kho (SPEC R23)', () => {
  it('đủ 6 kho, đủ hai ngôn ngữ, có bài đọc thêm', () => {
    expect(Object.keys(stories)).toEqual(CODES);
    for (const s of Object.values(stories)) {
      for (const l of ['en', 'vi'] as const)
        for (const x of texts(s, l)) expect(x.trim(), s.storyTitle.vi).not.toBe('');
      expect(s.readMore.length).toBeGreaterThan(0);
    }
  });

  it('mô tả trên Google dài 70 đến 160 ký tự, mỗi kho một mô tả', () => {
    const all = Object.values(stories).flatMap((s) => [s.seoDescription.en, s.seoDescription.vi]);
    for (const d of all) {
      expect(d.length, d).toBeGreaterThanOrEqual(70);
      expect(d.length, d).toBeLessThanOrEqual(160);
    }
    expect(new Set(all).size).toBe(all.length);
  });

  it('bản Việt viết đủ thuật ngữ ở lần đầu (R14 mục 8), sau dòng thuật ngữ dưới tiêu đề', () => {
    for (const [code, s] of Object.entries(stories)) {
      const note = glossaryNote(texts(s, 'vi'));
      expect(firstUseIssues([note, ...texts(s, 'vi')].join('\n')), code).toEqual([]);
      // Chỉ Long Đức có từ viết tắt ngay trong tiêu đề.
      expect(note === null, code).toBe(code !== 'LD');
    }
  });

  it('link trong bài đúng dạng, dẫn tới trang kho có thật ở đúng ngôn ngữ', () => {
    const slugs = 'an-suong|binh-chanh|hiep-phuoc|song-than-1|song-than-3|long-duc';
    for (const s of Object.values(stories))
      for (const l of ['en', 'vi'] as const) {
        const ok = new RegExp(`^${l === 'en' ? '/en/warehouse' : '/kho-bai'}/(${slugs})/$`);
        for (const t of texts(s, l)) {
          expect(t).not.toMatch(/\]\((?!\/)/);
          for (const b of parseStory(t))
            for (const p of b.lines.flat()) if (typeof p !== 'string') expect(p.href).toMatch(ok);
        }
      }
  });

  it('không hứa fulfillment, tracking hay thời gian phản hồi', () => {
    const all = Object.values(stories).flatMap((s) => [...texts(s, 'en'), ...texts(s, 'vi')]);
    expect(all.join('\n')).not.toMatch(/fulfil|xử lý đơn hàng|theo dõi đơn|tracking|trong vòng/i);
  });

  it('thông số có nguồn và ngày; ô chưa rõ để trống', () => {
    const specs = SPECS as Record<string, Record<string, unknown>>;
    for (const c of CODES) expect(specs[c]).toMatchObject({ floorLoad: 3, asOf: '2026-12-25' });
    expect(specs.AS).not.toHaveProperty('dockDoors');
    expect(specs.HP).not.toHaveProperty('racking');
    expect(specs.ST3).not.toHaveProperty('racking');
  });
});

describe('kế hoạch ghi vào Sanity', () => {
  const byId = (all: Doc[]) =>
    Object.fromEntries(
      (plan(all, 'R23', STEPS) as { id: string; set: Record<string, unknown> }[]).map((c) => [
        c.id.replace('warehouse-', '').toUpperCase(),
        c.set,
      ]),
    );
  const sets = byId(docs());

  it('khoảng cách theo Google Maps, điểm không đổi thì giữ số cũ', () => {
    const km = (c: string) =>
      (sets[c]!.hubDistances as { km: number }[] | undefined)?.map((d) => d.km);
    expect(km('AS')).toEqual([95, 8, 95, 95]);
    expect(km('ST3')).toEqual([40, 32, 68, 95]);
    expect(km('ST1')).toBeUndefined();
  });

  it('link bản đồ là tọa độ, không phải link rút gọn', () => {
    for (const c of ['AS', 'DG', 'ST3', 'LD'])
      expect(sets[c]!.mapUrl).toMatch(/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=1/);
  });

  it('gỡ 2 ảnh Long Đức không dùng nữa, giữ ảnh còn lại', () => {
    expect(sets.LD!.photos).toEqual([{ _key: 'ld-01' }]);
    expect(sets.AS).not.toHaveProperty('photos');
  });

  it('Sóng Thần 3 ở KCN Sóng Thần 3, không còn VSIP 2', () => {
    expect((sets.ST3!.area as Pair).vi).toContain('Sóng Thần 3, Thủ Dầu Một');
    expect(JSON.stringify(sets)).not.toMatch(/VSIP/);
  });

  it('chạy lại sau khi ghi thì không đổi gì thêm', () => {
    const done = docs().map((d) => ({ ...d, ...sets[d.code as string] }));
    expect(plan(done, 'R23', STEPS)).toEqual([]);
  });
});
