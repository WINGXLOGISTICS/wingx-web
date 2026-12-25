// Nội dung riêng từng kho (SPEC R23): đọc chữ trong Sanity, link "Đọc thêm", bảng thông số.
import { warehouseText } from '../content/warehouse';
import { formatNumber } from './i18n/format';
import type { Locale } from './i18n/locales';
import { postPath } from './i18n/routes';

export type StoryInline = string | { text: string; href: string };
export interface StoryBlock {
  type: 'p' | 'ul';
  lines: StoryInline[][];
}

export interface ReadMoreLink {
  title: string;
  href: string;
}

export interface WarehouseStory {
  title: string;
  intro: string | null;
  sections: { heading: string; body: string }[];
  readMore: ReadMoreLink[];
}

/** [chữ](địa chỉ): chỉ nhận link nội bộ ("/...") và https; dạng khác giữ nguyên chữ. */
const LINK = /\[([^\]]+)\]\(((?:\/(?!\/)|https:\/\/)[^\s)]*)\)/g;

function inline(line: string): StoryInline[] {
  const out: StoryInline[] = [];
  let at = 0;
  for (const m of line.matchAll(LINK)) {
    if (m.index > at) out.push(line.slice(at, m.index));
    out.push({ text: m[1]!, href: m[2]! });
    at = m.index + m[0].length;
  }
  if (at < line.length) out.push(line.slice(at));
  return out;
}

/** Mỗi dòng là một đoạn; các dòng "- " liền nhau là một danh sách; dòng trống bỏ qua. */
export function parseStory(text: string | null | undefined): StoryBlock[] {
  const blocks: StoryBlock[] = [];
  let list: StoryBlock | null = null;
  for (const raw of (text ?? '').split('\n')) {
    const line = raw.trim();
    const item = /^- +(.+)$/.exec(line);
    if (item) {
      if (!list) blocks.push((list = { type: 'ul', lines: [] }));
      list.lines.push(inline(item[1]!));
      continue;
    }
    list = null;
    if (line) blocks.push({ type: 'p', lines: [inline(line)] });
  }
  return blocks;
}

/** Bài blog chọn ở ô "Đọc thêm", kèm bản dịch của nó. */
export interface RawReadMore {
  slug?: string | null;
  title?: string | null;
  language?: string | null;
  translation?: { slug?: string | null; title?: string | null } | null;
}

/** Bài đúng ngôn ngữ trang, không có thì lấy bản dịch; chưa có cả hai thì bỏ. */
export function readMoreLinks(
  posts: readonly (RawReadMore | null)[] | null | undefined,
  l: Locale,
): ReadMoreLink[] {
  return (posts ?? []).flatMap((p) => {
    const own = p?.language === l ? p : p?.translation;
    return own?.slug && own.title ? [{ title: own.title, href: postPath(own.slug, l) }] : [];
  });
}

export interface WarehouseSpecs {
  /** Chiều cao xếp hàng, mét. */
  stackHeight?: number | null;
  /** Tải trọng sàn, tấn/m². */
  floorLoad?: number | null;
  dockDoors?: number | null;
  racking?: boolean | null;
  receivingHours?: string | null;
  /** Ngày lấy số, dạng 2026-12-25. Thiếu thì không hiện gì (quy tắc số liệu). */
  asOf?: string | null;
}

/** Các dòng thông số để hiện; ô trống thì bỏ dòng. */
export function warehouseSpecs(
  s: WarehouseSpecs | null | undefined,
  l: Locale,
): { label: string; value: string }[] {
  if (!s?.asOf) return [];
  const t = warehouseText[l].detail.specs;
  const num = (n: number | null | undefined, unit: (n: string) => string) =>
    typeof n === 'number' && n > 0 ? unit(formatNumber(n, l)) : '';
  return [
    { label: t.stackHeight.label, value: num(s.stackHeight, t.stackHeight.value) },
    { label: t.floorLoad.label, value: num(s.floorLoad, t.floorLoad.value) },
    { label: t.dockDoors.label, value: num(s.dockDoors, t.dockDoors.value) },
    { label: t.racking.label, value: s.racking ? t.racking.value : '' },
    { label: t.receivingHours, value: s.receivingHours?.trim() ?? '' },
  ].filter((r) => r.value);
}
