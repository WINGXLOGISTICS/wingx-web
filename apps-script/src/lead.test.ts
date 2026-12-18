import { describe, expect, it } from 'vitest';
import { HEADERS, STATUS, leadRow, safeCell, type Lead, type SanityData } from './lead';

const data: SanityData = {
  priceTable: {
    durationBands: [1, 3, 6, 12],
    tiers: [
      { minArea: 100, maxArea: 200, rates: [4, 3, 2, 1].map((n) => n * 1000) },
      { minArea: 250, maxArea: null, rates: [3, 2, 1.5, 1].map((n) => n * 1000) },
    ],
  },
  warehouses: [
    { slug: 'kho-a', code: 'A1', name: 'Kho A', dangerousGoods: false },
    { slug: 'kho-dg', code: 'D1', name: 'Kho D', dangerousGoods: true },
  ],
  settings: { hotline: '0900 000 000', legalName: 'Công ty Mẫu', address: 'Địa chỉ mẫu' },
};

const base: Lead = {
  ref: 'WX-2026-0001',
  created_at: '2026-12-18T09:00:00+07:00',
  env: 'staging',
  service: 'warehouse',
  wh_unit: 'm2',
  wh_qty: '200',
  wh_months: '6',
  wh_cargo: 'General cargo',
  wh_services: 'Storage only',
  wh_warehouse: 'kho-a',
  name: 'Tran Thi B',
  company: 'B Trading',
  phone: '0903456218',
  email: 'b@btrading.vn',
};

const col = (row: string[], h: (typeof HEADERS)[number]) => row[HEADERS.indexOf(h)];

describe('leadRow', () => {
  it('kho trong bảng giá: có ước tính và email nháp', () => {
    const row = leadRow(base, data);
    expect(row).toHaveLength(HEADERS.length);
    expect(col(row, 'Trạng thái')).toBe(STATUS.draft);
    expect(col(row, 'Ước tính (VND/tháng, chưa VAT)')).toBe('400,000');
    expect(col(row, 'Tiêu đề email nháp')).toBe(
      'Your WingX Logistics warehouse quote, WX-2026-0001',
    );
    const body = col(row, 'Email nháp');
    expect(body).toMatch(/^Hi Tran Thi B,\n/);
    expect(body).toContain('Warehouse: A1 Kho A');
    expect(body).toContain('Storage, A1 Kho A: 2,000 VND/m²/month × 200 m² = 400,000 VND');
    expect(body).toContain('Monthly total: 400,000 VND');
    expect(body).toContain(
      'Prices exclude VAT, charged at the current rate. Quote valid for 14 days. Handling is quoted separately.',
    );
    expect(body).toContain('01 Reply to this email to book a visit or hold the space.');
    expect(body).toContain('info@wingx-logistics.vn · 0900 000 000');
    expect(body).toContain('Công ty Mẫu · Địa chỉ mẫu');
    expect(body).not.toMatch(/\[[^\]]+\]/);
  });

  it('email nháp: có bốc xếp thì không ghi "Handling is quoted separately"', () => {
    const body = col(leadRow({ ...base, wh_services: 'Storage + handling' }, data), 'Email nháp');
    expect(body).toContain('Quote valid for 14 days.');
    expect(body).not.toContain('Handling is quoted separately');
  });

  it('email nháp: thiếu hotline, địa chỉ trên Sanity thì bỏ, không để chữ giữ chỗ', () => {
    const body = col(
      leadRow({ ...base, wh_warehouse: '' }, { ...data, settings: null }),
      'Email nháp',
    );
    expect(body).toContain('Warehouse: We advise');
    expect(body).toContain('Storage: 2,000 VND/m²/month');
    expect(body).toMatch(/info@wingx-logistics\.vn$/m);
    expect(body).not.toMatch(/\[[^\]]+\]|undefined|null/);
  });

  it.each([
    [{ wh_unit: 'pallet' }, 'Thuê theo pallet'],
    [{ wh_qty: '220' }, 'Diện tích nằm giữa hai bậc giá'],
    [{ wh_qty: '50' }, 'Diện tích dưới bậc nhỏ nhất'],
    [{ wh_cargo: 'Chemicals or dangerous goods (MSDS needed)' }, 'Hàng nguy hiểm, cần MSDS'],
    [{ wh_warehouse: 'kho-dg' }, 'Kho hàng nguy hiểm, báo giá riêng'],
  ])('ngoài bảng giá → Cần xem lại (%o)', (patch, reason) => {
    const row = leadRow({ ...base, ...patch }, data);
    expect(col(row, 'Trạng thái')).toBe(STATUS.review);
    expect(col(row, 'Lý do')).toBe(reason);
    expect(col(row, 'Email nháp')).toBe('');
  });

  it('chưa có bảng giá → Cần xem lại', () => {
    const row = leadRow(base, { ...data, priceTable: null });
    expect(col(row, 'Lý do')).toBe('Chưa có bảng giá trên Sanity');
  });

  it('vận tải và all in one → Chờ báo giá, không có nháp', () => {
    const transport: Lead = {
      ...base,
      service: 'transport',
      tr: ['FCL', 'LTL'],
      fcl_from: 'Ho Chi Minh City',
      fcl_to: 'Hanoi',
      fcl_size: '40ft',
      ltl_route: 'Ho Chi Minh City to Can Tho',
      ltl_load: '800 kg',
      cargo: ['Electronics or parts'],
    };
    const row = leadRow(transport, data);
    expect(col(row, 'Trạng thái')).toBe(STATUS.transport);
    expect(col(row, 'Vận tải')).toContain('FCL Ho Chi Minh City → Hanoi, 40ft');
    expect(col(row, 'Vận tải')).toContain('LTL Ho Chi Minh City to Can Tho, 800 kg');
    const both = leadRow({ ...transport, service: 'all-in-one' }, data);
    expect(col(both, 'Trạng thái')).toBe(STATUS.transport);
    expect(col(both, 'Ước tính (VND/tháng, chưa VAT)')).toBe('400,000');
    expect(col(both, 'Email nháp')).toBe('');
  });

  it('chặn công thức trong ô', () => {
    expect(safeCell('=HYPERLINK("x")')).toBe(`'=HYPERLINK("x")`);
    expect(safeCell('+84903456218')).toBe("'+84903456218");
    expect(safeCell('B Trading')).toBe('B Trading');
    const row = leadRow({ ...base, company: '=IMPORTXML("http://x")' }, data);
    expect(col(row, 'Công ty')).toBe(`'=IMPORTXML("http://x")`);
  });
});
