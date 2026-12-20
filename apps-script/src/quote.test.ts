import { describe, expect, it } from 'vitest';
import { buildEmail, quoteFromLead } from './quote';
import type { Lead } from './lead';
import { firstUseIssues } from '../../web/src/lib/i18n/glossary';

const settings = { hotline: '0900 000 000', legalName: 'Công ty Mẫu', address: 'Địa chỉ\nmẫu' };

const transport: Lead = {
  ref: 'WX-2026-0010',
  service: 'transport',
  name: 'Le Van C',
  tr: ['FCL', 'FTL'],
  fcl_from: 'Ho Chi Minh City',
  fcl_to: 'Hai Phong',
  fcl_size: 'Both',
  fcl_qty: '',
  ftl_to: 'Dong Nai',
  ftl_truck: '5 tonnes',
  ftl_trips: '8',
  tr_date: '2027-01-05',
  cargo: ['Consumer goods (FMCG)'],
};

describe('quoteFromLead', () => {
  it('vận tải: mỗi dịch vụ 1 dòng, FCL "Both" thành 2 dòng, chưa có giá', () => {
    const q = quoteFromLead(transport, null);
    expect(q.kind).toBe('tr');
    expect(q.lines.map((l) => [l.vi, l.qtyLabel, l.monthly, l.price])).toEqual([
      ['FCL 20ft', '1 container', false, null],
      ['FCL 40ft', '1 container', false, null],
      ['Xe 5 tonnes đi Dong Nai', '8 trips a month', true, null],
    ]);
    expect(q.request).toContainEqual({ k: 'First pickup', v: '2027-01-05' });
  });

  it('all in one: dòng kho có giá điền sẵn và dòng vận tải', () => {
    const q = quoteFromLead(
      {
        ...transport,
        service: 'all-in-one',
        tr: ['FTL'],
        wh_unit: 'm2',
        wh_qty: '300',
        wh_months: '12',
        wh_services: 'Storage only',
      },
      { name: 'S1 Song Than 1', rate: 120000 },
    );
    expect(q.kind).toBe('both');
    expect(q.lines[0]).toMatchObject({ label: 'Storage, S1 Song Than 1', qty: 300, price: 120000 });
    expect(q.handlingIncluded).toBe(false);
  });

  // SPEC R18 mục 11: Kho + vận tải tính như All in one nhưng ghi đúng tên dịch vụ.
  it('kho + vận tải: dòng kho và dòng vận tải, tên dịch vụ riêng', () => {
    const lead = {
      ...transport,
      tr: ['FTL'],
      wh_unit: 'm2',
      wh_qty: '300',
      wh_months: '12',
      wh_services: 'Storage only',
    };
    const whTr = quoteFromLead({ ...lead, service: 'warehouse-transport' }, null);
    expect(whTr.kind).toBe('both');
    expect(whTr.request).toContainEqual({ k: 'Service', v: 'Warehouse + transport' });
    const vi = quoteFromLead({ ...lead, service: 'warehouse-transport', lang: 'vi' }, null);
    expect(vi.request).toContainEqual({ k: 'Dịch vụ', v: 'Kho + vận tải' });
    const all = quoteFromLead({ ...lead, service: 'all-in-one' }, null);
    expect(all.request).toContainEqual({ k: 'Service', v: 'All in one' });
    const allVi = quoteFromLead({ ...lead, service: 'all-in-one', lang: 'vi' }, null);
    expect(allVi.request).toContainEqual({ k: 'Dịch vụ', v: 'Trọn gói' });
  });
});

// SPEC R18 mục 9b (Nhi thêm 20/12/2026).
describe('quoteFromLead: trọn gói có hải quan, kéo container', () => {
  const aio: Lead = {
    ...transport,
    service: 'all-in-one',
    wh_unit: 'm2',
    wh_qty: '300',
    wh_months: '12',
    wh_services: 'Storage only',
    aio_customs: 'yes',
    aio_haulage: 'yes',
    aio_port: 'Cát Lái',
  };

  it('email báo giá liệt kê trong phần yêu cầu, theo ngôn ngữ', () => {
    expect(quoteFromLead(aio, null).request).toContainEqual({
      k: 'Also needed',
      v: 'Customs clearance; Container haulage from Cát Lái port to warehouse',
    });
    expect(quoteFromLead({ ...aio, lang: 'vi' }, null).request).toContainEqual({
      k: 'Cần thêm',
      v: 'Thủ tục hải quan; Kéo container từ cảng Cát Lái về kho',
    });
    const q = quoteFromLead(aio, null);
    const mail = buildEmail(
      q,
      q.lines.map(() => 1000),
      settings,
    );
    expect(mail?.text).toContain('Also needed: Customs clearance; Container haulage');
    expect(mail?.html).toContain('Container haulage from Cát Lái port to warehouse');
  });

  it('lead cũ không có các ô này: không thêm dòng', () => {
    const old = { ...aio, aio_customs: undefined, aio_haulage: undefined, aio_port: undefined };
    expect(quoteFromLead(old, null).request.map((r) => r.k)).not.toContain('Also needed');
  });
});

describe('buildEmail', () => {
  it('còn dòng chưa có giá thì không dựng email', () => {
    const q = quoteFromLead(transport, null);
    expect(buildEmail(q, [15000000, 16000000, null], settings)).toBeNull();
  });

  it('vận tải: tổng theo tháng và phí một lần, không có câu Handling', () => {
    const q = quoteFromLead(transport, null);
    const e = buildEmail(q, [15000000, 18000000, 3000000], settings)!;
    expect(e.subject).toBe('Your WingX Logistics transport quote, WX-2026-0010');
    expect(e.text).toContain(
      'Full truckload (FTL) 5 tonnes, to Dong Nai: 3,000,000 VND/trip × 8 trips a month = 24,000,000 VND',
    );
    expect(e.text).toContain('Monthly total: 24,000,000 VND');
    expect(e.text).toContain('One-off charges: 33,000,000 VND');
    expect(e.text).toContain('01 Reply to this email to confirm the pickup date.');
    expect(e.text).not.toContain('Handling');
    expect(e.text).toContain('Công ty Mẫu · Địa chỉ, mẫu');
  });

  it('HTML có đủ nội dung và chặn mã HTML do khách nhập', () => {
    const q = quoteFromLead(
      {
        ...transport,
        name: '<b>Hack</b>',
        tr: ['LTL'],
        ltl_route: 'Ho Chi Minh City to Can Tho',
        ltl_load: '2 tấn',
      },
      null,
    );
    const e = buildEmail(q, [4500000], null)!;
    expect(e.html).toContain('Hi &lt;b&gt;Hack&lt;/b&gt;,');
    expect(e.html).not.toContain('<b>Hack');
    expect(e.html).toContain('4,500,000 VND');
    expect(e.text).toContain('Total: 4,500,000 VND');
  });
});

// SPEC R14 mục 6: khách gửi form từ trang tiếng Việt thì nhận email báo giá tiếng Việt.
describe('buildEmail tiếng Việt', () => {
  const vi = { ...transport, lang: 'vi' };

  it('tiêu đề, lời chào, dòng giá, tổng và bước tiếp theo bằng tiếng Việt; số dạng 1.000', () => {
    const q = quoteFromLead(vi, null);
    const e = buildEmail(q, [15000000, 18000000, 3000000], settings)!;
    expect(e.subject).toBe('Báo giá vận tải từ WingX Logistics, WX-2026-0010');
    expect(e.text).toContain('Chào anh/chị Le Van C,');
    expect(e.text).toContain(
      'Thuê nguyên xe (FTL) 5 tấn, đi Đồng Nai: 3.000.000 VND/chuyến × 8 chuyến mỗi tháng = 24.000.000 VND',
    );
    expect(e.text).toContain('Tổng mỗi tháng: 24.000.000 VND');
    expect(e.text).toContain('Phí một lần: 33.000.000 VND');
    expect(e.text).toContain('Ngày lấy hàng đầu tiên: 05/01/2027');
    expect(e.text).toContain('Hàng vận chuyển: Hàng tiêu dùng nhanh');
    expect(e.text).toContain('01 Trả lời email này để xác nhận ngày lấy hàng.');
    expect(e.html).toContain('<html lang="vi">');
    expect(e.text).not.toMatch(/\b(Your|Monthly|Total|Hi)\b/);
  });

  it('viết tắt chuyên ngành lần đầu được viết đủ (quy tắc chữ R14)', () => {
    const q = quoteFromLead(
      {
        ...vi,
        tr: ['FCL', 'LCL', 'FTL', 'LTL'],
        ltl_route: 'Other, tell us below',
        lcl_from: 'Ho Chi Minh City',
        lcl_to: 'Hanoi',
        lcl_vol: '3',
      },
      null,
    );
    const e = buildEmail(
      q,
      q.lines.map(() => 1000000),
      settings,
    )!;
    expect(firstUseIssues(e.text)).toEqual([]);
  });

  it('kho: dịch vụ, thời gian thuê, câu phí bốc xếp và VAT', () => {
    const q = quoteFromLead(
      {
        ref: 'WX-2026-0011',
        service: 'warehouse',
        name: 'Tran B',
        lang: 'vi',
        wh_unit: 'pallet',
        wh_qty: '1200',
        wh_months: '6',
        wh_cargo: 'Dry food',
        wh_services: 'Storage only',
      },
      { name: '', rate: 150000 },
    );
    const e = buildEmail(q, [150000], settings)!;
    expect(e.subject).toBe('Báo giá kho từ WingX Logistics, WX-2026-0011');
    expect(e.text).toContain('Số pallet: 1.200 pallet');
    expect(e.text).toContain('Thời gian thuê: 6 tháng');
    expect(e.text).toContain('Dịch vụ kho: Chỉ lưu kho');
    expect(e.text).toContain('Kho: WingX tư vấn');
    expect(e.text).toContain('Lưu kho: 150.000 VND/pallet/tháng × 1.200 pallet = 180.000.000 VND');
    expect(e.text).toContain('Phí bốc xếp báo riêng.');
    expect(firstUseIssues(e.text)).toEqual([]);
  });

  it('lead không có lang hoặc lang en: email tiếng Anh như cũ', () => {
    expect(quoteFromLead({ ...transport, lang: 'en' }, null).lang).toBe('en');
    expect(quoteFromLead(transport, null).lang).toBe('en');
  });
});
