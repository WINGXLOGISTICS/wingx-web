// Nội dung bài blog (Portable Text từ Sanity, SPEC R9): mục lục, chữ thuần, gom danh sách, đánh số hình.
// Test: post-body.test.ts.

import {
  isDataKind,
  type DraftBars,
  type DraftChecklist,
  type DraftStats,
  type DraftTable,
  type DraftTimeline,
} from '@wingx/blog';

export interface Span {
  _type: 'span';
  text: string;
  marks?: string[];
}

export interface LinkDef {
  _key: string;
  _type: 'link';
  href: string;
}

export interface TextBlock {
  _type: 'block';
  _key: string;
  style?: string;
  listItem?: 'bullet' | 'number';
  level?: number;
  children: Span[];
  markDefs?: LinkDef[];
}

export interface BodyImage {
  url: string;
  width: number;
  height: number;
}

export interface FigureBlock {
  _type: 'figure';
  _key: string;
  image: BodyImage | null;
  alt: string;
  caption: string;
  credit: string;
}

export interface PullQuoteBlock {
  _type: 'pullQuote';
  _key: string;
  text: string;
  attribution: string;
}

export interface CalloutBlock {
  _type: 'callout';
  _key: string;
  title?: string | null;
  text: string;
}

/** Khối số liệu dạng chữ (SPEC R17), dữ liệu như @wingx/blog thêm _key. */
type Keyed<T> = T & { _key: string };
export type StatsBlock = Keyed<DraftStats>;
export type ChecklistBlock = Keyed<DraftChecklist>;
export type TimelineBlock = Keyed<DraftTimeline>;
export type BarsBlock = Keyed<DraftBars>;
export type TableBlock = Keyed<DraftTable>;
/** Thẻ có ảnh chụp: GROQ đổi ô image thành url và kích thước như hình. */
export interface CardBlock {
  _type: 'card';
  _key: string;
  image: BodyImage | null;
  alt: string;
  imageCredit: string;
  title: string;
  rows: { _key?: string; label: string; text: string }[];
  caption: string;
  credit: string;
}
export type DataBlock =
  StatsBlock | ChecklistBlock | TimelineBlock | BarsBlock | CardBlock | TableBlock;

export type BodyBlock = TextBlock | FigureBlock | PullQuoteBlock | CalloutBlock | DataBlock;

export interface ListGroup {
  _type: 'list';
  _key: string;
  kind: 'bullet' | 'number';
  items: TextBlock[];
}

export const spanText = (b: TextBlock) => b.children.map((c) => c.text).join('');

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/²/g, '2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface TocItem {
  key: string;
  id: string;
  text: string;
}

/** Các tiêu đề H2 kèm id để đặt neo; trùng tên thì thêm -2, -3. */
export function tableOfContents(body: BodyBlock[]): TocItem[] {
  const seen = new Map<string, number>();
  const items: TocItem[] = [];
  for (const b of body) {
    if (b._type !== 'block' || b.style !== 'h2' || b.listItem) continue;
    const text = spanText(b).trim();
    const base = slugify(text);
    if (!base) continue;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    items.push({ key: b._key, id: n === 1 ? base : `${base}-${n}`, text });
  }
  return items;
}

/** Gom các mục danh sách liền nhau cùng kiểu thành một danh sách. */
export function groupLists(body: BodyBlock[]): (BodyBlock | ListGroup)[] {
  const out: (BodyBlock | ListGroup)[] = [];
  for (const b of body) {
    if (b._type === 'block' && b.listItem) {
      const last = out[out.length - 1];
      if (last && last._type === 'list' && last.kind === b.listItem) last.items.push(b);
      else out.push({ _type: 'list', _key: `list-${b._key}`, kind: b.listItem, items: [b] });
    } else out.push(b);
  }
  return out;
}

/** Số thứ tự của từng hình, theo vị trí trong bài. Khối số liệu (SPEC R17) đánh số chung với ảnh. */
export function figureNumbers(body: BodyBlock[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const b of body)
    if (b._type === 'figure' || isDataKind(b._type)) map.set(b._key, map.size + 1);
  return map;
}

/** Web tự ghi "Figure n." / "Hình n."; bỏ phần người viết đã gõ sẵn (cả hai ngôn ngữ) để không lặp. */
export const cleanCaption = (caption: string) =>
  caption.replace(/^\s*(fig(ure|\.)|hình)\s*\d+\s*[.:]\s*/i, '');

/** Chữ đứng trước số hình và nguồn, theo ngôn ngữ của bài. */
export const FIGURE_TEXT = {
  en: { figure: 'Figure', source: 'Source:', photo: 'Photo:' },
  vi: { figure: 'Hình', source: 'Nguồn:', photo: 'Ảnh:' },
} as const;
