// Kiểm tra một bài trước khi ghi lên Sanity (SPEC R9b). Studio chỉ kiểm tra khi bấm Publish
// trong Studio; ghi qua API thì Sanity nhận cả bài thiếu ô, nên lệnh post:check / post:publish
// gọi hàm này. Giới hạn và danh sách lấy từ taxonomy.ts, Studio dùng cùng các hằng số đó;
// REQUIRED dưới đây có test so với schema Studio (studio/schemaTypes/post.test.ts).

import {
  DESCRIPTION_MAX,
  LANGUAGES,
  OUTLINES,
  RECOMMENDED_MAX,
  SOURCES_MAX,
  SOURCES_MIN,
  TOPICS,
} from './taxonomy';

/** Ô bắt buộc, theo tên ô trong schema post. Đổi ở đây thì đổi cả schema (có test). */
export const REQUIRED = {
  post: [
    'language',
    'title',
    'slug',
    'description',
    'publishedAt',
    'topic',
    'outline',
    'coverImage',
    'body',
    'sources',
  ],
  coverImage: ['alt', 'credit'],
  figure: ['image', 'alt', 'caption', 'credit'],
  pullQuote: ['text', 'attribution'],
  callout: ['text'],
  source: ['title', 'publisher'],
} as const;

export type DraftSpan = { text: string; marks: string[] };
export type DraftLink = { _key: string; _type: 'link'; href: string };
export type DraftTextBlock = {
  _type: 'block';
  style: string;
  listItem?: string;
  level?: number;
  children: DraftSpan[];
  markDefs: DraftLink[];
};
/** Ảnh trong thư mục bài gọi bằng tên file; lệnh post:publish đổi thành ảnh Sanity. */
export type DraftFigure = {
  _type: 'figure';
  file: string;
  alt: string;
  caption: string;
  credit: string;
};
export type DraftPullQuote = { _type: 'pullQuote'; text: string; attribution: string };
export type DraftCallout = { _type: 'callout'; title?: string; text: string };
export type DraftBlock = DraftTextBlock | DraftFigure | DraftPullQuote | DraftCallout;

export type DraftSource = { title: string; publisher: string; date?: string; url?: string };

/** Một bài ở dạng đọc từ thư mục bài, trước khi ghi lên Sanity. */
export type PostDraft = {
  language: string;
  title: string;
  slug: string;
  description: string;
  publishedAt: string;
  topic: string;
  outline: string;
  coverImage: { file: string; alt: string; credit: string };
  body: DraftBlock[];
  sources: DraftSource[];
  /** Slug các bài tiếng Anh đã đăng. */
  recommended: string[];
};

export type ValidateOptions = {
  /** Tên chủ kho (đọc từ file ngoài repo). Lỗi không in lại tên. */
  bannedNames?: readonly string[];
};

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BANNED_WORDS = ['cheapest', 'rẻ nhất'];
const BODY_STYLES = ['normal', 'h2', 'h3'];
const LIST_ITEMS = ['bullet', 'number'];

const blank = (v: unknown) => typeof v !== 'string' || v.trim() === '';

function validDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function validUrl(v: string, schemes: string[]) {
  try {
    return schemes.includes(new URL(v).protocol.replace(/:$/, ''));
  } catch {
    return false;
  }
}

/** Chữ thường, bỏ dấu, mọi ký tự không phải chữ/số thành 1 dấu cách, có cách ở 2 đầu. */
function fold(s: string) {
  const plain = s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  return ` ${plain} `;
}

/** Mọi chữ của bài hiện trên trang (và tên file ảnh), để rà quy tắc nội dung. */
export function postText(p: PostDraft): string {
  const parts: (string | undefined)[] = [
    p.title,
    p.slug,
    p.description,
    p.coverImage?.file,
    p.coverImage?.alt,
    p.coverImage?.credit,
  ];
  for (const b of p.body ?? []) {
    if (b._type === 'block') parts.push(b.children.map((c) => c.text).join(''));
    else if (b._type === 'figure') parts.push(b.file, b.alt, b.caption, b.credit);
    else if (b._type === 'pullQuote') parts.push(b.text, b.attribution);
    else parts.push(b.title, b.text);
  }
  for (const s of p.sources ?? []) parts.push(s.title, s.publisher);
  return parts.filter(Boolean).join('\n');
}

/** Đọc file danh sách tên: mỗi dòng một tên, bỏ dòng trống và dòng bắt đầu bằng #. */
export function bannedTerms(file: string): string[] {
  return file
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

/** Trả về danh sách lỗi (tiếng Việt, có tên ô). Rỗng nghĩa là bài đạt. */
export function validatePost(p: PostDraft, opts: ValidateOptions = {}): string[] {
  const errors: string[] = [];
  const need = (path: string, v: unknown) => {
    if (blank(v)) {
      errors.push(`${path}: bắt buộc, đang trống`);
      return false;
    }
    return true;
  };

  if (need('language', p.language) && !LANGUAGES.some((l) => l.value === p.language))
    errors.push(`language: phải là ${LANGUAGES.map((l) => l.value).join(' hoặc ')}`);
  need('title', p.title);
  if (need('slug', p.slug) && !SLUG_PATTERN.test(p.slug))
    errors.push('slug: chỉ dùng chữ thường không dấu, số và gạch nối (ví dụ hcmc-warehouses)');
  if (need('description', p.description) && p.description.length > DESCRIPTION_MAX)
    errors.push(`description: dài ${p.description.length} ký tự, tối đa ${DESCRIPTION_MAX} ký tự`);
  if (need('publishedAt', p.publishedAt) && !validDate(p.publishedAt))
    errors.push('publishedAt: phải là ngày có thật, dạng YYYY-MM-DD');
  if (need('topic', p.topic) && !TOPICS.some((t) => t.slug === p.topic))
    errors.push(`topic: phải là một trong ${TOPICS.map((t) => t.slug).join(', ')}`);
  if (need('outline', p.outline) && !OUTLINES.some((o) => o.value === p.outline))
    errors.push(`outline: phải là một trong ${OUTLINES.map((o) => o.value).join(', ')}`);

  if (!p.coverImage) errors.push('coverImage: bắt buộc, đang trống');
  else {
    need('coverImage.file', p.coverImage.file);
    need('coverImage.alt', p.coverImage.alt);
    need('coverImage.credit', p.coverImage.credit);
  }

  if (!p.body?.length) errors.push('body: bắt buộc, đang trống');
  (p.body ?? []).forEach((b, i) => {
    const at = `body[${i}]`;
    if (b._type === 'block') {
      if (!BODY_STYLES.includes(b.style)) errors.push(`${at}: kiểu chữ "${b.style}" không có`);
      if (b.listItem && !LIST_ITEMS.includes(b.listItem))
        errors.push(`${at}: kiểu danh sách "${b.listItem}" không có`);
      if (blank(b.children.map((c) => c.text).join(''))) errors.push(`${at}: đoạn trống`);
      for (const l of b.markDefs)
        if (!validUrl(l.href, ['http', 'https', 'mailto']))
          errors.push(`${at}: link "${l.href}" phải bắt đầu bằng http, https hoặc mailto`);
    } else if (b._type === 'figure') {
      need(`${at}.file`, b.file);
      need(`${at}.alt`, b.alt);
      need(`${at}.caption`, b.caption);
      need(`${at}.credit`, b.credit);
    } else if (b._type === 'pullQuote') {
      need(`${at}.text`, b.text);
      need(`${at}.attribution`, b.attribution);
    } else if (b._type === 'callout') {
      need(`${at}.text`, b.text);
    } else {
      errors.push(`${at}: loại khối "${(b as { _type: string })._type}" không có`);
    }
  });

  const sources = p.sources ?? [];
  if (sources.length < SOURCES_MIN || sources.length > SOURCES_MAX)
    errors.push(
      `sources: có ${sources.length} nguồn, cần từ ${SOURCES_MIN} đến ${SOURCES_MAX} nguồn`,
    );
  sources.forEach((s, i) => {
    need(`sources[${i}].title`, s.title);
    need(`sources[${i}].publisher`, s.publisher);
    if (s.date && !validDate(s.date))
      errors.push(`sources[${i}].date: phải là ngày có thật, dạng YYYY-MM-DD`);
    if (s.url && !validUrl(s.url, ['http', 'https']))
      errors.push(`sources[${i}].url: phải bắt đầu bằng http hoặc https`);
  });

  const rec = p.recommended ?? [];
  if (rec.length > RECOMMENDED_MAX)
    errors.push(`recommended: tối đa ${RECOMMENDED_MAX} bài, đang có ${rec.length}`);
  if (new Set(rec).size !== rec.length) errors.push('recommended: có bài bị chọn hai lần');
  if (rec.includes(p.slug)) errors.push('recommended: không chọn chính bài này');

  const text = postText(p);
  const lower = text.normalize('NFC').toLowerCase();
  for (const w of BANNED_WORDS)
    if (lower.includes(w)) errors.push(`Quy tắc nội dung: không dùng từ "${w}"`);
  const folded = fold(text);
  const names = (opts.bannedNames ?? []).map(fold).filter((n) => n.trim());
  if (names.some((n) => folded.includes(n)))
    errors.push(
      'Quy tắc nội dung: bài có tên chủ kho (theo .blog-banned-names.txt). Tìm và bỏ tên đó.',
    );

  return errors;
}
