import { defineField, defineType } from 'sanity';
import { localeField } from './locale';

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
    localeField({
      name: 'headOffice',
      title: 'Trụ sở chính (theo giấy đăng ký doanh nghiệp)',
      kind: 'text',
    }),
    localeField({
      name: 'address',
      title: 'Địa chỉ văn phòng',
      description: 'Hiện ở chân trang và chân email báo giá.',
      kind: 'text',
    }),
    defineField({
      name: 'transportLicence',
      title: 'Số giấy phép kinh doanh vận tải',
      description: 'Chỉ ghi số, ví dụ 792665629/GPKDVT.',
      type: 'string',
    }),
    defineField({
      name: 'linkedinUrl',
      title: 'Trang LinkedIn',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['https'] }),
    }),
    defineField({
      name: 'facebookUrl',
      title: 'Trang Facebook',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['https'] }),
    }),
    defineField({
      name: 'gbpUrl',
      title: 'Google Business Profile link',
      description:
        'Link hồ sơ Google của WingX. Giúp Google và công cụ AI nhận đúng WingX (SPEC R11).',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['https'] }),
    }),
  ],
  preview: { prepare: () => ({ title: 'Thông tin chung' }) },
});
