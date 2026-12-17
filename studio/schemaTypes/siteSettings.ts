import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Thông tin chung',
  type: 'document',
  fields: [
    defineField({
      name: 'email',
      title: 'Email liên hệ',
      type: 'string',
      initialValue: 'info@wingx-logistics.vn',
      validation: (r) => r.required().email(),
    }),
    defineField({ name: 'hotline', title: 'Hotline', type: 'string' }),
    defineField({ name: 'legalName', title: 'Tên pháp nhân', type: 'string' }),
    defineField({ name: 'taxCode', title: 'Mã số thuế', type: 'string' }),
    defineField({ name: 'address', title: 'Địa chỉ', type: 'text', rows: 2 }),
  ],
  preview: { prepare: () => ({ title: 'Thông tin chung' }) },
});
