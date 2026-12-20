import { EMPLOYMENT_TYPES, JOB_STATUSES } from '@wingx/careers';
import { defineArrayMember, defineField, defineType } from 'sanity';

// Vị trí tuyển dụng (SPEC R15 mục 2). Chỉ vị trí "Open" hiện trên /careers/.
// Văn phòng và email lấy từ "Thông tin chung", không nhập ở đây.
// Tên ô là hợp đồng với web (web/src/lib/sanity.ts): đổi tên thì sửa cả hai.

const lines = (name: string, title: string, description: string, required = false) =>
  defineField({
    name,
    title,
    description,
    type: 'array',
    of: [defineArrayMember({ type: 'string' })],
    validation: (r) => (required ? r.required().min(1) : r),
  });

export const jobOpening = defineType({
  name: 'jobOpening',
  title: 'Vị trí tuyển dụng',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Tên vị trí',
      description: 'Ví dụ "Senior Marketing Executive / Marketing Team Lead".',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'Dòng phụ',
      description: 'Một dòng dưới tên, ví dụ "Title depends on experience".',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'Địa chỉ /careers/[slug]/. Không đổi sau khi đã đăng.',
      type: 'slug',
      options: { source: 'title', maxLength: 64 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'team',
      title: 'Bộ phận',
      description: 'Ví dụ "Marketing". Hiện ở breadcrumb.',
      type: 'string',
    }),
    defineField({
      name: 'employmentType',
      title: 'Hình thức',
      type: 'string',
      options: {
        list: EMPLOYMENT_TYPES.map((t) => ({ value: t.value, title: t.en })),
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'experience',
      title: 'Kinh nghiệm',
      description: 'Chữ ngắn, ví dụ "3+ years".',
      type: 'string',
    }),
    defineField({
      name: 'pay',
      title: 'Lương',
      description: 'Chữ, ví dụ "Negotiable". Không bắt buộc có số.',
      type: 'string',
    }),
    defineField({
      name: 'hours',
      title: 'Giờ làm',
      description: 'Ví dụ "Monday to Saturday, 9:00 to 18:00".',
      type: 'string',
    }),
    defineField({
      name: 'workMode',
      title: 'Hình thức làm việc',
      description:
        'Hiện ở thẻ thông tin, ví dụ "Hybrid, 2 days a week from home". Trống thì không hiện.',
      type: 'string',
    }),
    defineField({
      name: 'summary',
      title: 'Tóm tắt',
      description: 'Một câu. Dùng cho mô tả trang khi chia sẻ link.',
      type: 'text',
      rows: 2,
      validation: (r) => r.required().max(200),
    }),
    defineField({
      name: 'about',
      title: 'About the role',
      type: 'text',
      rows: 5,
      validation: (r) => r.required(),
    }),
    lines(
      'duties',
      'What you will do',
      'Mỗi dòng một việc. Thẻ ở trang danh sách lấy 3 dòng đầu.',
      true,
    ),
    lines(
      'requirements',
      'What you bring',
      'Mỗi dòng một yêu cầu. Thẻ ở trang danh sách lấy 3 dòng đầu.',
      true,
    ),
    lines('niceToHave', 'Nice to have', 'Không bắt buộc.'),
    lines('benefits', 'What you get', 'Không bắt buộc.'),
    defineField({
      name: 'postedAt',
      title: 'Ngày đăng',
      type: 'date',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'status',
      title: 'Trạng thái',
      description: 'Không có hạn nộp: web ghi "Open until filled". Tuyển xong thì đổi sang Closed.',
      type: 'string',
      options: {
        list: JOB_STATUSES.map((s) => ({ value: s.value, title: s.title })),
        layout: 'radio',
      },
      initialValue: 'open',
      validation: (r) => r.required(),
    }),
  ],
  orderings: [
    {
      title: 'Ngày đăng, mới nhất',
      name: 'postedDesc',
      by: [{ field: 'postedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', status: 'status', postedAt: 'postedAt' },
    prepare: ({ title, status, postedAt }) => ({
      title,
      subtitle: `${status === 'open' ? 'Open' : 'Closed'} · ${postedAt ?? ''}`,
    }),
  },
});
