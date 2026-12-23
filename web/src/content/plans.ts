import type { Plan } from '@/components/shared/Plans';
import type { Locale } from '../lib/i18n/locales';
import { leaseText, MIN_LEASE_MONTHS } from '../lib/lease';

// 3 gói dùng chung cho /warehouse/ và /all-in-one/ (SPEC R8 Đợt 3, mục 5).
// Tên trùng 3 lựa chọn của form báo giá: Chỉ thuê kho, Chỉ vận tải, Trọn gói; mỗi gói mở đúng form của nó
// (SPEC R18 mục 11, Nhi sửa 20/12/2026). Không thẻ nào nổi bật hơn: chưa có số liệu "được chọn nhiều nhất".
const enPlans = (count: number): Plan[] => [
  {
    tag: 'PLAN',
    name: 'Warehouse only',
    service: 'warehouse',
    text: `Space by m² or pallet, from ${leaseText(MIN_LEASE_MONTHS, 'en')}.`,
    points: [
      `Storage in 1 of ${count} warehouses`,
      'Inbound and outbound handling',
      'Stock report',
    ],
  },
  {
    tag: 'PLAN',
    name: 'Transport only',
    service: 'transport',
    text: 'Trucks and containers, booked by the shipment.',
    points: [
      'Full or shared container (FCL, LCL)',
      'Full or shared truck (FTL, LTL)',
      'North–South routes and southern Vietnam',
    ],
  },
  {
    tag: 'PLAN',
    name: 'All in one',
    service: 'all-in-one',
    text: "From inbound to your customer's door.",
    points: [
      'Warehouse and transport, one contract and one invoice',
      'Customs clearance for imports',
      // SPEC R18 mục 21.
      'Container haulage from port to warehouse',
      'One coordinator end to end',
    ],
  },
];

const viPlans = (count: number): Plan[] => [
  {
    tag: 'GÓI',
    name: 'Chỉ thuê kho',
    service: 'warehouse',
    text: `Thuê theo m² hoặc theo pallet, từ ${leaseText(MIN_LEASE_MONTHS, 'vi')}.`,
    points: [`Lưu hàng tại 1 trong ${count} kho`, 'Nhập kho và xuất kho', 'Báo cáo tồn kho'],
  },
  {
    tag: 'GÓI',
    name: 'Chỉ vận tải',
    service: 'transport',
    text: 'Xe tải và container, đặt theo từng chuyến hàng.',
    points: [
      'Hàng nguyên container hoặc hàng lẻ ghép container',
      'Thuê nguyên xe hoặc ghép xe',
      'Tuyến Bắc Nam và khu vực phía Nam',
    ],
  },
  {
    tag: 'GÓI',
    name: 'Trọn gói',
    service: 'all-in-one',
    text: 'Từ lúc hàng về kho tới tận tay khách của bạn.',
    points: [
      'Kho và vận tải, một hợp đồng, một hóa đơn',
      'Thủ tục hải quan hàng nhập khẩu',
      'Kéo container từ cảng về kho',
      'Một điều phối viên lo từ đầu tới cuối',
    ],
  },
];

export const planItems = (count: number, l: Locale = 'en'): Plan[] =>
  l === 'vi' ? viPlans(count) : enPlans(count);
