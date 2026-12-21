import { describe, expect, it } from 'vitest';
import {
  HEADERS,
  OUTCOMES,
  STATUS,
  alignRow,
  leadRow,
  rowEstimate,
  safeCell,
  utmLabel,
  type Lead,
  type SanityData,
  aioNeeds,
} from './lead';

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

describe('aioNeeds', () => {
  const lead: Lead = {
    service: 'all-in-one',
    aio_customs: 'yes',
    aio_haulage: 'yes',
    aio_port: 'Hiệp Phước',
  };

  it('tiếng Việt và tiếng Anh', () => {
    expect(aioNeeds(lead, 'vi')).toEqual([
      'Thủ tục hải quan',
      'Kéo container từ cảng Hiệp Phước về kho',
    ]);
    expect(aioNeeds(lead, 'en')).toEqual([
      'Customs clearance',
      'Container haulage from Hiệp Phước port to warehouse',
    ]);
  });

  it('cảng Khác hoặc chưa chọn: không ghi tên cảng', () => {
    for (const aio_port of ['Other', '', undefined]) {
      expect(aioNeeds({ ...lead, aio_customs: '', aio_port }, 'vi')).toEqual([
        'Kéo container từ cảng về kho',
      ]);
      expect(aioNeeds({ ...lead, aio_customs: '', aio_port }, 'en')).toEqual([
        'Container haulage from port to warehouse',
      ]);
    }
  });

  it('lead cũ hoặc dịch vụ khác: rỗng', () => {
    expect(aioNeeds({ service: 'all-in-one' }, 'vi')).toEqual([]);
    expect(aioNeeds({ ...lead, service: 'warehouse-transport' }, 'vi')).toEqual([]);
  });
});

describe('leadRow', () => {
  it('cột "Ngôn ngữ" theo trang khách gửi (SPEC R14 mục 6); lead cũ không có lang là tiếng Anh', () => {
    expect(col(leadRow({ ...base, lang: 'vi' }, data), 'Ngôn ngữ')).toBe('Tiếng Việt');
    expect(col(leadRow({ ...base, lang: 'en' }, data), 'Ngôn ngữ')).toBe('Tiếng Anh');
    expect(col(leadRow(base, data), 'Ngôn ngữ')).toBe('Tiếng Anh');
    expect(HEADERS.at(-1)).toBe('Ngôn ngữ');
  });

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

  it('rowEstimate: ước tính trả về cho thư báo lead mới, rỗng khi không tính được', () => {
    expect(rowEstimate(leadRow(base, data))).toBe('400,000');
    expect(rowEstimate(leadRow(base, { ...data, priceTable: null }))).toBe('');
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
    const whTr = leadRow({ ...transport, service: 'warehouse-transport' }, data);
    expect(col(whTr, 'Trạng thái')).toBe(STATUS.transport);
    expect(col(whTr, 'Ước tính (VND/tháng, chưa VAT)')).toBe('400,000');
    expect(col(whTr, 'Vận tải')).toContain('FCL Ho Chi Minh City → Hanoi, 40ft');
  });

  // SPEC R18 mục 9b (Nhi thêm 20/12/2026): trọn gói hỏi thêm hải quan, kéo container từ cảng.
  it('trọn gói: hải quan và kéo container nằm trong cột Vận tải', () => {
    const aio: Lead = {
      ...base,
      service: 'all-in-one',
      tr: ['FTL'],
      ftl_to: 'Dong Nai',
      ftl_truck: '5 tonnes',
      cargo: ['Other'],
      aio_customs: 'yes',
      aio_haulage: 'yes',
      aio_port: 'Cát Lái',
    };
    expect(col(leadRow(aio, data), 'Vận tải')).toContain(
      'Cần thêm: Thủ tục hải quan; Kéo container từ cảng Cát Lái về kho',
    );
    const old = { ...aio, aio_customs: undefined, aio_haulage: undefined, aio_port: undefined };
    expect(col(leadRow(old, data), 'Vận tải')).not.toContain('Cần thêm');
  });

  it('chặn công thức trong ô', () => {
    expect(safeCell('=HYPERLINK("x")')).toBe(`'=HYPERLINK("x")`);
    expect(safeCell('+84903456218')).toBe("'+84903456218");
    expect(safeCell('B Trading')).toBe('B Trading');
    const row = leadRow({ ...base, company: '=IMPORTXML("http://x")' }, data);
    expect(col(row, 'Công ty')).toBe(`'=IMPORTXML("http://x")`);
  });
});

describe('ô Biết WingX qua (SPEC R10, mục 5)', () => {
  it('nằm sau Liên hệ qua và lấy từ found_via', () => {
    expect(HEADERS.indexOf('Biết WingX qua')).toBe(HEADERS.indexOf('Liên hệ qua') + 1);
    const row = leadRow({ ...base, found_via: 'Google search' }, data);
    expect(col(row, 'Biết WingX qua')).toBe('Google search');
    expect(col(leadRow(base, data), 'Biết WingX qua')).toBe('');
  });
});

describe('alignRow', () => {
  const row = HEADERS.map((h) => `v:${h}`);

  it('sheet mới: tiêu đề là HEADERS, dòng giữ nguyên', () => {
    expect(alignRow([], row)).toEqual({ head: [...HEADERS], values: row });
  });

  it('sheet cũ thiếu cột mới: thêm cột vào cuối, sau cột của dashboard', () => {
    const old = HEADERS.filter((h) => h !== 'Biết WingX qua');
    const head = [...old, 'Giá sales điền', 'Người xử lý', 'Xử lý lúc'];
    const r = alignRow(head, row);
    expect(r.head).toEqual([...head, 'Biết WingX qua']);
    expect(r.values[head.indexOf('Email')]).toBe('v:Email');
    expect(r.values[head.indexOf('Giá sales điền')]).toBe('');
    expect(r.values.at(-1)).toBe('v:Biết WingX qua');
    expect(r.values).toHaveLength(r.head.length);
  });

  it('ghi theo tên cột, không theo vị trí', () => {
    const head = ['Email', 'Mã', ...HEADERS.filter((h) => h !== 'Email' && h !== 'Mã')];
    const r = alignRow(head, row);
    expect(r.values[0]).toBe('v:Email');
    expect(r.values[1]).toBe('v:Mã');
  });
});

describe('ô nguồn và Kết quả (SPEC R12 Đợt 1)', () => {
  const src = {
    utm_source: 'linkedin',
    utm_medium: 'social',
    utm_campaign: 'tet-2027',
    landing_page: '/warehouse/',
    referrer_host: 'chatgpt.com',
  };

  it('4 cột mới nằm cuối HEADERS, trước cột "Ngôn ngữ" của R14', () => {
    expect(HEADERS.slice(-5, -1)).toEqual([
      'Nguồn (UTM)',
      'Trang vào đầu tiên',
      'Đến từ',
      'Kết quả',
    ]);
  });

  it('lấy từ lead; Kết quả để trống cho Nhi hoặc sale chọn', () => {
    const row = leadRow({ ...base, ...src }, data);
    expect(col(row, 'Nguồn (UTM)')).toBe('linkedin / social / tet-2027');
    expect(col(row, 'Trang vào đầu tiên')).toBe('/warehouse/');
    expect(col(row, 'Đến từ')).toBe('chatgpt.com');
    expect(col(row, 'Kết quả')).toBe('');
  });

  it('lead cũ không có ô nguồn: các cột trống', () => {
    const row = leadRow(base, data);
    expect(col(row, 'Nguồn (UTM)')).toBe('');
    expect(col(row, 'Trang vào đầu tiên')).toBe('');
    expect(col(row, 'Đến từ')).toBe('');
  });

  it('utmLabel: phần thiếu ghi "-", không có UTM thì trống', () => {
    expect(utmLabel({ utm_source: 'zalo' })).toBe('zalo / - / -');
    expect(utmLabel({ utm_campaign: 'tet' })).toBe('- / - / tet');
    expect(utmLabel({})).toBe('');
  });

  it('danh sách Kết quả', () => {
    expect(OUTCOMES).toEqual(['Đang trao đổi', 'Đã ký', 'Không chốt']);
  });

  it('sheet đã có cột dashboard: cột mới thêm sau cùng, không đè', () => {
    const row = HEADERS.map((h) => `v:${h}`);
    const head = [...HEADERS.slice(0, -5), 'Giá sales điền', 'Người xử lý', 'Xử lý lúc'];
    const r = alignRow(head, row);
    expect(r.head).toEqual([
      ...head,
      'Nguồn (UTM)',
      'Trang vào đầu tiên',
      'Đến từ',
      'Kết quả',
      'Ngôn ngữ',
    ]);
    expect(r.values.slice(-8)).toEqual([
      '',
      '',
      '',
      'v:Nguồn (UTM)',
      'v:Trang vào đầu tiên',
      'v:Đến từ',
      'v:Kết quả',
      'v:Ngôn ngữ',
    ]);
  });
});
