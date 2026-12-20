import { defineField, defineType } from 'sanity';
import { localeField } from './locale';

// Số liệu trên trang (dải số đếm chạy ở Transport, About us).
// Quy tắc brand: số nào cũng phải có nguồn và ngày; trang không có số nào thì ẩn cả dải.
export const stat = defineType({
  name: 'stat',
  title: 'Số liệu',
  type: 'document',
  fields: [
    defineField({
      name: 'page',
      title: 'Trang',
      type: 'string',
      options: {
        list: [
          { title: 'Transport & Express', value: 'transport' },
          { title: 'About us', value: 'about' },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'value',
      title: 'Số',
      description: 'Số nguyên, ví dụ 200.',
      type: 'number',
      validation: (r) => r.required().integer().min(0),
    }),
    localeField({
      name: 'unit',
      title: 'Đơn vị sau số',
      description: 'Ví dụ "t" / "tấn".',
      kind: 'string',
    }),
    localeField({
      name: 'label',
      title: 'Nhãn',
      description: 'Ví dụ "km FTL radius from HCMC" / "km bán kính chở nguyên xe từ TP.HCM".',
      kind: 'string',
      required: true,
    }),
    defineField({
      name: 'source',
      title: 'Nguồn',
      description: 'Lấy từ đâu: hợp đồng, báo cáo, hệ thống... Không hiện trên trang.',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'asOf',
      title: 'Đúng tại ngày',
      type: 'date',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'order', title: 'Thứ tự', type: 'number' }),
  ],
  orderings: [{ title: 'Thứ tự', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { value: 'value', unit: 'unit.en', label: 'label.en', page: 'page' },
    prepare: ({ value, unit, label, page }) => ({
      title: `${value ?? ''}${unit ? ` ${unit}` : ''} ${label ?? ''}`,
      subtitle: page,
    }),
  },
});
