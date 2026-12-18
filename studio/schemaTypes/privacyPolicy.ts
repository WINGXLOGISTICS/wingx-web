import { defineArrayMember, defineField, defineType } from 'sanity';

// Trang /privacy/ (SPEC R8 Đợt 3, mục 3). Web thật chỉ hiện trang khi có "Ngày duyệt".
export const privacyPolicy = defineType({
  name: 'privacyPolicy',
  title: 'Chính sách dữ liệu (Privacy policy)',
  type: 'document',
  fields: [
    defineField({
      name: 'updatedAt',
      title: 'Ngày cập nhật',
      description: 'Hiện ở đầu trang. Đổi mỗi khi sửa nội dung.',
      type: 'date',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'approvedBy',
      title: 'Người duyệt',
      description: 'Nhi hoặc người tư vấn pháp lý. Không hiện trên web.',
      type: 'string',
    }),
    defineField({
      name: 'approvedAt',
      title: 'Ngày duyệt',
      description:
        'Để trống: trang chỉ hiện trên staging, có dòng "bản nháp". Điền ngày: trang lên web thật ở lần dựng sau.',
      type: 'date',
      validation: (r) =>
        r.custom((v, ctx) => (v && !ctx.document?.approvedBy ? 'Cần tên người duyệt' : true)),
    }),
    defineField({
      name: 'sections',
      title: 'Các mục',
      description: 'Mỗi mục một tiêu đề và đoạn văn (tiếng Anh). Dòng trống tách đoạn.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'section',
          fields: [
            defineField({
              name: 'heading',
              title: 'Tiêu đề',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'body',
              title: 'Nội dung',
              type: 'text',
              rows: 6,
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: 'heading', subtitle: 'body' } },
        }),
      ],
      validation: (r) => r.required().min(1),
    }),
  ],
  preview: { prepare: () => ({ title: 'Chính sách dữ liệu' }) },
});
