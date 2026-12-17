import { defineField, defineType } from 'sanity';

// Trường bám theo design/handoff-2026-12-17/04-content/warehouses.json.
// Dữ liệu ban đầu: studio/seed/warehouses.ndjson (npm run seed:warehouses), cách nhập trong docs/RUNBOOK.md.
export const warehouse = defineType({
  name: 'warehouse',
  title: 'Kho',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Tên kho',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Đường dẫn',
      type: 'slug',
      options: { source: 'name' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'code', title: 'Mã kho', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'region', title: 'Vùng', type: 'string' }),
    defineField({ name: 'mapUrl', title: 'Link Google Maps', type: 'url' }),
    defineField({
      name: 'short',
      title: 'Mô tả ngắn',
      description: 'Một dòng, ví dụ "Fulfillment and distribution". Hiện trên bản đồ Home.',
      type: 'string',
      validation: (r) => r.max(60),
    }),
    defineField({
      name: 'dangerousGoods',
      title: 'Kho hàng nguy hiểm (báo giá qua email)',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({ name: 'order', title: 'Thứ tự hiển thị', type: 'number' }),
  ],
  orderings: [{ title: 'Thứ tự', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'region' } },
});
