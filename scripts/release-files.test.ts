import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { releaseFiles, writeReleaseFiles } from './release-files.mjs';

const URL = 'https://wingx-logistics.vn';
/** Các dòng lệnh (bỏ dòng trống và chú thích) của một file .htaccess. */
const directives = (s: string) => s.split('\n').filter((l) => l.trim() && !l.startsWith('#'));
const files = (target: string, indexable: boolean) =>
  releaseFiles({ target, indexable, siteUrl: URL }) as {
    htaccess: string;
    enHtaccess: string;
    robots: string;
  };

describe('release-files: .htaccess và robots.txt theo trạng thái ra mắt', () => {
  it('production chưa ra mắt: mật khẩu, noindex, robots chặn hết', () => {
    const f = files('production', false);
    expect(f.htaccess).toContain('Require valid-user');
    expect(f.htaccess).toContain('X-Robots-Tag "noindex, nofollow"');
    expect(f.htaccess).toContain('<Files "send-quote.php">');
    expect(f.robots).toBe('User-agent: *\nDisallow: /\n');
  });

  it('production đã ra mắt: không mật khẩu, không noindex, robots trỏ sitemap', () => {
    const f = files('production', true);
    expect(f.htaccess).not.toContain('Require valid-user');
    expect(f.htaccess).not.toContain('X-Robots-Tag');
    expect(f.htaccess).toContain('SetEnv WINGX_CONFIG /home/khvobsfh/wingx-logistics.vn/');
    expect(f.htaccess).toContain('Options -Indexes');
    expect(f.robots).toBe(
      'User-agent: *\nAllow: /\nDisallow: /studio/\nDisallow: /api/\n\nSitemap: https://wingx-logistics.vn/sitemap.xml\n',
    );
  });

  it('staging luôn có mật khẩu và chặn index, kể cả khi biến bật nhầm', () => {
    for (const indexable of [false, true]) {
      const f = files('staging', indexable);
      expect(f.htaccess).toContain('Require valid-user');
      expect(f.htaccess).toContain('noindex');
      expect(f.htaccess).toContain('staging.wingx-logistics.vn/wingx-config.php');
      expect(f.robots).toBe('User-agent: *\nDisallow: /\n');
    }
  });

  it('môi trường lạ thì báo lỗi', () => {
    expect(() => files('dev', false)).toThrow();
  });

  // Rà sau phát hành (SPEC R18 mục 2): LiteSpeed bỏ qua ErrorDocument trong <If>, nên /en/...
  // không có hiện trang 404 tiếng Việt. Trang 404 tiếng Anh nằm ở /en/.htaccess riêng.
  it('404: gốc là trang Việt, /en/.htaccess chỉ đặt trang 404 tiếng Anh, không dùng <If>', () => {
    for (const target of ['staging', 'production']) {
      const f = files(target, true);
      expect(f.htaccess).toContain('ErrorDocument 404 /404.html');
      expect(directives(f.htaccess).join('\n')).not.toMatch(/<If\b/);
      expect(f.htaccess).not.toContain('/en/404/');
      expect(directives(f.enHtaccess)).toEqual(['ErrorDocument 404 /en/404/index.html']);
    }
  });
});

describe('writeReleaseFiles: ghi file vào thư mục release', () => {
  let dir = '';
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  function release(withPages: string[]) {
    dir = mkdtempSync(path.join(tmpdir(), 'wingx-release-'));
    for (const p of withPages) {
      mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
      writeFileSync(path.join(dir, p), '<html></html>');
    }
    return dir;
  }

  it('ghi .htaccess, robots.txt và en/.htaccess', () => {
    const out = release(['404.html', 'en/404/index.html']);
    writeReleaseFiles({ target: 'production', indexable: true, siteUrl: URL, out });
    expect(readFileSync(path.join(out, '.htaccess'), 'utf8')).toContain(
      'ErrorDocument 404 /404.html',
    );
    expect(directives(readFileSync(path.join(out, 'en/.htaccess'), 'utf8'))).toEqual([
      'ErrorDocument 404 /en/404/index.html',
    ]);
    expect(readFileSync(path.join(out, 'robots.txt'), 'utf8')).toContain('Sitemap:');
  });

  it('bản build thiếu trang 404 nào thì dừng, không ghi', () => {
    for (const pages of [['404.html'], ['en/404/index.html']]) {
      const out = release(pages);
      expect(() =>
        writeReleaseFiles({ target: 'staging', indexable: false, siteUrl: URL, out }),
      ).toThrow(/404/);
      rmSync(out, { recursive: true, force: true });
    }
  });
});
