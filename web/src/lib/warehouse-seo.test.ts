import { describe, expect, it } from 'vitest';
import { brandedTitle } from './seo';
import { warehouseDescription, warehouseRentName, warehouseTitle } from './warehouse-seo';

// SPEC R20 mục 1: tiêu đề và mô tả trang từng kho, dựng từ dữ liệu Sanity.
const hubs = [
  { target: 'cat-lai' as const, km: 20 },
  { target: 'tan-son-nhat' as const, km: 15 },
];
const songThan1 = {
  name: 'Sóng Thần 1',
  locality: 'Dĩ An',
  region: 'TP.HCM (Bình Dương cũ)',
  area: 'KCN (khu công nghiệp) Sóng Thần 1, Dĩ An (Bình Dương cũ)',
  chemical: false,
  priceFrom: 150000,
  flexible: true,
  leaseMonths: 1,
  hubs,
};
const binhChanh = {
  ...songThan1,
  name: 'Bình Chánh',
  locality: 'Bình Chánh',
  region: 'TP.HCM',
  area: 'KCN (khu công nghiệp) Lê Minh Xuân 3, Bình Chánh, TP.HCM',
  chemical: true,
  leaseMonths: 3,
};

describe('warehouseTitle', () => {
  it('bản Việt: dịch vụ, tên kho, khu vực, tỉnh thành', () => {
    expect(warehouseTitle(songThan1, 'vi')).toBe('Cho thuê kho Sóng Thần 1, Dĩ An, Bình Dương cũ');
    expect(
      warehouseTitle(
        { ...songThan1, name: 'Long Đức', locality: 'Long Thành', region: 'Đồng Nai' },
        'vi',
      ),
    ).toBe('Cho thuê kho Long Đức, Long Thành, Đồng Nai');
  });

  it('kho hóa chất nói rõ; khu vực trùng tên kho thì không nêu lại', () => {
    expect(warehouseTitle(binhChanh, 'vi')).toBe('Cho thuê kho hóa chất Bình Chánh, TP.HCM');
    expect(
      warehouseTitle(
        { name: 'Binh Chanh', locality: 'Binh Chanh', region: 'Ho Chi Minh City', chemical: true },
        'en',
      ),
    ).toBe('Binh Chanh chemical warehouse for rent, HCMC');
  });

  it('dài quá thì bỏ khu vực, vẫn giữ tỉnh thành và đuôi WingX Logistics', () => {
    const t = warehouseTitle({ ...songThan1, name: 'Sóng Thần 3', locality: 'Tân Uyên' }, 'vi');
    expect(t).toBe('Cho thuê kho Sóng Thần 3, Bình Dương cũ');
    expect(brandedTitle(t)).toBe('Cho thuê kho Sóng Thần 3, Bình Dương cũ | WingX Logistics');
  });

  it('bản Anh: đủ tên thành phố khi còn chỗ, không thì HCMC', () => {
    const en = { chemical: false, region: 'Ho Chi Minh City' };
    expect(warehouseTitle({ ...en, name: 'An Suong', locality: null }, 'en')).toBe(
      'An Suong warehouse for rent, Ho Chi Minh City',
    );
    expect(warehouseTitle({ ...en, name: 'Hiep Phuoc', locality: 'Nha Be' }, 'en')).toBe(
      'Hiep Phuoc warehouse for rent, Nha Be, HCMC',
    );
  });

  it('tên cũ đã có chữ kho thì không lặp', () => {
    expect(warehouseRentName('Kho hàng nguy hiểm', false, 'vi')).toBe(
      'Cho thuê kho hàng nguy hiểm',
    );
    expect(warehouseRentName('Song Than 3 Warehouse', false, 'en')).toBe(
      'Song Than 3 warehouse for rent',
    );
  });
});

describe('warehouseDescription', () => {
  it('khu vực, giá từ, diện tích, thời gian thuê; tối đa 160 ký tự', () => {
    expect(warehouseDescription(songThan1, 'vi')).toBe(
      'Cho thuê kho tại khu công nghiệp Sóng Thần 1, Dĩ An (Bình Dương cũ). Giá từ 150.000 đồng/m²/tháng, diện tích chia theo nhu cầu, thuê từ 1 tháng.',
    );
    expect(warehouseDescription(binhChanh, 'vi')).toMatch(
      /^Cho thuê kho hóa chất tại .* 3 tháng\.$/,
    );
  });

  it('dòng khu vực không có tên kho thì nêu tên kho', () => {
    expect(
      warehouseDescription(
        {
          ...songThan1,
          name: 'Song Than 3',
          area: 'VSIP 2 Industrial Park, Tan Uyen (former Binh Duong)',
        },
        'en',
      ),
    ).toMatch(/^Song Than 3 warehouse for rent in VSIP 2 Industrial Park/);
  });

  it('còn chỗ thì thêm điểm gần nhất; thiếu số nào bỏ phần đó', () => {
    expect(warehouseDescription({ ...songThan1, priceFrom: null, leaseMonths: null }, 'vi')).toBe(
      'Cho thuê kho tại khu công nghiệp Sóng Thần 1, Dĩ An (Bình Dương cũ). Diện tích chia theo nhu cầu, cách sân bay Tân Sơn Nhất khoảng 15 km.',
    );
    expect(
      warehouseDescription(
        {
          ...songThan1,
          area: null,
          priceFrom: null,
          flexible: false,
          leaseMonths: null,
          hubs: [],
        },
        'vi',
      ),
    ).toBe('Cho thuê kho Sóng Thần 1 tại TP.HCM (Bình Dương cũ).');
  });
});
