import { describe, expect, it } from 'vitest';
import { buildEmail, quoteFromLead } from './quote';
import type { Lead } from './lead';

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
    expect(q.lines[0]).toMatchObject({ en: 'Storage, S1 Song Than 1', qty: 300, price: 120000 });
    expect(q.handlingIncluded).toBe(false);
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
