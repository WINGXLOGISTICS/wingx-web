// Khối số liệu dạng chữ trong thân bài (SPEC R17): stats, checklist, timeline, table (bars và
// card thêm ở PR sau). Cú pháp ::: trong post.md đọc ở đây; luật kiểm tra dùng chung cho post:check và Studio.

export const DATA_KINDS = ['stats', 'checklist', 'timeline', 'table'] as const;
export type DataKind = (typeof DATA_KINDS)[number];

/** Số mục/dòng mỗi khối (SPEC R17 mục 1). Studio dùng cùng các số này. */
export const DATA_LIMITS: Record<DataKind, [number, number]> = {
  stats: [1, 6],
  checklist: [2, 10],
  timeline: [2, 10],
  table: [2, 8],
};
export const TABLE_COLUMNS: [number, number] = [2, 4];

type Shared = { caption: string; credit: string };
export type DraftStats = Shared & {
  _type: 'stats';
  title: string;
  subtitle?: string;
  items: { label: string; value: string; note?: string; date?: string }[];
};
export type DraftChecklist = Shared & { _type: 'checklist'; title: string; items: string[] };
export type DraftTimeline = Shared & {
  _type: 'timeline';
  title: string;
  items: { when: string; text: string }[];
};
export type DraftTable = Shared & { _type: 'table'; head: string[]; rows: { cells: string[] }[] };
export type DraftDataBlock = DraftStats | DraftChecklist | DraftTimeline | DraftTable;

/** Ô một dòng và ô lặp lại (mỗi dòng một mục) của từng khối, theo thứ tự hiện trong lỗi. */
export const DATA_FENCES: Record<DataKind, { scalars: string[]; list: 'item' | 'row' }> = {
  stats: { scalars: ['title', 'subtitle', 'caption', 'credit'], list: 'item' },
  checklist: { scalars: ['title', 'caption', 'credit'], list: 'item' },
  timeline: { scalars: ['title', 'caption', 'credit'], list: 'item' },
  table: { scalars: ['head', 'caption', 'credit'], list: 'row' },
};

export const isDataKind = (k: string): k is DataKind =>
  (DATA_KINDS as readonly string[]).includes(k);

const cells = (s: string) => s.split('|').map((c) => c.trim());
const opt = (k: string, v: string | undefined) => (v ? { [k]: v } : {});

/**
 * Dựng khối từ các ô đã đọc. scalars: ô một dòng kèm số dòng; list: các dòng item/row kèm số
 * dòng. at(i) trả về "dòng N" đúng trong file.
 */
export function buildDataBlock(
  kind: DataKind,
  scalars: Record<string, [number, string]>,
  list: [number, string][],
  at: (i: number) => string,
): { block: DraftDataBlock; errors: string[] } {
  const errors: string[] = [];
  const s = (k: string) => scalars[k]?.[1] ?? '';
  const tail = { caption: s('caption'), credit: s('credit') };
  const key = DATA_FENCES[kind].list;
  const rows = <T>(want: string, ok: (n: number) => boolean, make: (p: string[]) => T, note = '') =>
    list.flatMap(([i, line]) => {
      const p = cells(line);
      if (ok(p.length)) return [make(p)];
      errors.push(
        `${at(i)}: dòng ${key} của khối ${kind} cần ${want} ngăn bằng |${note}, đang có ${p.length}`,
      );
      return [];
    });

  if (kind === 'stats') {
    const items = rows(
      '2 đến 4 phần',
      (n) => n >= 2 && n <= 4,
      (p) => ({
        label: p[0]!,
        value: p[1]!,
        ...opt('note', p[2]),
        ...opt('date', p[3]),
      }),
    );
    const block = {
      _type: kind,
      title: s('title'),
      ...opt('subtitle', s('subtitle')),
      items,
      ...tail,
    };
    return { block, errors };
  }
  if (kind === 'checklist')
    return {
      block: { _type: kind, title: s('title'), items: list.map(([, l]) => l), ...tail },
      errors,
    };
  if (kind === 'timeline') {
    const items = rows(
      '2 phần',
      (n) => n === 2,
      ([when, text]) => ({ when: when!, text: text! }),
    );
    return { block: { _type: kind, title: s('title'), items, ...tail }, errors };
  }
  // table
  const head = scalars.head ? cells(s('head')) : [];
  const r = rows(
    `${head.length} phần`,
    (n) => n === head.length,
    (p) => ({ cells: p }),
    ' (bằng số cột ở head)',
  );
  return { block: { _type: kind, head, rows: r, ...tail }, errors };
}

const blank = (v: unknown) => typeof v !== 'string' || v.trim() === '';

/**
 * Lỗi của một khối (có tên ô, chưa có vị trí body[i]). Dùng cho post:check và Studio.
 */
export function dataBlockIssues(
  b: DraftDataBlock | (Record<string, unknown> & { _type: string }),
): string[] {
  const errors: string[] = [];
  const v = b as Record<string, unknown>;
  const need = (k: string) => {
    if (blank(v[k])) errors.push(`${k}: bắt buộc, đang trống`);
  };
  const kind = b._type as DataKind;
  if (kind !== 'table') need('title');
  need('caption');
  need('credit');

  const [min, max] = DATA_LIMITS[kind];
  const field = DATA_FENCES[kind].list === 'item' ? 'items' : 'rows';
  const noun = field === 'items' ? 'mục' : 'dòng';
  const list = (v[field] as unknown[] | undefined) ?? [];
  if (kind === 'table') {
    const head = (v.head as string[] | undefined) ?? [];
    const [cMin, cMax] = TABLE_COLUMNS;
    if (head.length < cMin || head.length > cMax)
      errors.push(`head: có ${head.length} cột, cần từ ${cMin} đến ${cMax} cột`);
    (list as { cells?: string[] }[]).forEach((r, i) => {
      if ((r.cells ?? []).length !== head.length)
        errors.push(`rows[${i}]: có ${(r.cells ?? []).length} ô, cần ${head.length} ô như head`);
    });
  }
  if (list.length < min || list.length > max)
    errors.push(`${field}: có ${list.length} ${noun}, cần từ ${min} đến ${max} ${noun}`);

  if (kind === 'stats')
    (list as DraftStats['items']).forEach((it, i) => {
      if (blank(it.label) || blank(it.value)) errors.push(`items[${i}]: cần tên mục và số`);
    });
  if (kind === 'checklist')
    (list as string[]).forEach((it, i) => {
      if (blank(it)) errors.push(`items[${i}]: việc trống`);
    });
  if (kind === 'timeline')
    (list as DraftTimeline['items']).forEach((it, i) => {
      if (blank(it.when) || blank(it.text)) errors.push(`items[${i}]: cần mốc và nội dung`);
    });
  return errors;
}

/** Mọi chữ hiện trên trang của khối, để rà quy tắc nội dung và thuật ngữ. */
export function dataBlockText(b: DraftDataBlock): string[] {
  const t: (string | undefined)[] = [];
  if (b._type === 'stats') {
    t.push(b.title, b.subtitle);
    for (const it of b.items) t.push(it.label, it.value, it.note, it.date);
  } else if (b._type === 'checklist') t.push(b.title, ...b.items);
  else if (b._type === 'timeline') {
    t.push(b.title);
    for (const it of b.items) t.push(it.when, it.text);
  } else {
    t.push(...b.head);
    for (const r of b.rows) t.push(...r.cells);
  }
  t.push(b.caption, b.credit);
  return t.filter((x): x is string => !!x);
}
