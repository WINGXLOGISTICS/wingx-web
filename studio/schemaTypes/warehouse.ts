import { defineArrayMember, defineField, defineType } from 'sanity';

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
    defineField({
      name: 'area',
      title: 'Khu vực',
      description: 'Dòng dưới tên kho, ví dụ "Song Than 3 Industrial Park, Di An".',
      type: 'string',
    }),
    defineField({
      name: 'locality',
      title: 'Khu vực ngắn',
      description:
        'Tên quận/thành phố cũ quen gọi, ví dụ "Di An". Hiện trong ô chọn kho: "Song Than 3 (Di An)".',
      type: 'string',
      validation: (r) => r.max(20),
    }),
    defineField({ name: 'mapUrl', title: 'Link Google Maps', type: 'url' }),
    defineField({
      name: 'distances',
      title: 'Khoảng cách',
      description:
        'Không bắt buộc. Mỗi dòng một khoảng cách thật, tiếng Anh, ví dụ "25 km to Cat Lai port". Hiện ở câu đầu trang kho và mô tả trang (SPEC R13).',
      type: 'array',
      of: [defineArrayMember({ type: 'string', validation: (r) => r.max(40) })],
      validation: (r) => r.max(3),
    }),
    defineField({
      name: 'short',
      title: 'Mô tả ngắn',
      description: 'Một dòng, ví dụ "Fulfillment and distribution". Hiện trên bản đồ Home.',
      type: 'string',
      validation: (r) => r.max(60),
    }),
    defineField({
      name: 'photos',
      title: 'Ảnh',
      description:
        'Ảnh đầu là ảnh đại diện. Không để logo hay tên chủ kho trong ảnh, alt, tên file.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          fields: [
            defineField({
              name: 'alt',
              title: 'Mô tả ảnh (alt)',
              type: 'string',
              validation: (r) => r.required(),
            }),
          ],
        }),
      ],
    }),
    defineField({ name: 'fire', title: 'PCCC', type: 'string' }),
    defineField({ name: 'security', title: 'An ninh', type: 'string' }),
    defineField({ name: 'loading', title: 'Bốc xếp', type: 'string' }),
    defineField({ name: 'cargo', title: 'Loại hàng (mô tả)', type: 'string' }),
    defineField({ name: 'systems', title: 'Hệ thống', type: 'string' }),
    defineField({
      name: 'cargoTypes',
      title: 'Loại hàng nhận (bộ lọc trang Kho)',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: {
        list: [
          { title: 'Hàng thường', value: 'general' },
          { title: 'Hóa chất', value: 'chemicals' },
          { title: 'Ngoại quan, TMĐT xuyên biên giới', value: 'bonded' },
        ],
      },
    }),
    defineField({
      name: 'availableArea',
      title: 'Diện tích trống (m²)',
      type: 'number',
      validation: (r) => r.positive(),
    }),
    defineField({
      name: 'availableAreaAsOf',
      title: 'Diện tích trống tính tới ngày',
      description: 'Bắt buộc khi có diện tích trống. Không có ngày thì trang không hiện ô này.',
      type: 'date',
      validation: (r) =>
        r.custom((v, ctx) =>
          ctx.document?.availableArea && !v ? 'Cần ngày cho số diện tích trống' : true,
        ),
    }),
    defineField({
      name: 'services',
      title: 'Dịch vụ tại kho',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'service',
          fields: [
            defineField({
              name: 'name',
              title: 'Tên',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({ name: 'code', title: 'Mã', type: 'string' }),
          ],
          preview: { select: { title: 'name', subtitle: 'code' } },
        }),
      ],
    }),
    defineField({
      name: 'note',
      title: 'Ghi chú (hiện dưới danh sách dịch vụ)',
      type: 'text',
      rows: 2,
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
  preview: { select: { title: 'name', subtitle: 'region', media: 'photos.0' } },
});
