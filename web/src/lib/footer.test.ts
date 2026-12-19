import { describe, expect, it } from 'vitest';
import { footerLines, socialLinks } from './footer';

const base = {
  email: 'info@wingx-logistics.vn',
  hotline: null,
  legalName: null,
  taxCode: null,
  address: null,
  headOffice: null,
  transportLicence: null,
  linkedinUrl: null,
  facebookUrl: null,
  gbpUrl: null,
};

describe('footerLines', () => {
  it('đủ thông tin: 4 dòng theo thứ tự', () => {
    expect(
      footerLines({
        ...base,
        legalName: 'Công ty Mẫu',
        taxCode: '0123456789',
        headOffice: 'Số 1 Đường A,\nPhường B',
        address: 'Số 2 Đường C',
        transportLicence: '000/GPKDVT',
      }),
    ).toEqual([
      'Công ty Mẫu, Tax code 0123456789',
      'Head office: Số 1 Đường A, Phường B',
      'Office: Số 2 Đường C',
      'Road freight transport licence 000/GPKDVT',
    ]);
  });

  it('ô trống thì không hiện, không có chữ giữ chỗ', () => {
    expect(footerLines({ ...base, address: 'Số 2 Đường C' })).toEqual(['Office: Số 2 Đường C']);
    expect(footerLines({ ...base, headOffice: '  ' })).toEqual([]);
    expect(footerLines(null)).toEqual([]);
  });
});

describe('socialLinks', () => {
  it('chỉ link https đúng tên miền', () => {
    expect(
      socialLinks({
        ...base,
        linkedinUrl: 'https://www.linkedin.com/company/wingx-logistics/',
        facebookUrl: 'https://www.facebook.com/wingxlogistics/',
      }),
    ).toEqual([
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/wingx-logistics/' },
      { label: 'Facebook', href: 'https://www.facebook.com/wingxlogistics/' },
    ]);
    expect(socialLinks({ ...base, linkedinUrl: 'http://linkedin.com/x' })).toEqual([]);
    expect(socialLinks({ ...base, facebookUrl: 'https://facebook.com.evil.test/' })).toEqual([]);
    expect(socialLinks({ ...base, facebookUrl: 'javascript:alert(1)' })).toEqual([]);
    expect(socialLinks(null)).toEqual([]);
  });
});
