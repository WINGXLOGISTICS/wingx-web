import { describe, expect, it } from 'vitest';
import { contactChannels, footerDetails, footerParent, footerLines, socialLinks } from './footer';

const base = {
  email: 'info@wingx-logistics.vn',
  hotline: null,
  legalName: null,
  legalNameVi: null,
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

  it('bản Việt dùng tên pháp nhân tiếng Việt (SPEC R21 mục 5)', () => {
    const s = { ...base, legalName: 'SAMPLE JSC', legalNameVi: 'Công ty Mẫu', taxCode: '01' };
    expect(footerLines(s, 'vi')).toEqual(['Công ty Mẫu, mã số thuế 01']);
    expect(footerLines(s, 'en')).toEqual(['SAMPLE JSC, Tax code 01']);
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

// SPEC R18 mục 5: chân trang gọn, dòng thuộc về Công ty Cổ phần Đầu tư WingX.
const real = {
  ...base,
  hotline: '0389 001 004',
  legalName: 'WINGX INVESTMENT JOINT STOCK COMPANY',
  taxCode: '0319776319',
  address: '22C Đồng Xoài,\nPhường Tân Bình',
  headOffice: 'Số 1 Đường A',
  transportLicence: '792665629/GPKDVT',
};

describe('footerParent', () => {
  it('bản Anh: legalName viết hoa chữ đầu, giữ WingX', () => {
    expect(footerParent(real, 'en')).toBe(
      'WingX Logistics is part of WingX Investment Joint Stock Company',
    );
    expect(footerParent({ ...real, legalName: 'WingX Investment JSC' }, 'en')).toBe(
      'WingX Logistics is part of WingX Investment JSC',
    );
  });

  it('bản Việt: dùng legalNameVi, chưa có thì dùng tên mặc định', () => {
    expect(footerParent(real, 'vi')).toBe(
      'WingX Logistics là thương hiệu thuộc Công ty Cổ phần Đầu tư WingX',
    );
    expect(footerParent({ ...real, legalNameVi: '  Công ty Mẫu ' }, 'vi')).toBe(
      'WingX Logistics là thương hiệu thuộc Công ty Mẫu',
    );
    const old = { ...real } as Partial<typeof real>;
    delete old.legalNameVi;
    expect(footerParent(old as typeof real, 'vi')).toBe(
      'WingX Logistics là thương hiệu thuộc Công ty Cổ phần Đầu tư WingX',
    );
  });

  it('chưa có dữ liệu Sanity: vẫn có dòng thuộc về', () => {
    expect(footerParent(null, 'en')).toBe(
      'WingX Logistics is part of WingX Investment Joint Stock Company',
    );
  });
});

describe('footerDetails', () => {
  it('văn phòng, mã số thuế, điện thoại, email; không có trụ sở chính và giấy phép', () => {
    expect(footerDetails(real, 'en')).toEqual([
      { key: 'office', text: 'Office: 22C Đồng Xoài, Phường Tân Bình' },
      { key: 'tax', text: 'Tax code: 0319776319' },
      { key: 'phone', text: 'Hotline: 0389 001 004', href: 'tel:0389001004' },
      { key: 'email', text: 'info@wingx-logistics.vn', href: 'mailto:info@wingx-logistics.vn' },
    ]);
    expect(footerDetails(real, 'vi').map((d) => d.text)).toEqual([
      'Văn phòng: 22C Đồng Xoài, Phường Tân Bình',
      'Mã số thuế: 0319776319',
      'Hotline: 0389 001 004',
      'info@wingx-logistics.vn',
    ]);
    const all = JSON.stringify(footerDetails(real, 'vi'));
    expect(all).not.toMatch(/GPKDVT|Số 1 Đường A|Trụ sở/);
  });

  it('có hồ sơ Google Maps thì địa chỉ văn phòng là link (SPEC R24 mục 2)', () => {
    const office = (gbpUrl: string) =>
      footerDetails({ ...real, gbpUrl }, 'vi').find((d) => d.key === 'office');
    expect(office('https://www.google.com/maps?cid=1')).toEqual({
      key: 'office',
      text: 'Văn phòng: 22C Đồng Xoài, Phường Tân Bình',
      href: 'https://www.google.com/maps?cid=1',
    });
    expect(office('https://share.google/abc')).not.toHaveProperty('href');
  });

  it('ô trống thì bỏ; email luôn có', () => {
    expect(footerDetails({ ...base, email: '' }, 'en')).toEqual([
      { key: 'email', text: 'info@wingx-logistics.vn', href: 'mailto:info@wingx-logistics.vn' },
    ]);
    expect(footerDetails(null, 'en')).toHaveLength(1);
  });
});

describe('contactChannels', () => {
  it('Zalo OA, email, LinkedIn, Facebook', () => {
    expect(
      contactChannels({
        ...real,
        linkedinUrl: 'https://www.linkedin.com/company/wingx-logistics/',
        facebookUrl: 'https://www.facebook.com/wingxlogistics/',
      }),
    ).toEqual([
      { channel: 'zalo', label: 'Zalo', href: 'https://zalo.me/2893928297919693138' },
      { channel: 'email', label: 'Email', href: 'mailto:info@wingx-logistics.vn' },
      {
        channel: 'linkedin',
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/company/wingx-logistics/',
      },
      { channel: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/wingxlogistics/' },
    ]);
  });

  it('Zalo OA không phụ thuộc hotline; thiếu link mạng xã hội thì bỏ kênh đó', () => {
    expect(contactChannels({ ...base, hotline: '  ' }).map((c) => c.channel)).toEqual([
      'zalo',
      'email',
    ]);
    expect(contactChannels(null).map((c) => c.channel)).toEqual(['zalo', 'email']);
  });
});
