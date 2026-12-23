import { describe, expect, it } from 'vitest';
import { faqText } from '../content/faq';
import { transportFaqData, warehouseFaqData } from './faq-data';
import { GLOSSARY } from './i18n/glossary';

// SPEC R20 mục 2: hỏi đáp chỉ dùng số liệu đang có trong Sanity, thiếu thì bỏ câu đó.
const wh = (name: string, km: [number, number], over = {}) => ({
  name,
  serviceTags: [],
  dangerousGoods: false,
  minLeaseMonths: null,
  hubDistances: [
    { target: 'cat-lai' as const, km: km[0] },
    { target: 'tan-son-nhat' as const, km: km[1] },
  ],
  ...over,
});
const list = [
  wh('An Sương', [35, 5]),
  wh('Bình Chánh', [40, 20], { serviceTags: ['dg-chemical'], minLeaseMonths: 3 }),
  wh('Sóng Thần 1', [20, 15]),
];
const services = [
  {
    name: 'Hàng nguyên container',
    code: 'FCL',
    status: 'live' as const,
    coverage: 'TP.HCM và Hà Nội',
    pricing: 'Theo container',
  },
  { name: 'Hàng lẻ', code: 'LCL', status: 'live' as const, coverage: null, pricing: 'Theo m³' },
  {
    name: 'Thuê nguyên xe',
    code: 'FTL',
    status: 'live' as const,
    coverage: 'Từ TP.HCM đi Đồng Nai',
    pricing: 'Theo chuyến',
  },
  {
    name: 'Chuyển phát nhanh',
    code: 'EXPRESS',
    status: 'soon' as const,
    coverage: 'Toàn quốc',
    pricing: 'Theo bưu kiện',
  },
];

describe('số liệu hỏi đáp trang Kho', () => {
  const d = warehouseFaqData(list, 150000, 'vi');

  it('kho gần nhất theo từng điểm, kho hóa chất và thời hạn riêng', () => {
    expect(d.nearest).toEqual([
      { warehouse: 'Sóng Thần 1', hubs: [{ name: 'cảng Cát Lái', km: 'khoảng 20 km' }] },
      { warehouse: 'An Sương', hubs: [{ name: 'sân bay Tân Sơn Nhất', km: 'khoảng 5 km' }] },
    ]);
    // Kho nào cũng từ 3 tháng (Nhi chốt 23/12/2026) nên kho hóa chất không cần câu riêng.
    expect(d.chemical).toEqual({ name: 'Bình Chánh', leaseMonths: null });
  });

  it('kho hóa chất thuê lâu hơn mức chung thì có câu riêng', () => {
    const six = [wh('Bình Chánh', [40, 20], { serviceTags: ['dg-chemical'], minLeaseMonths: 6 })];
    expect(faqText.vi.warehouse.items(warehouseFaqData(six, null, 'vi'))[2]!.a).toContain(
      'Riêng kho hóa chất Bình Chánh thuê tối thiểu 6 tháng.',
    );
    expect(faqText.en.warehouse.items(warehouseFaqData(six, null, 'en'))[2]!.a).toContain(
      'The Bình Chánh chemical warehouse has a longer minimum: 6 months.',
    );
  });

  it('một kho gần nhất với nhiều điểm thì gộp lại', () => {
    const { nearest } = warehouseFaqData([wh('Long Duc', [35, 45])], null, 'en');
    expect(nearest).toHaveLength(1);
    const items = faqText.en.warehouse.items({ ...d, nearest });
    expect(items.at(-1)!.a).toContain(
      'Long Duc is closest to Cat Lai port (about 35 km) and Tan Son Nhat airport (about 45 km).',
    );
  });

  it('có giá thì nêu giá và nói chưa gồm thuế; thiếu giá, thiếu khoảng cách thì bỏ', () => {
    const items = faqText.vi.warehouse.items(d);
    expect(items).toHaveLength(6);
    expect(items[1]!.a).toMatch(
      /^Giá từ 150\.000 đồng\/m²\/tháng, chưa gồm thuế giá trị gia tăng\./,
    );
    expect(items[2]).toEqual({
      q: 'Thời gian thuê kho tối thiểu là bao lâu?',
      a: 'Kho nào cũng thuê từ 3 tháng. Bạn có thể thuê theo m² hoặc theo pallet, diện tích chia theo nhu cầu.',
    });

    const bare = faqText.vi.warehouse.items({
      names: ['An Sương'],
      priceFrom: null,
      chemical: null,
      nearest: [],
    });
    expect(bare).toHaveLength(5);
    expect(JSON.stringify(bare)).not.toMatch(/null|undefined|đồng\/m²|hóa chất/);
  });
});

describe('số liệu hỏi đáp trang Vận tải', () => {
  it('chỉ dịch vụ đang chạy; dịch vụ chưa có tuyến thì không nêu tuyến', () => {
    expect(transportFaqData(services)).toEqual({
      routes: ['Hàng nguyên container: TP.HCM và Hà Nội', 'Thuê nguyên xe: từ TP.HCM đi Đồng Nai'],
      pricing: ['FCL theo container', 'LCL theo m³', 'FTL theo chuyến'],
    });
  });
});

describe('chữ hỏi đáp', () => {
  const all = (l: 'en' | 'vi') => {
    const f = faqText[l];
    return {
      warehouse: f.warehouse.items(warehouseFaqData(list, 150000, l)),
      transport: f.transport.items(transportFaqData(services)),
      allInOne: f.allInOne.items,
    };
  };

  it('mỗi trang 4 đến 6 câu, hai ngôn ngữ cùng số câu, câu hỏi kết bằng dấu hỏi', () => {
    for (const page of ['warehouse', 'transport', 'allInOne'] as const) {
      const [en, vi] = [all('en')[page], all('vi')[page]];
      expect(en.length).toBe(vi.length);
      expect(vi.length).toBeGreaterThanOrEqual(4);
      expect(vi.length).toBeLessThanOrEqual(6);
      for (const { q, a } of [...en, ...vi]) {
        expect(q).toMatch(/\?$/);
        expect(a.length, q).toBeGreaterThan(60);
      }
    }
  });

  it('không hứa điều chưa xác nhận: fulfillment, thời gian phản hồi, theo dõi trực tuyến', () => {
    const text = JSON.stringify([all('en'), all('vi')]);
    expect(text).not.toMatch(/fulfil|FFM|within \d|trong vòng|trực tuyến|online|real[- ]time/i);
    expect(text).not.toMatch(/ — |chúng tôi/);
  });

  // SPEC R14 mục 8: trang Kho và Trọn gói không viết đủ các từ này ở phần trên, nên tránh dùng.
  it('bản Việt trang Kho và Trọn gói không có từ viết tắt trong bảng thuật ngữ', () => {
    const text = JSON.stringify([all('vi').warehouse, all('vi').allInOne]);
    for (const term of Object.keys(GLOSSARY))
      expect(text, term).not.toMatch(
        new RegExp(`(?<![\\p{L}\\p{N}])${term.replace('/', '\\/')}(?![\\p{L}\\p{N}])`, 'u'),
      );
  });
});
