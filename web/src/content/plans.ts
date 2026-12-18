import type { Plan } from '@/components/shared/Plans';

// 3 gói dùng chung cho /warehouse/ và /all-in-one/ (SPEC R8 Đợt 3, mục 5).
// Tên trùng tên dịch vụ trên form báo giá. Không thẻ nào nổi bật hơn: chưa có số liệu "được chọn nhiều nhất".
export const planItems = (count: number): Plan[] => [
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
    service: 'all-in-one',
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
      'One coordinator end to end',
    ],
  },
];
