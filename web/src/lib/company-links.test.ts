import { describe, expect, it } from 'vitest';
import { mapsProfile, withCompanyLinks } from './company-links';
import type { BodyBlock } from './post-body';

describe('mapsProfile (SPEC R24 mục 2)', () => {
  it('nhận link Google Maps, bỏ khoảng trắng thừa', () => {
    for (const url of [
      'https://www.google.com/maps?cid=1234567890123456789',
      'https://google.com/maps/place/WingX',
      'https://maps.google.com/?cid=1',
      'https://maps.app.goo.gl/abc',
    ])
      expect(mapsProfile({ gbpUrl: ` ${url} ` }), url).toBe(url);
  });

  it('ô trống, link không phải Google Maps hoặc không https thì bỏ', () => {
    for (const gbpUrl of [
      null,
      '  ',
      'không phải link',
      'https://share.google/abc',
      'https://www.google.com/search?q=wingx',
      'https://www.google.com/mapsx',
      'http://www.google.com/maps?cid=1',
      'https://google.com.example.com/maps?cid=1',
      'javascript:alert(1)',
    ])
      expect(mapsProfile({ gbpUrl }), String(gbpUrl)).toBeNull();
    expect(mapsProfile(null)).toBeNull();
  });
});

describe('withCompanyLinks (SPEC R24 mục 3)', () => {
  const social = [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/wingx-logistics/' },
    { label: 'Facebook', href: 'https://www.facebook.com/wingxlogistics/' },
  ];
  const block = (...hrefs: string[]): BodyBlock => ({
    _type: 'block',
    _key: 'b',
    children: [{ _type: 'span', text: 'x' }],
    markDefs: hrefs.map((href, i) => ({ _key: `l${i}`, _type: 'link', href })),
  });
  const hrefs = (b: BodyBlock) => (b._type === 'block' ? b.markDefs?.map((d) => d.href) : []);

  it('link dạng số của WingX đổi sang link trong Thông tin chung', () => {
    const [b] = withCompanyLinks(
      [
        block(
          'https://www.linkedin.com/company/144260370/',
          'https://linkedin.com/company/144260370',
          'https://www.facebook.com/1434920496380435',
          'https://web.facebook.com/1434920496380435/',
        ),
      ],
      social,
    );
    expect(hrefs(b!)).toEqual([social[0]!.href, social[0]!.href, social[1]!.href, social[1]!.href]);
  });

  it('link khác giữ nguyên', () => {
    const keep = [
      'https://www.linkedin.com/company/999/',
      'https://www.linkedin.com/posts/144260370/',
      'https://www.facebook.com/1434920496380435/posts/1',
      'https://example.com/company/144260370/',
      '/bao-gia/',
      'mailto:info@wingx-logistics.vn',
    ];
    expect(hrefs(withCompanyLinks([block(...keep)], social)[0]!)).toEqual(keep);
  });

  it('chưa có link trong Thông tin chung thì giữ link cũ; khối không có link giữ nguyên', () => {
    const old = 'https://www.linkedin.com/company/144260370/';
    expect(hrefs(withCompanyLinks([block(old)], [])[0]!)).toEqual([old]);
    const quote: BodyBlock = { _type: 'pullQuote', _key: 'q', text: 'a', attribution: 'b' };
    expect(withCompanyLinks([quote], social)).toEqual([quote]);
  });
});
