import { mkdtempSync, readFileSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkPost, imageInfo, readPostDir, splitFrontMatter, toDocuments } from './lib';

// SPEC R9b: lệnh post:check / post:publish đọc thư mục một bài, kiểm tra, rồi tạo document
// để nhập vào Sanity.

const FIXTURE = resolve('tests/fixtures/blog-post');

/** Chép bài mẫu sang thư mục tạm rồi sửa một file. */
function variant(file: string, edit: (s: string) => string) {
  const dir = mkdtempSync(join(tmpdir(), 'post-'));
  cpSync(FIXTURE, dir, { recursive: true });
  writeFileSync(join(dir, file), edit(readFileSync(join(dir, file), 'utf8')));
  return dir;
}

describe('splitFrontMatter', () => {
  it('tách phần đầu, trả số dòng để lỗi thân bài chỉ đúng dòng', () => {
    expect(splitFrontMatter('---\na: 1\n---\nBody')).toEqual({
      meta: { a: 1 },
      body: 'Body',
      lineOffset: 3,
      errors: [],
    });
  });

  it('thiếu phần đầu hoặc YAML sai thì báo lỗi', () => {
    expect(splitFrontMatter('Body only').errors).toEqual([expect.stringContaining('---')]);
    expect(splitFrontMatter('---\na: [1\n---\n').errors).toHaveLength(1);
  });
});

describe('readPostDir', () => {
  it('bài mẫu đọc được, bản Việt lấy slug, chủ đề, sườn, ngày, ảnh bìa, nguồn từ bản Anh', () => {
    const { en, vi, errors } = readPostDir(FIXTURE);
    expect(errors).toEqual([]);
    expect(en.language).toBe('en');
    expect(en.publishedAt).toBe('2026-12-18');
    expect(vi.language).toBe('vi');
    expect(vi.title).toBe('Bài mẫu dùng cho test');
    expect(vi.slug).toBe(en.slug);
    expect(vi.topic).toBe(en.topic);
    expect(vi.coverImage).toEqual({ ...en.coverImage, alt: 'Logo WingX trên nền tối' });
    expect(vi.sources).toEqual(en.sources);
    expect(vi.recommended).toEqual([]);
  });

  it('post.vi.md có ảnh bìa riêng (file, credit) thì bản Việt dùng ảnh đó', () => {
    const dir = variant('post.vi.md', (t) =>
      t.replace(
        '  alt: Logo WingX trên nền tối',
        '  file: cover-vi.png\n  alt: Logo WingX trên nền tối\n  credit: WingX, bản Việt',
      ),
    );
    cpSync(join(dir, 'cover.png'), join(dir, 'cover-vi.png'));
    const { en, vi, errors } = readPostDir(dir);
    expect(errors).toEqual([]);
    expect(en.coverImage.file).toBe('cover.png');
    expect(vi.coverImage).toEqual({
      file: 'cover-vi.png',
      alt: 'Logo WingX trên nền tối',
      credit: 'WingX, bản Việt',
    });
    const [, viDoc] = toDocuments(checkPost(dir, { bannedNames: [], existing: [] }), dir);
    expect(viDoc!.coverImage).toMatchObject({
      _sanityAsset: `image@${pathToFileURL(join(dir, 'cover-vi.png')).href}`,
      credit: 'WingX, bản Việt',
    });
  });

  it('ảnh bìa riêng của bản Việt cũng được kiểm tra', () => {
    const dir = variant('post.vi.md', (t) =>
      t.replace(
        '  alt: Logo WingX trên nền tối',
        '  file: cover-vi.png\n  alt: Logo WingX trên nền tối',
      ),
    );
    expect(checkPost(dir, { bannedNames: [], existing: [] }).errors).toEqual([
      expect.stringContaining('cover-vi.png'),
    ]);
  });

  it('ô lạ trong phần đầu (gõ sai tên ô) thì báo lỗi', () => {
    const dir = variant('post.md', (s) => s.replace('description:', 'desciption:'));
    expect(readPostDir(dir).errors).toEqual([expect.stringMatching(/post\.md.*desciption/)]);
  });

  it('bản Việt không được đặt ô chỉ lấy từ bản Anh', () => {
    const dir = variant('post.vi.md', (s) => s.replace('---\n\n', 'slug: khac\n---\n\n'));
    expect(readPostDir(dir).errors).toEqual([expect.stringMatching(/post\.vi\.md.*slug/)]);
  });

  it('thiếu post.vi.md thì báo lỗi', () => {
    const dir = mkdtempSync(join(tmpdir(), 'post-'));
    cpSync(join(FIXTURE, 'post.md'), join(dir, 'post.md'));
    expect(readPostDir(dir).errors).toEqual([expect.stringContaining('post.vi.md')]);
  });

  it('lỗi thân bài có tên file và số dòng trong file', () => {
    const dir = variant('post.md', (s) => s.replace('## First section', '# First section'));
    const md = readFileSync(join(dir, 'post.md'), 'utf8').split('\n');
    const line = md.indexOf('# First section') + 1;
    expect(readPostDir(dir).errors).toEqual([expect.stringContaining(`post.md dòng ${line}`)]);
  });
});

describe('readPostDir: ngày cập nhật và loạt bài (SPEC R16 mục 7, 10)', () => {
  const withMeta = (file: string, lines: string) =>
    variant(file, (s) => s.replace(/\n---\n/, `\n${lines}\n---\n`));

  it('mỗi bản có ngày cập nhật riêng; bản Việt lấy loạt bài từ bản Anh', () => {
    const dir = withMeta(
      'post.md',
      'updatedAt: 2026-12-19\nseries: customs-rules-2027\nseriesPart: 2',
    );
    writeFileSync(
      join(dir, 'post.vi.md'),
      readFileSync(join(dir, 'post.vi.md'), 'utf8').replace(
        /\n---\n/,
        '\nupdatedAt: 2026-12-20\n---\n',
      ),
    );
    const { en, vi, errors } = readPostDir(dir);
    expect(errors).toEqual([]);
    expect(en).toMatchObject({
      updatedAt: '2026-12-19',
      series: 'customs-rules-2027',
      seriesPart: 2,
    });
    expect(vi).toMatchObject({
      updatedAt: '2026-12-20',
      series: 'customs-rules-2027',
      seriesPart: 2,
    });
  });

  it('không có ngày cập nhật thì để trống, bản Việt không lấy ngày của bản Anh', () => {
    const { en, vi } = readPostDir(withMeta('post.md', 'updatedAt: 2026-12-19'));
    expect(en.updatedAt).toBe('2026-12-19');
    expect(vi.updatedAt).toBeUndefined();
    expect(readPostDir(FIXTURE).en).not.toHaveProperty('series');
  });

  it('bản Việt không được đặt loạt bài', () => {
    const dir = withMeta('post.vi.md', 'series: customs-rules-2027');
    expect(readPostDir(dir).errors).toEqual([expect.stringMatching(/post\.vi\.md.*series/)]);
  });
});

describe('imageInfo', () => {
  it('đọc kích thước PNG', () => {
    expect(imageInfo(readFileSync(join(FIXTURE, 'cover.png')))).toEqual({
      format: 'png',
      width: 1200,
      height: 630,
    });
  });

  it('đọc kích thước JPEG (khung SOF) và WebP (VP8X)', () => {
    const jpeg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x02, 0x76,
      0x04, 0xb0,
    ]);
    expect(imageInfo(jpeg)).toEqual({ format: 'jpeg', width: 1200, height: 630 });
    const webp = Buffer.alloc(30);
    webp.write('RIFF', 0);
    webp.write('WEBPVP8X', 8);
    webp.writeUIntLE(1199, 24, 3);
    webp.writeUIntLE(629, 27, 3);
    expect(imageInfo(webp)).toEqual({ format: 'webp', width: 1200, height: 630 });
  });

  it('file không phải ảnh thì trả null', () => {
    expect(imageInfo(Buffer.from('not an image'))).toBeNull();
  });
});

describe('checkPost', () => {
  const opts = { bannedNames: [], existing: [] };

  it('bài mẫu đạt', () => {
    expect(checkPost(FIXTURE, opts).errors).toEqual([]);
  });

  it('lỗi luật bài (validatePost) có ghi bản nào', () => {
    const dir = variant('post.vi.md', (s) => s.replace('caption: Hình mẫu', 'caption:'));
    expect(checkPost(dir, opts).errors).toEqual([
      expect.stringMatching(/^vi: body\[\d\]\.caption/),
    ]);
  });

  // SPEC R14 mục 7: bài tiếng Việt, thuật ngữ viết tắt lần đầu trong bài phải viết đủ như bảng.
  it('bài tiếng Việt: thuật ngữ viết tắt lần đầu chưa giải thích thì báo lỗi', () => {
    const bare = variant('post.vi.md', (s) => `${s}\nHàng FCL đi Hải Phòng mất 3 ngày.\n`);
    expect(checkPost(bare, opts).errors).toEqual([
      'vi: thuật ngữ "FCL" lần đầu trong bài phải viết đủ: FCL (Full Container Load, hàng nguyên container)',
    ]);
    const full = variant(
      'post.vi.md',
      (s) =>
        `${s}\nHàng FCL (Full Container Load, hàng nguyên container) đi Hải Phòng mất 3 ngày. Hàng FCL đi Hà Nội mất 5 ngày.\n`,
    );
    expect(checkPost(full, opts).errors).toEqual([]);
  });

  it('ảnh không có, sai đường dẫn hoặc ảnh bìa hẹp hơn 1200px', () => {
    const missing = variant('post.md', (s) => s.replace('file=cover.png', 'file=chart.png'));
    expect(checkPost(missing, opts).errors).toEqual([expect.stringContaining('chart.png')]);
    const outside = variant('post.md', (s) => s.replace('file=cover.png', 'file=../cover.png'));
    expect(checkPost(outside, opts).errors).toEqual([expect.stringContaining('../cover.png')]);
    const narrow = variant('post.md', (s) => s);
    const png = readFileSync(join(narrow, 'cover.png'));
    png.writeUInt32BE(800, 16);
    writeFileSync(join(narrow, 'cover.png'), png);
    expect(checkPost(narrow, opts).errors).toEqual([
      expect.stringMatching(/cover\.png.*800.*1200/),
    ]);
  });

  it('slug đã có: chỉ cho ghi đè khi --update và bài do lệnh này tạo', () => {
    const mine = [{ _id: 'post-sample-post-for-tests-en', slug: 'sample-post-for-tests' }];
    expect(checkPost(FIXTURE, { ...opts, existing: mine }).errors).toEqual([
      expect.stringContaining('--update'),
    ]);
    expect(checkPost(FIXTURE, { ...opts, existing: mine, update: true }).errors).toEqual([]);
    const studio = [{ _id: 'a1b2c3', slug: 'sample-post-for-tests' }];
    expect(checkPost(FIXTURE, { ...opts, existing: studio, update: true }).errors).toEqual([
      expect.stringContaining('Studio'),
    ]);
  });

  it('--update cho bài chưa có thì báo lỗi', () => {
    expect(checkPost(FIXTURE, { ...opts, update: true }).errors).toEqual([
      expect.stringContaining('chưa có'),
    ]);
  });

  it('bài nên đọc phải là slug bài tiếng Anh đã đăng', () => {
    const dir = variant('post.md', (s) => s.replace('recommended: []', 'recommended: [old-post]'));
    expect(checkPost(dir, opts).errors).toEqual([expect.stringContaining('old-post')]);
    expect(
      checkPost(dir, { ...opts, existing: [{ _id: 'xyz', slug: 'old-post' }] }).errors,
    ).toEqual([]);
  });

  it('loạt bài: hai bài cùng loạt trùng số phần thì báo lỗi', () => {
    const dir = variant('post.md', (s) =>
      s.replace(/\n---\n/, '\nseries: customs-rules-2027\nseriesPart: 1\n---\n'),
    );
    const other = { _id: 'post-a-en', slug: 'a', series: 'customs-rules-2027', seriesPart: 1 };
    expect(checkPost(dir, { ...opts, existing: [other] }).errors).toEqual([
      expect.stringMatching(/seriesPart: .*phần 1.*"a"/),
    ]);
    expect(checkPost(dir, { ...opts, existing: [{ ...other, seriesPart: 2 }] }).errors).toEqual([]);
  });

  it('ngày cập nhật sớm hơn ngày đăng: lỗi ở bản đó', () => {
    const dir = variant('post.vi.md', (s) =>
      s.replace(/\n---\n/, '\nupdatedAt: 2026-12-01\n---\n'),
    );
    expect(checkPost(dir, opts).errors).toEqual([expect.stringMatching(/^vi: updatedAt: /)]);
  });

  it('tên chủ kho: lỗi ở bản có tên', () => {
    const dir = variant('post.vi.md', (s) => s.replace('Phần một', 'Kho Acme Owner'));
    expect(checkPost(dir, { ...opts, bannedNames: ['Acme Owner'] }).errors).toEqual([
      expect.stringMatching(/^vi: .*chủ kho/),
    ]);
  });
});

describe('toDocuments', () => {
  const read = () =>
    checkPost(FIXTURE, { bannedNames: [], existing: [{ _id: 'xyz', slug: 'old' }] });

  it('_id cố định, cả hai bản đã Publish (không có drafts.), liên kết bản dịch hai chiều', () => {
    const [en, vi] = toDocuments(read(), FIXTURE);
    expect(en!._id).toBe('post-sample-post-for-tests-en');
    expect(vi!._id).toBe('post-sample-post-for-tests-vi');
    expect(en!.translation).toEqual({ _type: 'reference', _ref: vi!._id });
    expect(vi!.translation).toEqual({ _type: 'reference', _ref: en!._id });
    expect(en!.slug).toEqual({ _type: 'slug', current: 'sample-post-for-tests' });
  });

  it('ảnh nhập từ file trong thư mục bài', () => {
    const [en] = toDocuments(read(), FIXTURE);
    const asset = `image@${pathToFileURL(join(FIXTURE, 'cover.png')).href}`;
    expect(en!.coverImage).toEqual({
      _type: 'image',
      _sanityAsset: asset,
      alt: 'WingX logo on a dark background',
      credit: 'WingX',
    });
    const figure = (en!.body as { _type: string }[]).find((b) => b._type === 'figure');
    expect(figure).toMatchObject({ image: { _type: 'image', _sanityAsset: asset } });
    expect(figure).not.toHaveProperty('file');
  });

  it('khối và span có _key; span có _type span', () => {
    const [en] = toDocuments(read(), FIXTURE);
    const body = en!.body as {
      _key: string;
      _type: string;
      children?: { _type: string; _key: string }[];
    }[];
    expect(new Set(body.map((b) => b._key)).size).toBe(body.length);
    expect(body[0]!.children!.every((c) => c._type === 'span' && c._key)).toBe(true);
    expect((en!.sources as { _key: string; _type: string }[])[0]).toMatchObject({
      _key: 's0',
      _type: 'source',
    });
  });

  it('ghi ngày cập nhật và loạt bài khi có, không có thì không ghi ô (SPEC R16)', () => {
    const plain = toDocuments(read(), FIXTURE);
    for (const d of plain) {
      expect(d).not.toHaveProperty('updatedAt');
      expect(d).not.toHaveProperty('series');
      expect(d).not.toHaveProperty('seriesPart');
    }
    const r = read();
    Object.assign(r.en, { updatedAt: '2026-12-19', series: 'customs-rules-2027', seriesPart: 1 });
    Object.assign(r.vi, { series: 'customs-rules-2027', seriesPart: 1 });
    const [en, vi] = toDocuments(r, FIXTURE);
    expect(en).toMatchObject({
      updatedAt: '2026-12-19',
      series: 'customs-rules-2027',
      seriesPart: 1,
    });
    expect(vi).toMatchObject({ series: 'customs-rules-2027', seriesPart: 1 });
    expect(vi).not.toHaveProperty('updatedAt');
  });

  it('bài nên đọc thành reference tới _id bài đã có', () => {
    const r = read();
    r.en.recommended = ['old'];
    const [en] = toDocuments(r, FIXTURE);
    expect(en!.recommended).toEqual([{ _key: 'r0', _type: 'reference', _ref: 'xyz' }]);
  });
});

describe('khối số liệu dạng chữ (SPEC R17)', () => {
  const stats = (title: string) =>
    `\n::: stats\ntitle: ${title}\nitem: Occupancy | 99.1% | | Q3 2026\ncaption: ${title}\ncredit: WingX Logistics\n:::\n`;
  const table = (cfs: string) =>
    `\n::: table\nhead: | Bonded warehouse | ${cfs}\nrow: Holds | Duty-suspended goods | Loose cargo\nrow: Time limit | 1 year | 30 days\ncaption: Compare\ncredit: WingX Logistics\n:::\n`;
  const checklist = `\n::: checklist\ntitle: Before Tet\nitem: Book space\nitem: Confirm trucks\ncaption: Checklist\ncredit: WingX Logistics\n:::\n`;
  /** Thêm khối vào cuối cả bản Anh và bản Việt. */
  function both(en: string, vi: string) {
    const dir = variant('post.md', (s) => s + en);
    writeFileSync(join(dir, 'post.vi.md'), readFileSync(join(dir, 'post.vi.md'), 'utf8') + vi);
    return dir;
  }
  const opts = { bannedNames: [], existing: [] };

  it('hai bản cùng khối, cùng thứ tự thì đạt; NDJSON có _key cho mục là object', () => {
    const dir = both(
      stats('Hub') + table('CFS') + checklist,
      stats('Trung tâm') +
        table('CFS (Container Freight Station, kho gom và tách hàng lẻ)') +
        checklist,
    );
    const r = checkPost(dir, opts);
    expect(r.errors).toEqual([]);
    const [en] = toDocuments(r, dir);
    const body = en!.body as Record<string, unknown>[];
    const s = body.find((b) => b._type === 'stats')!;
    expect((s.items as { _key: string }[])[0]!._key).toBe(`${s._key}i0`);
    const t = body.find((b) => b._type === 'table')!;
    expect(t.rows).toEqual([
      { _key: `${t._key}r0`, cells: ['Holds', 'Duty-suspended goods', 'Loose cargo'] },
      { _key: `${t._key}r1`, cells: ['Time limit', '1 year', '30 days'] },
    ]);
    expect(body.find((b) => b._type === 'checklist')!.items).toEqual([
      'Book space',
      'Confirm trucks',
    ]);
  });

  it('bản Việt thiếu khối hoặc khác thứ tự thì báo lỗi', () => {
    const missing = both(stats('Hub') + checklist, checklist);
    expect(checkPost(missing, opts).errors).toEqual([
      'vi: khối số liệu phải giống bản Anh, cùng loại và cùng thứ tự (bản Anh: stats, checklist; bản Việt: checklist)',
    ]);
    const order = both(stats('Hub') + checklist, checklist + stats('Trung tâm'));
    expect(checkPost(order, opts).errors).toHaveLength(1);
  });

  it('luật khối có ghi bản và vị trí', () => {
    const dir = both(stats('Hub'), stats('Hub').replace('title: Hub\n', ''));
    expect(checkPost(dir, opts).errors).toEqual([
      expect.stringMatching(/^vi: body\[\d+\]\.title: bắt buộc/),
    ]);
  });

  it('thuật ngữ trong khối cũng phải viết đủ ở lần đầu', () => {
    const bare = `\n::: checklist\ntitle: Trước Tết\nitem: Đặt xe FCL\nitem: Xác nhận kho\ncaption: Việc cần làm\ncredit: WingX Logistics\n:::\n`;
    const dir = both(checklist, bare);
    expect(checkPost(dir, opts).errors).toEqual([expect.stringMatching(/^vi: thuật ngữ "FCL"/)]);
  });

  const card = (title: string, file = 'cover.png') =>
    `\n::: card\nfile: ${file}\nalt: A truck\nimageCredit: WingX\ntitle: ${title}\nrow: Best for | Full loads\nrow: Book | 2 days ahead\ncaption: ${title}\ncredit: WingX Logistics\n:::\n`;
  const bars = `\n::: bars\ntitle: Rent\nunit: VND per m²\ntype: single\nrow: Ho Chi Minh City | 150000 | VND 150,000\nrow: Dong Nai | 110000 | VND 110,000\ncaption: Rent\ncredit: WingX Logistics\n:::\n`;

  it('card: ảnh chụp thành ảnh Sanity, không còn ô file; bars có _key cho dòng', () => {
    const dir = both(card('Full truck') + bars, card('Nguyên xe') + bars);
    const r = checkPost(dir, opts);
    expect(r.errors).toEqual([]);
    const body = toDocuments(r, dir)[0]!.body as Record<string, unknown>[];
    const c = body.find((b) => b._type === 'card')!;
    expect(c).not.toHaveProperty('file');
    expect(c.image).toEqual({
      _type: 'image',
      _sanityAsset: `image@${pathToFileURL(join(dir, 'cover.png')).href}`,
    });
    expect((c.rows as { _key: string }[]).every((x) => x._key)).toBe(true);
    const b = body.find((x) => x._type === 'bars')!;
    expect((b.rows as { _key: string; values: number[] }[])[0]).toMatchObject({
      _key: `${b._key}r0`,
      values: [150000],
    });
  });

  it('ảnh của card phải có trong thư mục bài', () => {
    const dir = both(card('Full truck', 'truck.jpg'), card('Nguyên xe', 'truck.jpg'));
    expect(checkPost(dir, opts).errors).toEqual(['ảnh "truck.jpg": không có trong thư mục bài']);
  });
});
