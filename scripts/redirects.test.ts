import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// SPEC R18 mục 2 và 17: địa chỉ cũ chuyển 301 sang địa chỉ mới. Test đọc đúng các dòng
// RewriteRule trong hosting/common.htaccess (giữa BEGIN/END) và chạy lại bằng RegExp.

const htaccess = readFileSync(path.join(__dirname, '../hosting/common.htaccess'), 'utf8');
const block = htaccess.slice(
  htaccess.indexOf('# BEGIN chuyển địa chỉ cũ'),
  htaccess.indexOf('# END chuyển địa chỉ cũ'),
);
const rules = [...block.matchAll(/^\s*RewriteRule\s+(\S+)\s+(\S+)\s+\[([^\]]+)\]/gm)].map((m) => ({
  re: new RegExp(m[1]!),
  to: m[2]!,
  flags: m[3]!,
}));

/** Địa chỉ trình duyệt được chuyển tới (giữ query như Apache), hoặc null nếu không chuyển. */
function redirect(url: string): string | null {
  const [p, q] = url.split('?');
  const rel = p!.replace(/^\//, '');
  for (const r of rules) {
    const m = rel.match(r.re);
    if (!m) continue;
    const target = r.to.replace(/\$(\d)/g, (_, i: string) => m[Number(i)] ?? '');
    return q ? `${target}?${q}` : target;
  }
  return null;
}

describe('chuyển địa chỉ cũ (hosting/common.htaccess)', () => {
  it('mọi luật là 301 và dừng ở luật đầu tiên khớp', () => {
    expect(rules.length).toBeGreaterThan(4);
    for (const r of rules) expect(r.flags).toBe('R=301,L');
  });

  it.each([
    ['/vi/', '/'],
    ['/vi', '/'],
    ['/vi/kho-bai/', '/kho-bai/'],
    ['/vi/kho-bai/an-suong/', '/kho-bai/an-suong/'],
    ['/vi/blog/chu-de/thi-truong/', '/blog/chu-de/thi-truong/'],
    ['/vi/tuyen-dung/da-gui/?id=UV-2612-0001', '/tuyen-dung/da-gui/?id=UV-2612-0001'],
    ['/warehouse/', '/en/warehouse/'],
    ['/warehouse/song-than-3/', '/en/warehouse/song-than-3/'],
    ['/transport/', '/en/transport/'],
    ['/all-in-one/', '/en/all-in-one/'],
    ['/about/', '/en/about/'],
    // Rà sau phát hành (SPEC R18 mục 2): không có / cuối thì chuyển thẳng bản có /, một lần.
    ['/about', '/en/about/'],
    ['/warehouse', '/en/warehouse/'],
    ['/careers', '/en/careers/'],
    ['/quote?service=transport', '/en/quote/?service=transport'],
    ['/quote/?service=warehouse&utm_source=zalo', '/en/quote/?service=warehouse&utm_source=zalo'],
    ['/quote/sent/', '/en/quote/sent/'],
    ['/tracking/', '/en/tracking/'],
    // SPEC R20 mục 4.
    ['/contact/', '/en/contact/'],
    ['/contact', '/en/contact/'],
    ['/contact/sent/', '/en/contact/sent/'],
    ['/privacy/', '/en/privacy/'],
    ['/careers/marketing-intern/', '/en/careers/marketing-intern/'],
    ['/blog/topic/market-news/', '/en/blog/topic/market-news/'],
    ['/warehouse/dangerous-goods/', '/en/warehouse/binh-chanh/'],
    ['/en/warehouse/dangerous-goods/', '/en/warehouse/binh-chanh/'],
    ['/vi/kho-bai/dangerous-goods/', '/kho-bai/binh-chanh/'],
    ['/kho-bai/dangerous-goods/', '/kho-bai/binh-chanh/'],
  ])('%s → %s', (from, to) => {
    expect(redirect(from)).toBe(to);
  });

  it.each([
    '/',
    '/blog/',
    '/blog/hcmc-warehouses-99-1-percent-full-tet-2027/',
    '/en/',
    '/en/warehouse/an-suong/',
    '/kho-bai/an-suong/',
    '/warehousex/',
    '/video/',
    '/studio/',
    '/api/lead.php',
  ])('%s không chuyển', (url) => {
    expect(redirect(url)).toBeNull();
  });
});
