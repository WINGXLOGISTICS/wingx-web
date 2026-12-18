import { defineField, defineType } from 'sanity';

// Dịch vụ vận tải, dùng ở trang Transport và All in one.
// Dữ liệu ban đầu: studio/seed/transport-services.ndjson (npm run seed:transport).
export const transportService = defineType({
  name: 'transportService',
  title: 'Dịch vụ vận tải',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Tên', type: 'string', validation: (r) => r.required() }),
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
    defineField({ name: 'summary', title: 'Mô tả 1 dòng', type: 'string' }),
    defineField({
      name: 'coverage',
      title: 'Phạm vi (Coverage)',
      description: 'Để trống nếu chưa chốt tuyến. Trang không hiện dòng trống.',
      type: 'string',
    }),
    defineField({ name: 'vehicle', title: 'Phương tiện (Vehicle)', type: 'string' }),
    defineField({ name: 'pricing', title: 'Cách tính giá (Priced)', type: 'string' }),
    defineField({ name: 'bestFor', title: 'Phù hợp cho (Best for)', type: 'string' }),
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
  preview: { select: { title: 'name', subtitle: 'code' } },
});
