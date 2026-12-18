import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { releaseFiles } from './release-files.mjs';

const URL = 'https://wingx-logistics.vn';
const files = (target: string, indexable: boolean) =>
  releaseFiles({ target, indexable, siteUrl: URL }) as { htaccess: string; robots: string };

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
});
