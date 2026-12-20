// Đọc, kiểm tra và chuyển một thư mục bài thành document Sanity (SPEC R9b).
// Lệnh: scripts/post/cli.ts. Luật bài nằm trong @wingx/blog (validatePost), dùng chung với Studio.

import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  dataBlockText,
  isDataKind,
  parseBody,
  validatePost,
  type DraftBlock,
  type DraftSource,
  type PostDraft,
} from '@wingx/blog';
import { parse as parseYaml } from 'yaml';
import { GLOSSARY, firstUseIssues } from '../../web/src/lib/i18n/glossary';

export const EN_FILE = 'post.md';
export const VI_FILE = 'post.vi.md';
export const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const COVER_MIN_WIDTH = 1200;

const EN_KEYS = [
  'title',
  'slug',
  'description',
  'publishedAt',
  'topic',
  'outline',
  'coverImage',
  'sources',
  'recommended',
  'updatedAt',
  'series',
  'seriesPart',
];
const VI_KEYS = ['title', 'description', 'coverImage', 'sources', 'updatedAt'];
const COVER_KEYS = ['file', 'alt', 'credit'];
const SOURCE_KEYS = ['title', 'publisher', 'date', 'url'];

type Meta = Record<string, unknown>;

export function splitFrontMatter(source: string): {
  meta: Meta;
  body: string;
  lineOffset: number;
  errors: string[];
} {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const end = lines.indexOf('---', 1);
  if (lines[0] !== '---' || end < 0)
    return {
      meta: {},
      body: source,
      lineOffset: 0,
      errors: ['thiếu phần đầu: file phải bắt đầu bằng dòng --- và có dòng --- đóng'],
    };
  try {
    const meta = parseYaml(lines.slice(1, end).join('\n')) ?? {};
    return { meta, body: lines.slice(end + 1).join('\n'), lineOffset: end + 1, errors: [] };
  } catch (e) {
    return {
      meta: {},
      body: '',
      lineOffset: end + 1,
      errors: [`phần đầu viết sai YAML: ${(e as Error).message.split('\n')[0]}`],
    };
  }
}

const str = (v: unknown) =>
  v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? '' : String(v);

const obj = (v: unknown): Meta =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Meta) : {};

function unknownKeys(file: string, where: string, value: unknown, allowed: string[], hint = '') {
  return Object.keys(obj(value))
    .filter((k) => !allowed.includes(k))
    .map((k) => `${file}: ô "${k}" không có trong ${where}${hint}`);
}

/** Ô không bắt buộc: không ghi thì không có trong bài (không thành chuỗi rỗng). */
const optional = <T>(key: string, v: T | undefined) =>
  v === undefined ? {} : ({ [key]: v } as Record<string, T>);

const optStr = (v: unknown) => (v == null ? undefined : str(v));
/** Số phần trong loạt: số trong YAML, hoặc chữ số; khác đi thì NaN để luật báo lỗi. */
const optPart = (v: unknown) =>
  v == null ? undefined : typeof v === 'number' ? v : /^\d+$/.test(String(v)) ? Number(v) : NaN;

function readSources(v: unknown): DraftSource[] {
  return (Array.isArray(v) ? v : []).map((s) => {
    const o = obj(s);
    const out: DraftSource = { title: str(o.title), publisher: str(o.publisher) };
    if (o.date != null) out.date = str(o.date);
    if (o.url != null) out.url = str(o.url);
    return out;
  });
}

function readFile(dir: string, name: string, errors: string[]) {
  const path = join(dir, name);
  if (!existsSync(path)) {
    errors.push(`${name}: không có trong thư mục bài`);
    return null;
  }
  const fm = splitFrontMatter(readFileSync(path, 'utf8'));
  errors.push(...fm.errors.map((e) => `${name}: ${e}`));
  const body = parseBody(fm.body, fm.lineOffset);
  errors.push(...body.errors.map((e) => `${name} ${e}`));
  return { meta: fm.meta, blocks: body.blocks };
}

/** Đọc post.md (bản Anh) và post.vi.md. Bản Việt lấy slug, chủ đề, sườn, ngày, ảnh bìa từ bản Anh. */
export function readPostDir(dir: string): { en: PostDraft; vi: PostDraft; errors: string[] } {
  const errors: string[] = [];
  const enFile = readFile(dir, EN_FILE, errors);
  const viFile = readFile(dir, VI_FILE, errors);
  const m = enFile?.meta ?? {};
  const v = viFile?.meta ?? {};

  errors.push(...unknownKeys(EN_FILE, 'phần đầu', m, EN_KEYS));
  errors.push(...unknownKeys(EN_FILE, 'coverImage', m.coverImage, COVER_KEYS));
  for (const s of Array.isArray(m.sources) ? m.sources : [])
    errors.push(...unknownKeys(EN_FILE, 'sources', s, SOURCE_KEYS));
  errors.push(
    ...unknownKeys(VI_FILE, 'phần đầu', v, VI_KEYS, ' (ô này lấy từ bản Anh, bỏ khỏi post.vi.md)'),
  );
  errors.push(...unknownKeys(VI_FILE, 'coverImage', v.coverImage, COVER_KEYS));
  for (const s of Array.isArray(v.sources) ? v.sources : [])
    errors.push(...unknownKeys(VI_FILE, 'sources', s, SOURCE_KEYS));

  const cover = obj(m.coverImage);
  const en: PostDraft = {
    language: 'en',
    title: str(m.title),
    slug: str(m.slug),
    description: str(m.description),
    publishedAt: str(m.publishedAt),
    topic: str(m.topic),
    outline: str(m.outline),
    coverImage: { file: str(cover.file), alt: str(cover.alt), credit: str(cover.credit) },
    body: enFile?.blocks ?? [],
    sources: readSources(m.sources),
    recommended: (Array.isArray(m.recommended) ? m.recommended : []).map(str),
    ...optional('updatedAt', optStr(m.updatedAt)),
    ...optional('series', optStr(m.series)),
    ...optional('seriesPart', optPart(m.seriesPart)),
  };
  // Ngày cập nhật riêng từng bản (SPEC R16 mục 7); loạt bài lấy theo bản Anh như chủ đề.
  const shared: PostDraft = { ...en };
  delete shared.updatedAt;
  const vi: PostDraft = {
    ...shared,
    ...optional('updatedAt', optStr(v.updatedAt)),
    language: 'vi',
    title: str(v.title),
    description: str(v.description),
    coverImage: viCover(en.coverImage, obj(v.coverImage)),
    body: viFile?.blocks ?? [],
    sources: v.sources == null ? en.sources : readSources(v.sources),
    recommended: [],
  };
  return { en, vi, errors };
}

/**
 * Ảnh bìa bản Việt: alt riêng; file và credit riêng nếu post.vi.md có (ảnh bìa có chữ tiếng Việt),
 * không có thì dùng ảnh và credit của bản Anh.
 */
function viCover(en: PostDraft['coverImage'], v: Meta): PostDraft['coverImage'] {
  const file = str(v.file);
  return {
    file: file || en.file,
    alt: str(v.alt),
    credit: v.credit == null ? en.credit : str(v.credit),
  };
}

/** Kích thước ảnh PNG, JPEG, WebP đọc từ phần đầu file. null nếu không phải ảnh. */
export function imageInfo(
  buf: Buffer,
): { format: 'png' | 'jpeg' | 'webp'; width: number; height: number } | null {
  if (buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47)
    return { format: 'png', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 8 < buf.length && buf[i] === 0xff) {
      const marker = buf[i + 1]!;
      const isSof = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isSof)
        return { format: 'jpeg', height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
    return null;
  }
  if (
    buf.length >= 30 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X')
      return {
        format: 'webp',
        width: buf.readUIntLE(24, 3) + 1,
        height: buf.readUIntLE(27, 3) + 1,
      };
    if (chunk === 'VP8 ')
      return {
        format: 'webp',
        width: buf.readUInt16LE(26) & 0x3fff,
        height: buf.readUInt16LE(28) & 0x3fff,
      };
    if (chunk === 'VP8L') {
      const b = buf.readUInt32LE(21);
      return { format: 'webp', width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
  }
  return null;
}

function checkImages(dir: string, post: PostDraft): string[] {
  const errors: string[] = [];
  const files = new Set<string>();
  if (post.coverImage.file) files.add(post.coverImage.file);
  for (const b of post.body)
    if ((b._type === 'figure' || b._type === 'card') && b.file) files.add(b.file);
  for (const name of files) {
    const at = `ảnh "${name}"`;
    if (!/^[^/\\]+$/.test(name) || name.startsWith('.')) {
      errors.push(`${at}: chỉ ghi tên file nằm ngay trong thư mục bài`);
      continue;
    }
    if (!IMAGE_EXT.some((x) => name.toLowerCase().endsWith(x))) {
      errors.push(`${at}: chỉ nhận ${IMAGE_EXT.join(', ')}`);
      continue;
    }
    const path = join(dir, name);
    if (!existsSync(path)) {
      errors.push(`${at}: không có trong thư mục bài`);
      continue;
    }
    if (statSync(path).size > IMAGE_MAX_BYTES) {
      errors.push(`${at}: lớn hơn 5 MB, cần nén lại`);
      continue;
    }
    const info = imageInfo(readFileSync(path));
    if (!info) errors.push(`${at}: không đọc được, có thể file hỏng`);
    else if (name === post.coverImage.file && info.width < COVER_MIN_WIDTH)
      errors.push(`ảnh bìa "${name}": rộng ${info.width}px, cần ít nhất ${COVER_MIN_WIDTH}px`);
  }
  return errors;
}

export type ExistingPost = {
  _id: string;
  slug: string;
  series?: string | null;
  seriesPart?: number | null;
};
export type CheckOptions = {
  bannedNames: readonly string[];
  /** Bài tiếng Anh đã đăng trên Sanity. */
  existing: readonly ExistingPost[];
  /** Sửa bài đã đăng bằng lệnh này (cờ --update). */
  update?: boolean;
};
export type CheckResult = {
  en: PostDraft;
  vi: PostDraft;
  errors: string[];
  idBySlug: Record<string, string>;
};

export const postId = (slug: string, lang: string) => `post-${slug}-${lang}`;

/** Chữ phần thân bài theo thứ tự đọc (đoạn văn, chú thích ảnh, trích dẫn, khung). */
function bodyText(p: PostDraft): string {
  return (p.body ?? [])
    .map((b) => {
      if (b._type === 'block') return b.children.map((c) => c.text).join('');
      if (b._type === 'figure') return [b.caption].filter(Boolean).join('\n');
      if (b._type === 'pullQuote') return b.text;
      if (b._type === 'callout') return [b.title, b.text].filter(Boolean).join('\n');
      return dataBlockText(b)
        .filter((t) => b._type !== 'card' || t !== b.file)
        .join('\n');
    })
    .join('\n');
}

/** Đọc và kiểm tra cả thư mục bài. errors rỗng nghĩa là đăng được. */
export function checkPost(dir: string, opts: CheckOptions): CheckResult {
  const { en, vi, errors } = readPostDir(dir);
  const idBySlug = Object.fromEntries(opts.existing.map((p) => [p.slug, p._id]));
  const banned = { bannedNames: opts.bannedNames };
  errors.push(...validatePost(en, banned).map((e) => `en: ${e}`));
  errors.push(...validatePost(vi, banned).map((e) => `vi: ${e}`));
  errors.push(...new Set([...checkImages(dir, en), ...checkImages(dir, vi)]));
  errors.push(
    ...firstUseIssues(bodyText(vi)).map(
      (t) => `vi: thuật ngữ "${t}" lần đầu trong bài phải viết đủ: ${GLOSSARY[t]}`,
    ),
  );

  // SPEC R17 mục 2: bản Việt có đủ các khối số liệu như bản Anh, cùng loại, cùng thứ tự.
  const kinds = (p: PostDraft) => p.body.map((b) => b._type).filter(isDataKind);
  const [enKinds, viKinds] = [kinds(en), kinds(vi)];
  if (enKinds.join() !== viKinds.join())
    errors.push(
      `vi: khối số liệu phải giống bản Anh, cùng loại và cùng thứ tự (bản Anh: ${enKinds.join(', ') || 'không có'}; bản Việt: ${viKinds.join(', ') || 'không có'})`,
    );

  const current = idBySlug[en.slug];
  if (en.slug && current && current !== postId(en.slug, 'en'))
    errors.push(`slug "${en.slug}": đã có bài tạo trong Studio. Sửa bài đó trong Studio.`);
  else if (en.slug && current && !opts.update)
    errors.push(`slug "${en.slug}": bài đã đăng. Muốn sửa bài này thì chạy lại kèm --update.`);
  else if (en.slug && !current && opts.update)
    errors.push(`slug "${en.slug}": bài chưa có trên Sanity, bỏ --update để đăng mới.`);

  // SPEC R16 mục 10: hai bài cùng loạt không trùng số phần.
  const clash = opts.existing.find(
    (p) =>
      p.slug !== en.slug && en.series && p.series === en.series && p.seriesPart === en.seriesPart,
  );
  if (clash)
    errors.push(
      `seriesPart: loạt "${en.series}" đã có phần ${en.seriesPart} là bài "${clash.slug}". Đổi số phần.`,
    );

  for (const slug of en.recommended)
    if (slug !== en.slug && !idBySlug[slug])
      errors.push(`recommended: "${slug}" chưa có bài tiếng Anh đã đăng`);

  return { en, vi, errors, idBySlug };
}

const withKeys = (blocks: DraftBlock[], dir: string) =>
  blocks.map((b, i) => {
    if (b._type === 'block')
      return {
        ...b,
        _key: `b${i}`,
        children: b.children.map((c, j) => ({ _type: 'span', _key: `b${i}s${j}`, ...c })),
      };
    if (b._type === 'figure') {
      const { file, ...rest } = b;
      return { ...rest, _key: `b${i}`, image: asset(dir, file) };
    }
    const key = `b${i}`;
    // Mục là object thì cần _key; mục là chữ (checklist, head, series, cells) thì không.
    const keyed = <T extends object>(list: T[], p: string) =>
      list.map((x, j) => ({ _key: `${key}${p}${j}`, ...x }));
    if (b._type === 'stats' || b._type === 'timeline')
      return { ...b, _key: key, items: keyed<object>(b.items, 'i') };
    if (b._type === 'bars' || b._type === 'table')
      return { ...b, _key: key, rows: keyed<object>(b.rows, 'r') };
    if (b._type === 'card') {
      const { file, ...rest } = b;
      return { ...rest, _key: key, image: asset(dir, file), rows: keyed(b.rows, 'r') };
    }
    return { ...b, _key: key };
  });

const asset = (dir: string, file: string) => ({
  _type: 'image',
  _sanityAsset: `image@${pathToFileURL(join(dir, file)).href}`,
});

/** Hai document (en, vi) để nhập bằng `sanity dataset import`. Cả hai đã Publish (SPEC R9b). */
export function toDocuments(r: CheckResult, dir: string): Record<string, unknown>[] {
  const ids = { en: postId(r.en.slug, 'en'), vi: postId(r.vi.slug, 'vi') };
  return (['en', 'vi'] as const).map((lang) => {
    const p = r[lang];
    const other = lang === 'en' ? 'vi' : 'en';
    return {
      _id: ids[lang],
      _type: 'post',
      language: lang,
      translation: { _type: 'reference', _ref: ids[other] },
      title: p.title,
      slug: { _type: 'slug', current: p.slug },
      description: p.description,
      publishedAt: p.publishedAt,
      topic: p.topic,
      outline: p.outline,
      coverImage: {
        ...asset(dir, p.coverImage.file),
        alt: p.coverImage.alt,
        credit: p.coverImage.credit,
      },
      ...optional('updatedAt', p.updatedAt),
      ...optional('series', p.series),
      ...optional('seriesPart', p.seriesPart),
      body: withKeys(p.body, dir),
      sources: p.sources.map((s, i) => ({ _key: `s${i}`, _type: 'source', ...s })),
      recommended: p.recommended.map((slug, i) => ({
        _key: `r${i}`,
        _type: 'reference',
        _ref: r.idBySlug[slug],
      })),
    };
  });
}
