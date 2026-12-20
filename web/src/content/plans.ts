import type { Plan } from '@/components/shared/Plans';
import type { Locale } from '../lib/i18n/locales';

// 3 gói dùng chung cho /warehouse/ và /all-in-one/ (SPEC R8 Đợt 3, mục 5).
// Tên trùng tên dịch vụ trên form báo giá; mỗi gói mở đúng form của nó (SPEC R18 mục 11). Không thẻ nào nổi bật hơn: chưa có số liệu "được chọn nhiều nhất".
const enPlans = (count: number): Plan[] => [
  {
    tag: 'PLAN',
    name: 'Warehouse only',
    service: 'warehouse',
    text: 'Space by m² or pallet, from 1 month.',
    points: [
      `Storage in 1 of ${count} warehouses`,
      'Inbound and outbound handling',
      'Stock report',
    ],
  },
  {
    tag: 'PLAN',
    name: 'Warehouse + transport',
    service: 'warehouse-transport',
    text: 'Your storage and your trucks, planned together.',
    points: ['Everything in Warehouse only', 'FCL, LCL, FTL or LTL', 'One invoice for both'],
  },
  {
    tag: 'PLAN',
    name: 'All in one',
    service: 'all-in-one',
    text: "From inbound to your customer's door.",
    points: [
      'Everything in Warehouse + transport',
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
    text: 'Thuê theo m² hoặc theo pallet, từ 1 tháng.',
    points: [`Lưu hàng tại 1 trong ${count} kho`, 'Nhập kho và xuất kho', 'Báo cáo tồn kho'],
  },
  {
    tag: 'GÓI',
    name: 'Kho + vận tải',
    service: 'warehouse-transport',
    text: 'Kho và xe của bạn được lên kế hoạch cùng nhau.',
    points: [
      'Mọi thứ trong gói Chỉ thuê kho',
      'Hàng nguyên container, hàng lẻ, thuê nguyên xe hoặc ghép xe',
      'Một hóa đơn cho cả hai',
    ],
  },
  {
    tag: 'GÓI',
    name: 'Trọn gói',
    service: 'all-in-one',
    text: 'Từ lúc hàng về kho tới tận tay khách của bạn.',
    points: [
      'Mọi thứ trong gói Kho + vận tải',
      'Thủ tục hải quan hàng nhập khẩu',
      'Kéo container từ cảng về kho',
      'Một điều phối viên lo từ đầu tới cuối',
    ],
  },
];

export const planItems = (count: number, l: Locale = 'en'): Plan[] =>
  l === 'vi' ? viPlans(count) : enPlans(count);
