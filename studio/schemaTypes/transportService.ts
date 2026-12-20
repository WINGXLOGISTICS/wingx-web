import { defineField, defineType } from 'sanity';
import { localeField } from './locale';

// Dịch vụ vận tải, dùng ở trang Transport và All in one.
// Dữ liệu ban đầu: studio/seed/transport-services.ndjson (npm run seed:transport).
export const transportService = defineType({
  name: 'transportService',
  title: 'Dịch vụ vận tải',
  type: 'document',
  fields: [
    localeField({ name: 'name', title: 'Tên', kind: 'string', required: true }),
    defineField({
      name: 'code',
      title: 'Mã',
      description: 'Ví dụ FCL, LTL. Với FCL, LCL, FTL, LTL trang ghi thêm mã sau tên.',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'status',
      title: 'Trạng thái',
      type: 'string',
      options: {
        list: [
          { title: 'Đang chạy (LIVE)', value: 'live' },
          { title: 'Sắp mở (COMING SOON)', value: 'soon' },
        ],
        layout: 'radio',
      },
      initialValue: 'live',
      validation: (r) => r.required(),
    }),
    localeField({ name: 'summary', title: 'Mô tả 1 dòng', kind: 'string' }),
    localeField({
      name: 'coverage',
      title: 'Phạm vi (Coverage)',
      description: 'Để trống nếu chưa chốt tuyến. Trang không hiện dòng trống.',
      kind: 'string',
    }),
    localeField({ name: 'vehicle', title: 'Phương tiện (Vehicle)', kind: 'string' }),
    localeField({ name: 'pricing', title: 'Cách tính giá (Priced)', kind: 'string' }),
    localeField({ name: 'bestFor', title: 'Phù hợp cho (Best for)', kind: 'string' }),
    defineField({
      name: 'icon',
      title: 'Icon',
      type: 'string',
      options: {
        list: ['container', 'trucking', 'pallet', 'last-mile', 'route'].map((v) => ({
          title: v,
          value: v,
        })),
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'order', title: 'Thứ tự hiển thị', type: 'number' }),
  ],
  orderings: [{ title: 'Thứ tự', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name.en', subtitle: 'code' } },
});
