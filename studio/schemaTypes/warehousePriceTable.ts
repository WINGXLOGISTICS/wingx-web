import { defineArrayMember, defineField, defineType } from 'sanity';

// Nơi duy nhất chứa giá thuê kho. Cách tính: packages/pricing.
export const warehousePriceTable = defineType({
  name: 'warehousePriceTable',
  title: 'Bảng giá thuê kho',
  type: 'document',
  fields: [
    defineField({
      name: 'durationBands',
      title: 'Cột số tháng tối thiểu',
      description: 'Tăng dần, ví dụ 1, 3, 6, 12.',
      type: 'array',
      of: [defineArrayMember({ type: 'number' })],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: 'tiers',
      title: 'Bậc diện tích',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'tier',
          fields: [
            defineField({
              name: 'minArea',
              title: 'Từ (m²)',
              type: 'number',
              validation: (r) => r.required().positive(),
            }),
            defineField({
              name: 'maxArea',
              title: 'Đến (m²)',
              description:
                'Tính cả mốc này. Trống = không giới hạn. Diện tích nằm giữa hai bậc thì web chuyển báo giá qua email.',
              type: 'number',
              validation: (r) =>
                r.custom((max, ctx) => {
                  const min = (ctx.parent as { minArea?: number } | undefined)?.minArea;
                  return max == null || min == null || max >= min || 'Phải lớn hơn hoặc bằng "Từ"';
                }),
            }),
            defineField({
              name: 'rates',
              title: 'Giá VND/m²/tháng, chưa VAT, theo từng cột số tháng',
              type: 'array',
              of: [defineArrayMember({ type: 'number' })],
              validation: (r) =>
                r.required().custom((rates, ctx) => {
                  const bands = (ctx.document?.durationBands as number[] | undefined) ?? [];
                  return rates?.length === bands.length || `Cần đúng ${bands.length} giá`;
                }),
            }),
          ],
          preview: {
            select: { min: 'minArea', max: 'maxArea' },
            prepare: ({ min, max }) => ({
              title: max == null ? `Từ ${min} m² trở lên` : `${min}–${max} m²`,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: 'confirmedBy',
      title: 'Người xác nhận giá',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'confirmedAt',
      title: 'Ngày xác nhận',
      type: 'date',
      validation: (r) => r.required(),
    }),
  ],
  preview: { prepare: () => ({ title: 'Bảng giá thuê kho' }) },
});
