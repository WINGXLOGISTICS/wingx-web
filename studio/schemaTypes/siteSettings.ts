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
    defineField({
      name: 'legalName',
      title: 'Tên pháp nhân',
      description: 'Tên tiếng Anh, dùng cho bản tiếng Anh.',
      type: 'string',
    }),
    defineField({
      name: 'legalNameVi',
      title: 'Tên pháp nhân (tiếng Việt)',
      description:
        'Ví dụ "Công ty Cổ phần Đầu tư WingX". Hiện ở chân trang bản tiếng Việt (SPEC R18 mục 5).',
      type: 'string',
    }),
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
        'Link Google Maps của hồ sơ WingX, dạng https://www.google.com/maps?cid=… Dùng cho nút bản đồ ở trang Liên hệ và địa chỉ ở chân trang (SPEC R24). Link share.google không mở được bản đồ.',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['https'] }),
    }),
  ],
  preview: { prepare: () => ({ title: 'Thông tin chung' }) },
});
