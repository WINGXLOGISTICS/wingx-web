import { describe, expect, it } from 'vitest';
import { companyFacts, legalState, splitLinks } from './legal';

// SPEC R21: trang Điều khoản sử dụng, Phản ánh và khiếu nại.

const settings = {
  email: 'info@wingx-logistics.vn',
  hotline: '0389 001 004',
  legalName: 'WINGX INVESTMENT JOINT STOCK COMPANY',
  legalNameVi: 'Công ty Cổ phần Đầu tư WingX',
  taxCode: '0319776319',
  address: '22C Đồng Xoài,\nPhường Tân Bình, Thành phố Hồ Chí Minh, Việt Nam',
  headOffice: 'Số 1 Đường A, Phường B, Thành phố Hồ Chí Minh, Việt Nam',
  transportLicence: '792665629/GPKDVT',
  linkedinUrl: null,
  facebookUrl: null,
  gbpUrl: null,
};

describe('legalState', () => {
  it('chưa có ngày đăng: staging và máy hiện bản xem trước, web thật không có trang', () => {
    expect(legalState(null, 'staging')).toBe('draft');
    expect(legalState(null, 'local')).toBe('draft');
    expect(legalState(null, 'production')).toBe('hidden');
  });

  it('có ngày đăng: hiện ở mọi nơi', () => {
    expect(legalState('2026-12-24', 'production')).toBe('live');
    expect(legalState('2026-12-24', 'staging')).toBe('live');
  });
});

describe('companyFacts', () => {
  it('lấy từ "Thông tin chung" trong Sanity, bỏ tên nước ở cuối địa chỉ', () => {
    expect(companyFacts(settings)).toEqual({
      nameVi: 'Công ty Cổ phần Đầu tư WingX',
      nameEn: 'WINGX INVESTMENT JOINT STOCK COMPANY',
      taxCode: '0319776319',
      headOffice: 'Số 1 Đường A, Phường B, Thành phố Hồ Chí Minh',
      office: '22C Đồng Xoài, Phường Tân Bình, Thành phố Hồ Chí Minh',
      licence: '792665629/GPKDVT',
      phone: '0389 001 004',
      email: 'info@wingx-logistics.vn',
    });
    expect(companyFacts({ ...settings, address: '22C Dong Xoai, Vietnam' }).office).toBe(
      '22C Dong Xoai',
    );
  });

  it('thiếu dữ liệu: vẫn có tên công ty và email, ô khác là null', () => {
    expect(companyFacts(null)).toEqual({
      nameVi: 'Công ty Cổ phần Đầu tư WingX',
      nameEn: 'WINGX INVESTMENT JOINT STOCK COMPANY',
      taxCode: null,
      headOffice: null,
      office: null,
      licence: null,
      phone: null,
      email: 'info@wingx-logistics.vn',
    });
  });
});

describe('splitLinks', () => {
  it('link tới trang khác theo ngôn ngữ, kèm neo', () => {
    expect(splitLinks('Theo [[privacy|Chính sách bảo mật]].', 'vi')).toEqual([
      'Theo ',
      { label: 'Chính sách bảo mật', href: '/chinh-sach-bao-mat/' },
      '.',
    ]);
    expect(splitLinks('See the [[transport#licences|Transport page]]', 'en')).toEqual([
      'See the ',
      { label: 'Transport page', href: '/en/transport/#licences' },
    ]);
  });

  it('điện thoại và email bấm được', () => {
    expect(splitLinks('Gọi [[tel|0389 001 004]] hoặc info@wingx-logistics.vn.', 'vi')).toEqual([
      'Gọi ',
      { label: '0389 001 004', href: 'tel:0389001004' },
      ' hoặc ',
      { label: 'info@wingx-logistics.vn', href: 'mailto:info@wingx-logistics.vn' },
      '.',
    ]);
  });

  it('tên trang sai thì báo lỗi lúc dựng, không để chữ [[...]] lên web', () => {
    expect(() => splitLinks('[[khong-co|x]]', 'vi')).toThrow(/khong-co/);
  });
});
