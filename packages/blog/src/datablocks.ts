// 6 khối số liệu dạng chữ trong thân bài (SPEC R17): stats, checklist, timeline, bars, card,
// table. Cú pháp ::: trong post.md đọc ở đây; luật kiểm tra dùng chung cho post:check và Studio.

export const DATA_KINDS = ['stats', 'checklist', 'timeline', 'bars', 'card', 'table'] as const;
export type DataKind = (typeof DATA_KINDS)[number];

/** Số mục/dòng mỗi khối (SPEC R17 mục 1). Studio dùng cùng các số này. */
export const DATA_LIMITS: Record<DataKind, [number, number]> = {
  stats: [1, 6],
  checklist: [2, 10],
  timeline: [2, 10],
  bars: [2, 12],
  card: [2, 6],
  table: [2, 8],
};
export const TABLE_COLUMNS: [number, number] = [2, 4];
export const BAR_KINDS = ['single', 'grouped', 'stacked', 'range'] as const;
export type BarKind = (typeof BAR_KINDS)[number];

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
export type DraftBars = Shared & {
  _type: 'bars';
  title: string;
  unit: string;
  kind: string;
  series?: string[];
  rows: { label: string; values: number[]; texts: string[] }[];
};
/** Ảnh chụp gọi bằng tên file trong thư mục bài; post:publish đổi thành ảnh Sanity. */
export type DraftCard = Shared & {
  _type: 'card';
  file: string;
  alt: string;
  imageCredit: string;
  title: string;
  rows: { label: string; text: string }[];
};
export type DraftTable = Shared & { _type: 'table'; head: string[]; rows: { cells: string[] }[] };
export type DraftDataBlock =
  DraftStats | DraftChecklist | DraftTimeline | DraftBars | DraftCard | DraftTable;

/** Ô một dòng và ô lặp lại (mỗi dòng một mục) của từng khối, theo thứ tự hiện trong lỗi. */
export const DATA_FENCES: Record<DataKind, { scalars: string[]; list: 'item' | 'row' }> = {
  stats: { scalars: ['title', 'subtitle', 'caption', 'credit'], list: 'item' },
  checklist: { scalars: ['title', 'caption', 'credit'], list: 'item' },
  timeline: { scalars: ['title', 'caption', 'credit'], list: 'item' },
  bars: { scalars: ['title', 'unit', 'type', 'series', 'caption', 'credit'], list: 'row' },
  card: { scalars: ['file', 'alt', 'imageCredit', 'title', 'caption', 'credit'], list: 'row' },
  table: { scalars: ['head', 'caption', 'credit'], list: 'row' },
};

export const isDataKind = (k: string): k is DataKind =>
  (DATA_KINDS as readonly string[]).includes(k);

const NUMBER = /^-?\d+(\.\d+)?$/;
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
  if (kind === 'card') {
    const r = rows(
      '2 phần',
      (n) => n === 2,
      ([label, text]) => ({ label: label!, text: text! }),
    );
    const card = { file: s('file'), alt: s('alt'), imageCredit: s('imageCredit') };
    return { block: { _type: kind, ...card, title: s('title'), rows: r, ...tail }, errors };
  }
  if (kind === 'table') {
    const head = scalars.head ? cells(s('head')) : [];
    const r = rows(
      `${head.length} phần`,
      (n) => n === head.length,
      (p) => ({ cells: p }),
      ' (bằng số cột ở head)',
    );
    return { block: { _type: kind, head, rows: r, ...tail }, errors };
  }

  // bars
  const type = s('type');
  const series = scalars.series ? cells(s('series')) : undefined;
  const block: DraftBars = {
    _type: 'bars',
    title: s('title'),
    unit: s('unit'),
    kind: type,
    ...(series ? { series } : {}),
    rows: [],
    ...tail,
  };
  if (!(BAR_KINDS as readonly string[]).includes(type)) {
    errors.push(
      `${at(scalars.type?.[0] ?? -1)}: type của khối bars phải là ${BAR_KINDS.slice(0, -1).join(', ')} hoặc range`,
    );
    return { block, errors };
  }
  const groups = type === 'grouped' || type === 'stacked' ? (series?.length ?? 0) : 1;
  if (groups < 2 && type !== 'single' && type !== 'range') {
    errors.push(
      `${at(scalars.series?.[0] ?? scalars.type![0])}: khối bars kiểu ${type} cần ít nhất 2 tên nhóm ở series`,
    );
    return { block, errors };
  }
  const want = type === 'range' ? 4 : 1 + 2 * groups;
  const label = type === 'grouped' || type === 'stacked' ? `${type}, ${groups} nhóm` : type;
  for (const [i, line] of list) {
    const p = cells(line);
    if (p.length !== want) {
      errors.push(
        `${at(i)}: dòng row của khối bars (${label}) cần ${want} phần ngăn bằng |, đang có ${p.length}`,
      );
      continue;
    }
    const nums = type === 'range' ? [p[1]!, p[2]!] : p.slice(1).filter((_, j) => j % 2 === 0);
    const texts = type === 'range' ? [p[3]!] : p.slice(1).filter((_, j) => j % 2 === 1);
    const bad = nums.find((n) => !NUMBER.test(n));
    if (bad !== undefined) {
      errors.push(`${at(i)}: "${bad}" không phải số (viết 1000 hoặc 4.5, không dấu phẩy)`);
      continue;
    }
    block.rows.push({ label: p[0]!, values: nums.map(Number), texts });
  }
  return { block, errors };
}

const blank = (v: unknown) => typeof v !== 'string' || v.trim() === '';

/**
 * Lỗi của một khối (có tên ô, chưa có vị trí body[i]). Dùng cho post:check và Studio; khối
 * Sanity có ô image thay cho file nên card chỉ đòi file khi chưa có image.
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
  if (kind === 'card') {
    if (!('image' in v)) need('file');
    need('alt');
    need('imageCredit');
  }
  if (kind !== 'table') need('title');
  if (kind === 'bars') need('unit');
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
  if (kind === 'card')
    (list as DraftCard['rows']).forEach((r, i) => {
      if (blank(r.label) || blank(r.text)) errors.push(`rows[${i}]: cần nhãn và nội dung`);
    });
  if (kind === 'bars') errors.push(...barsIssues(v as unknown as DraftBars));
  return errors;
}

function barsIssues(b: DraftBars): string[] {
  const errors: string[] = [];
  if (!(BAR_KINDS as readonly string[]).includes(b.kind)) {
    errors.push(`kind: phải là ${BAR_KINDS.join(', ')}`);
    return errors;
  }
  const multi = b.kind === 'grouped' || b.kind === 'stacked';
  const groups = multi ? (b.series ?? []).length : 1;
  if (multi && groups < 2) errors.push(`series: kiểu ${b.kind} cần ít nhất 2 tên nhóm`);
  const nValues = b.kind === 'range' ? 2 : groups;
  (b.rows ?? []).forEach((r, i) => {
    const at = `rows[${i}]`;
    const values = r.values ?? [];
    if (blank(r.label)) errors.push(`${at}: cần nhãn`);
    if (values.length !== nValues)
      errors.push(`${at}: cần ${nValues} số, đang có ${values.length}`);
    if ((r.texts ?? []).length !== groups || r.texts.some(blank))
      errors.push(`${at}: cần ${groups} chữ hiện trên thanh`);
    if (values.some((n) => !Number.isFinite(n) || n < 0))
      errors.push(`${at}: số phải từ 0 trở lên`);
    else if (b.kind === 'range' && values.length === 2 && values[0]! > values[1]!)
      errors.push(`${at}: số nhỏ (${values[0]}) lớn hơn số lớn (${values[1]})`);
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
  } else if (b._type === 'bars') {
    t.push(b.title, b.unit, ...(b.series ?? []));
    for (const r of b.rows) t.push(r.label, ...r.texts);
  } else if (b._type === 'card') {
    t.push(b.file, b.alt, b.imageCredit, b.title);
    for (const r of b.rows) t.push(r.label, r.text);
  } else {
    t.push(...b.head);
    for (const r of b.rows) t.push(...r.cells);
  }
  t.push(b.caption, b.credit);
  return t.filter((x): x is string => !!x);
}
