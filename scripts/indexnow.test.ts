import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from 'yaml';
// @ts-expect-error: file .mjs không có kiểu
import * as indexnow from './indexnow.mjs';

const { KEY, MANIFEST, changedPages, mainText, pageHashes, readLive, submit, writeFiles } =
  indexnow as unknown as {
    KEY: string;
    MANIFEST: string;
    mainText: (html: string) => string;
    pageHashes: (out: string, site: string) => Hashes;
    changedPages: (before: unknown, after: Hashes) => string[] | null;
    writeFiles: (out: string, site: string) => void;
    readLive: (site: string, fetcher: unknown) => Promise<unknown>;
    submit: (o: {
      site: string;
      urls: string[];
      fetcher: unknown;
    }) => Promise<{ ok: boolean; status: string }>;
  };
type Hashes = { v: number; pages: Record<string, string> };
const SITE = 'https://wingx-logistics.vn';
const page = (main: string, outside = '') =>
  `<html><body><header>${outside}</header><main class="a">${main}</main><footer>${outside}</footer></body></html>`;

let dir = '';
afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
  dir = '';
});
function release(pages: Record<string, string>) {
  dir = mkdtempSync(path.join(tmpdir(), 'wingx-indexnow-'));
  for (const [p, html] of Object.entries(pages)) {
    mkdirSync(path.join(dir, p), { recursive: true });
    writeFileSync(path.join(dir, p, 'index.html'), html);
  }
  const locs = Object.keys(pages).map((p) => `<url><loc>${SITE}/${p}</loc></url>`);
  writeFileSync(path.join(dir, 'sitemap.xml'), `<urlset>${locs.join('')}</urlset>`);
  return dir;
}

describe('mainText: chữ và link trong nội dung chính (SPEC R25 mục 5)', () => {
  const base = page('<h1 class="x1">Kho</h1><p>Giá <a class="l" href="/kho-bai/">xem</a></p>');

  it('đổi chữ hoặc đổi link thì khác', () => {
    expect(mainText(base.replace('Giá', 'Giá mới'))).not.toBe(mainText(base));
    expect(mainText(base.replace('href="/kho-bai/"', 'href="/van-tai/"'))).not.toBe(mainText(base));
  });

  it('đổi menu, chân trang, tên class, script, chú thích thì không khác', () => {
    const same = page(
      '<script>var a=1</script><h1 class="x2">Kho</h1><p>Giá<!-- --> <a class="m" href="/kho-bai/">xem</a></p><style>p{}</style>',
      'menu mới',
    );
    expect(mainText(same)).toBe(mainText(base));
  });

  it('bỏ danh sách tự sinh: thanh điều hướng, bài trước và sau, bài liên quan', () => {
    const post = (extra: string) => page(`<article>Bài${extra}</article>`);
    const nav = '<nav aria-label="Bài trước"><a href="/blog/a/">A</a></nav>';
    const related =
      '<section class="r" data-auto-list="true"><article><a href="/blog/b/">B</a></article></section>';
    expect(mainText(post(nav + related))).toBe(mainText(post('')));
  });

  it('trang không có <main> thì báo lỗi', () => {
    expect(() => mainText('<html></html>')).toThrow(/main/);
  });
});

describe('chọn trang để gửi', () => {
  it('chỉ trang trong sitemap; gửi trang đổi và trang mới, không gửi trang giữ nguyên', () => {
    const before = pageHashes(release({ '': page('A'), 'kho-bai/': page('B') }), SITE);
    rmSync(dir, { recursive: true, force: true });
    const after = pageHashes(
      release({ '': page('A'), 'kho-bai/': page('B2'), 'blog/moi/': page('C') }),
      SITE,
    );
    expect(Object.keys(before.pages)).toEqual([`${SITE}/`, `${SITE}/kho-bai/`]);
    expect(changedPages(before, after)).toEqual([`${SITE}/kho-bai/`, `${SITE}/blog/moi/`]);
    expect(changedPages(after, after)).toEqual([]);
  });

  it('chưa có bản trước, hoặc bản trước tính theo cách cũ: null, không gửi gì', () => {
    const after = pageHashes(release({ '': page('A') }), SITE);
    for (const before of [null, {}, { v: after.v - 1, pages: {} }, 'x'])
      expect(changedPages(before, after)).toBeNull();
  });
});

describe('file khóa và file mã trang trong bản tải lên', () => {
  it('tên file khóa trùng nội dung, khóa đúng dạng IndexNow', () => {
    const out = release({ '': page('A') });
    writeFiles(out, SITE);
    expect(KEY).toMatch(/^[0-9a-f]{32}$/);
    expect(readFileSync(path.join(out, `${KEY}.txt`), 'utf8')).toBe(KEY);
    expect(JSON.parse(readFileSync(path.join(out, MANIFEST), 'utf8'))).toEqual(
      pageHashes(out, SITE),
    );
  });
});

describe('đọc bản đang chạy và gửi', () => {
  it('bản đang chạy chưa có file (404) thì null; máy chủ lỗi thì báo lỗi', async () => {
    const reply =
      (status: number, body = '') =>
      async () =>
        new Response(body, { status });
    expect(await readLive(SITE, reply(404))).toBeNull();
    expect(await readLive(SITE, reply(200, '{"v":1,"pages":{}}'))).toEqual({ v: 1, pages: {} });
    await expect(readLive(SITE, reply(503))).rejects.toThrow('503');
  });

  it('gửi đúng dạng; 200 và 202 là nhận, mã khác hoặc mất mạng thì ok = false, không ném lỗi', async () => {
    const fetcher = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
      async () => new Response('', { status: 202 }),
    );
    const urls = [`${SITE}/kho-bai/`];
    expect(await submit({ site: SITE, urls, fetcher })).toMatchObject({ ok: true });
    const [url, init] = fetcher.mock.calls[0]!;
    expect(url).toBe('https://api.indexnow.org/indexnow');
    expect(JSON.parse(String(init.body))).toEqual({
      host: 'wingx-logistics.vn',
      key: KEY,
      keyLocation: `${SITE}/${KEY}.txt`,
      urlList: urls,
    });
    const bad = async () => new Response('', { status: 403 });
    expect(await submit({ site: SITE, urls, fetcher: bad })).toEqual({
      ok: false,
      status: 'HTTP 403',
    });
    const down = async () => Promise.reject(new Error('mất mạng'));
    expect(await submit({ site: SITE, urls, fetcher: down })).toEqual({
      ok: false,
      status: 'mất mạng',
    });
  });
});

describe('workflow deploy', () => {
  type Step = { name?: string; if?: string; run?: string; 'continue-on-error'?: boolean };
  const yml = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  const steps = (parse(yml) as { jobs: { deploy: { steps: Step[] } } }).jobs.deploy.steps;
  const at = (test: (s: Step) => boolean) => steps.findIndex(test);

  it('chỉ chạy cho web thật, lỗi không làm hỏng deploy, đúng thứ tự', () => {
    const own = steps.filter((s) => s.run?.includes('scripts/indexnow.mjs'));
    expect(own).toHaveLength(2);
    for (const s of own) {
      expect(s.if).toBe("env.TARGET == 'production'");
      expect(s['continue-on-error']).toBe(true);
    }
    const before = at((s) => !!s.run?.includes('indexnow.mjs before'));
    const upload = at((s) => !!s.run?.includes('scripts/deploy.sh'));
    const smoke = at((s) => s.name === 'Smoke test');
    const send = at((s) => !!s.run?.includes('indexnow.mjs submit'));
    expect([before, upload, smoke, send]).toEqual(
      [...[before, upload, smoke, send]].sort((a, b) => a - b),
    );
    expect(before).toBeGreaterThan(-1);
  });
});
