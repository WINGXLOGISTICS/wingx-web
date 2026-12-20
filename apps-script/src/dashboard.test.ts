import { describe, expect, it } from 'vitest';
import {
  addWorkHours,
  cleanPrices,
  customerFields,
  dashLead,
  isAllowed,
  rowsToObjects,
  sourceOf,
  sourceStats,
} from './dashboard';
import { HEADERS, leadRow, type Lead, type SanityData } from './lead';

const data: SanityData = {
  priceTable: {
    durationBands: [1, 3, 6, 12],
    tiers: [{ minArea: 100, maxArea: 200, rates: [4000, 3000, 2000, 1000] }],
  },
  warehouses: [{ slug: 'kho-a', code: 'A1', name: 'Kho A', dangerousGoods: false }],
  settings: null,
};

const wh: Lead = {
  ref: 'WX-2026-0001',
  created_at: '2026-12-18T09:00:00+07:00',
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
const tr: Lead = {
  ...wh,
  ref: 'WX-2026-0002',
  service: 'transport',
  tr: ['FTL'],
  ftl_to: 'Dong Nai',
  ftl_truck: '5 tonnes',
  ftl_trips: '8',
};

const sheet = (leads: Lead[], extra: string[][] = []) =>
  rowsToObjects([
    [...HEADERS, 'Giá sales điền', 'Người xử lý', 'Xử lý lúc'],
    ...leads.map((l, i) => [...leadRow(l, data), ...(extra[i] ?? [])]),
  ]);

describe('isAllowed', () => {
  it('chỉ email trong SALES_EMAILS, không phân biệt hoa thường', () => {
    const list = 'a@wingx-logistics.vn, B@gmail.com\nc@gmail.com';
    expect(isAllowed('b@gmail.com', list)).toBe(true);
    expect(isAllowed('c@gmail.com', list)).toBe(true);
    expect(isAllowed('x@gmail.com', list)).toBe(false);
    expect(isAllowed('', list)).toBe(false);
    expect(isAllowed('a@wingx-logistics.vn', null)).toBe(false);
  });
});

describe('addWorkHours', () => {
  it('trong giờ làm việc', () => {
    expect(addWorkHours(new Date('2026-12-18T09:00:00+07:00'), 2).toISOString()).toBe(
      new Date('2026-12-18T11:00:00+07:00').toISOString(),
    );
  });
  it('gần hết giờ thứ 6 thì sang thứ 2', () => {
    expect(addWorkHours(new Date('2026-12-18T16:30:00+07:00'), 2).toISOString()).toBe(
      new Date('2026-12-21T09:30:00+07:00').toISOString(),
    );
  });
  it('nhận buổi tối hoặc cuối tuần thì tính từ 8:00 ngày làm việc kế tiếp', () => {
    expect(addWorkHours(new Date('2026-12-19T20:00:00+07:00'), 2).toISOString()).toBe(
      new Date('2026-12-21T10:00:00+07:00').toISOString(),
    );
  });
});

describe('dashLead', () => {
  it('kho trong bảng giá: giá điền sẵn, có hạn trả lời', () => {
    const [row] = sheet([wh]);
    const d = dashLead(row!, data)!;
    expect(d.quote.kind).toBe('wh');
    expect(d.prices).toEqual([2000]);
    expect(d.hints[0]).toContain('Tự tính');
    expect(d.deadline).toBe(new Date('2026-12-18T11:00:00+07:00').toISOString());
    expect(d.fields).toContainEqual({ k: 'Loại hàng (kho)', v: 'Hàng thường' });
    expect(d.fields).toContainEqual({ k: 'Kho', v: 'A1 Kho A' });
  });

  it('vận tải: chưa có giá, giá đã lưu được dùng lại', () => {
    const rows = sheet([tr, tr], [[], ['[3000000]', 'sales@x.vn', '']]);
    expect(dashLead(rows[0]!, data)!.prices).toEqual([null]);
    expect(dashLead(rows[1]!, data)!.prices).toEqual([3000000]);
  });

  it('đã gửi thì không còn hạn trả lời; dòng hỏng bị bỏ', () => {
    const [row] = sheet([wh]);
    expect(dashLead({ ...row!, 'Trạng thái': 'Đã gửi' }, data)!.deadline).toBe('');
    expect(dashLead({ ...row!, 'Dữ liệu gốc': '{' }, data)).toBeNull();
  });
});

describe('customerFields', () => {
  it('có "Biết WingX qua" sau "Liên hệ qua" (SPEC R10)', () => {
    const f = customerFields({
      service: 'transport',
      tr: ['LTL'],
      channel: 'Zalo',
      found_via: 'LinkedIn',
    });
    expect(f.slice(-2)).toEqual([
      { k: 'Liên hệ qua', v: 'Zalo' },
      { k: 'Biết WingX qua', v: 'LinkedIn' },
    ]);
  });

  it('trọn gói: hải quan, kéo container ngay sau dòng vận tải (SPEC R18 mục 9b)', () => {
    const f = customerFields({
      service: 'all-in-one',
      tr: ['FTL'],
      ftl_truck: '5 tonnes',
      ftl_to: 'Dong Nai',
      aio_customs: 'yes',
      aio_haulage: 'yes',
      aio_port: 'Cái Mép – Thị Vải',
    });
    const i = f.findIndex((x) => x.k === 'Cần thêm');
    expect(f[i]).toEqual({
      k: 'Cần thêm',
      v: 'Thủ tục hải quan; Kéo container từ cảng Cái Mép – Thị Vải về kho',
    });
    expect(f[i - 1]!.k).toBe('FTL');
    expect(customerFields({ service: 'all-in-one' }).map((x) => x.k)).not.toContain('Cần thêm');
  });

  it('tên dịch vụ tiếng Việt, có Kho + vận tải (SPEC R18 mục 11)', () => {
    const name = (service: string) => customerFields({ service })[0];
    expect(name('warehouse-transport')).toEqual({ k: 'Dịch vụ', v: 'Kho + vận tải' });
    expect(name('all-in-one')).toEqual({ k: 'Dịch vụ', v: 'Trọn gói' });
  });

  it('bỏ ô trống', () => {
    expect(customerFields({ service: 'transport', tr: ['LTL'] }).map((f) => f.k)).toEqual([
      'Dịch vụ',
      'Vận tải',
    ]);
  });
});

describe('cleanPrices', () => {
  it('chỉ nhận số nguyên dương hoặc null, đúng số dòng', () => {
    expect(cleanPrices([1000, null], 2)).toEqual([1000, null]);
    expect(cleanPrices([1000], 2)).toBeNull();
    expect(cleanPrices([-5, null], 2)).toBeNull();
    expect(cleanPrices(['1000', null], 2)).toBeNull();
  });
});

describe('nguồn của lead (SPEC R12 Đợt 1)', () => {
  it('customerFields: 3 ô nguồn sau "Biết WingX qua"', () => {
    const f = customerFields({
      service: 'transport',
      tr: ['LTL'],
      found_via: 'LinkedIn',
      utm_source: 'linkedin',
      utm_medium: 'social',
      landing_page: '/warehouse/',
      referrer_host: 'www.linkedin.com',
    });
    expect(f.slice(-4)).toEqual([
      { k: 'Biết WingX qua', v: 'LinkedIn' },
      { k: 'Nguồn (UTM)', v: 'linkedin / social / -' },
      { k: 'Trang vào đầu tiên', v: '/warehouse/' },
      { k: 'Đến từ', v: 'www.linkedin.com' },
    ]);
  });

  it('sourceOf: UTM trước, rồi "Biết WingX qua", rồi tên miền dẫn tới', () => {
    expect(
      sourceOf({ utm_source: 'zalo', found_via: 'LinkedIn', referrer_host: 'google.com' }),
    ).toBe('zalo');
    expect(sourceOf({ found_via: 'LinkedIn', referrer_host: 'google.com' })).toBe('LinkedIn');
    expect(sourceOf({ referrer_host: 'chatgpt.com' })).toBe('chatgpt.com');
    expect(sourceOf({})).toBe('Không rõ');
  });

  it('dashLead có nguồn, kết quả và môi trường', () => {
    const [row] = sheet([{ ...wh, env: 'production', utm_source: 'zalo' }]);
    const l = dashLead({ ...row!, 'Kết quả': 'Đã ký' }, data)!;
    expect(l.source).toBe('zalo');
    expect(l.outcome).toBe('Đã ký');
    expect(l.env).toBe('production');
  });

  it('sourceStats: đếm 30 ngày qua và tất cả, bỏ lead staging, xếp theo tổng', () => {
    const now = new Date('2026-12-19T10:00:00+07:00');
    const rows = sheet([
      {
        ...wh,
        ref: 'A',
        env: 'production',
        created_at: '2026-12-18T09:00:00+07:00',
        utm_source: 'zalo',
      },
      {
        ...wh,
        ref: 'B',
        env: 'production',
        created_at: '2026-10-01T09:00:00+07:00',
        utm_source: 'zalo',
      },
      {
        ...wh,
        ref: 'C',
        env: 'production',
        created_at: '2026-12-10T09:00:00+07:00',
        found_via: 'LinkedIn',
      },
      {
        ...wh,
        ref: 'D',
        env: 'staging',
        created_at: '2026-12-18T09:00:00+07:00',
        utm_source: 'test',
      },
    ]);
    const leads = rows
      .map((r, i) => dashLead(i === 0 ? { ...r, 'Kết quả': 'Đã ký' } : r, data))
      .filter((l) => l !== null);
    expect(sourceStats(leads, now)).toEqual({
      source: [
        { k: 'zalo', last30: 1, total: 2 },
        { k: 'LinkedIn', last30: 1, total: 1 },
      ],
      outcome: [
        { k: 'Chưa điền', last30: 1, total: 2 },
        { k: 'Đã ký', last30: 1, total: 1 },
      ],
    });
  });
});
