import { defineArrayMember, defineField, defineType } from 'sanity';
import {
  HUB_TARGETS,
  SERVICE_CODES,
  hubLabel,
  serviceLabel,
} from '../../web/src/lib/warehouse-services';
import { localeField } from './locale';

// Trường bám theo design/handoff-2026-12-17/04-content/warehouses.json.
// Dữ liệu ban đầu: studio/seed/warehouses.ndjson (npm run seed:warehouses), cách nhập trong docs/RUNBOOK.md.
const STORY_HELP =
  'Xuống dòng là đoạn mới. Dòng bắt đầu bằng "- " là gạch đầu dòng. Link: [chữ](/kho-bai/an-suong/), bản Anh dùng /en/warehouse/an-suong/.';

export const warehouse = defineType({
  name: 'warehouse',
  title: 'Kho',
  type: 'document',
  fields: [
    localeField({
      name: 'name',
      title: 'Tên kho',
      description:
        'Ví dụ "Song Than 3" / "Sóng Thần 3". Web tự thêm chữ "kho" phía trước ở tiêu đề tiếng Việt, trừ khi tên đã bắt đầu bằng "Kho".',
      kind: 'string',
      required: true,
    }),
    defineField({
      name: 'slug',
      title: 'Đường dẫn',
      type: 'slug',
      options: {
        source: (doc) => {
          const n = (doc as { name?: string | { en?: string } }).name;
          return typeof n === 'string' ? n : (n?.en ?? '');
        },
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'code', title: 'Mã kho', type: 'string', validation: (r) => r.required() }),
    localeField({ name: 'region', title: 'Vùng', kind: 'string' }),
    localeField({
      name: 'area',
      title: 'Khu vực',
      description:
        'Dòng dưới tên kho, ví dụ "Song Than 1 Industrial Park, Di An" / "KCN Sóng Thần 1, Dĩ An".',
      kind: 'string',
    }),
    localeField({
      name: 'locality',
      title: 'Khu vực ngắn',
      description:
        'Tên quận/thành phố cũ quen gọi, tối đa 20 ký tự, ví dụ "Di An" / "Dĩ An". Hiện trong ô chọn kho: "Song Than 1 (Di An)".',
      kind: 'string',
    }),
    defineField({
      name: 'mapUrl',
      title: 'Link Google Maps',
      description:
        'Dùng link tọa độ, dạng https://www.google.com/maps/search/?api=1&query=10.8482967,106.6225213. Không dùng link rút gọn.',
      type: 'url',
    }),
    localeField({
      name: 'distances',
      title: 'Khoảng cách',
      description:
        'Không bắt buộc, tối đa 3 dòng. Mỗi dòng một khoảng cách thật, ví dụ "25 km to Cat Lai port" / "25 km tới cảng Cát Lái". Hiện ở câu đầu trang kho và mô tả trang (SPEC R13).',
      kind: 'list',
    }),
    localeField({
      name: 'short',
      title: 'Mô tả ngắn',
      description:
        'Một dòng, dưới 60 ký tự, ví dụ "Fulfillment and distribution". Hiện trên bản đồ Home.',
      kind: 'string',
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
            localeField({ name: 'alt', title: 'Mô tả ảnh (alt)', kind: 'string', required: true }),
          ],
        }),
      ],
    }),
    localeField({ name: 'fire', title: 'PCCC', kind: 'string' }),
    localeField({ name: 'security', title: 'An ninh', kind: 'string' }),
    localeField({ name: 'loading', title: 'Bốc xếp', kind: 'string' }),
    localeField({ name: 'cargo', title: 'Loại hàng (mô tả)', kind: 'string' }),
    localeField({ name: 'systems', title: 'Hệ thống', kind: 'string' }),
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
            localeField({ name: 'name', title: 'Tên', kind: 'string', required: true }),
            defineField({ name: 'code', title: 'Mã', type: 'string' }),
          ],
          preview: { select: { title: 'name.en', subtitle: 'code' } },
        }),
      ],
    }),
    localeField({ name: 'note', title: 'Ghi chú (hiện dưới danh sách dịch vụ)', kind: 'text' }),
    // SPEC R18 mục 16, 17, 19 (bước A): ô mới, không bắt buộc; web v1.13.1 bỏ qua ô lạ.
    defineField({
      name: 'serviceTags',
      title: 'Dịch vụ (nhãn và bộ lọc trang Kho)',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { list: SERVICE_CODES.map((c) => ({ title: serviceLabel(c, 'vi'), value: c })) },
    }),
    localeField({
      name: 'areaNote',
      title: 'Diện tích (chữ)',
      description:
        'Ví dụ "Flexible to your needs" / "Linh hoạt theo nhu cầu". Thay cho số diện tích trống.',
      kind: 'string',
    }),
    defineField({
      name: 'minLeaseMonths',
      title: 'Thời gian thuê tối thiểu (tháng)',
      description:
        'Để trống nếu không có. Ví dụ 3: trang kho hiện "Thời gian thuê tối thiểu 3 tháng".',
      type: 'number',
      validation: (r) => r.integer().positive(),
    }),
    defineField({
      name: 'hubDistances',
      title: 'Khoảng cách tới cảng, sân bay',
      description:
        'Đường bộ theo Google Maps, làm tròn tới 5 km. Cần nguồn và ngày đo bên dưới, thiếu ngày thì web không hiện.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'hubDistance',
          fields: [
            defineField({
              name: 'target',
              title: 'Điểm đến',
              type: 'string',
              options: { list: HUB_TARGETS.map((t) => ({ title: hubLabel(t, 'vi'), value: t })) },
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'km',
              title: 'Số km',
              type: 'number',
              validation: (r) => r.required().positive(),
            }),
          ],
          preview: { select: { title: 'target', subtitle: 'km' } },
        }),
      ],
      validation: (r) => r.unique(),
    }),
    localeField({
      name: 'distancesSource',
      title: 'Nguồn khoảng cách',
      description:
        'Ví dụ "Google Maps, shortest driving route, rounded to 5 km" / "Google Maps, tuyến lái xe ngắn nhất, làm tròn 5 km".',
      kind: 'string',
    }),
    defineField({
      name: 'distancesAsOf',
      title: 'Ngày đo khoảng cách',
      description: 'Bắt buộc khi có khoảng cách.',
      type: 'date',
      validation: (r) =>
        r.custom((v, ctx) =>
          (ctx.document?.hubDistances as unknown[] | undefined)?.length && !v
            ? 'Cần ngày đo cho khoảng cách'
            : true,
        ),
    }),
    // SPEC R23: nội dung riêng từng kho và thông số. Không bắt buộc; trống thì web không hiện.
    localeField({
      name: 'storyTitle',
      title: 'Giới thiệu: tiêu đề',
      description: 'Dưới ảnh trang kho. Trống thì cả phần giới thiệu không hiện.',
      kind: 'string',
    }),
    localeField({
      name: 'storyIntro',
      title: 'Giới thiệu: đoạn mở đầu',
      description: STORY_HELP,
      kind: 'text',
    }),
    defineField({
      name: 'storySections',
      title: 'Giới thiệu: các mục',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'storySection',
          fields: [
            localeField({ name: 'heading', title: 'Tiêu đề mục', kind: 'string', required: true }),
            localeField({
              name: 'body',
              title: 'Nội dung',
              description: STORY_HELP,
              kind: 'text',
              required: true,
            }),
          ],
          preview: { select: { title: 'heading.vi', subtitle: 'heading.en' } },
        }),
      ],
    }),
    defineField({
      name: 'readMore',
      title: 'Giới thiệu: Đọc thêm',
      description: 'Chọn một bản của bài blog. Web tự lấy bản đúng ngôn ngữ trang.',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'post' }] })],
      validation: (r) => r.max(3).unique(),
    }),
    // SPEC R25: dòng lớn và câu mở đầu, không bắt buộc.
    localeField({
      name: 'pageHeading',
      title: 'Dòng lớn đầu trang',
      description:
        'Nói rõ dịch vụ và khu vực, ví dụ "An Suong warehouse for rent, former District 12" / "Cho thuê kho An Sương, Quận 12 cũ". Trống thì web dùng tên kho.',
      kind: 'string',
    }),
    localeField({
      name: 'pageIntro',
      title: 'Câu mở đầu dưới dòng lớn',
      description:
        'Thường để trống. Dòng lớn có từ viết tắt thì viết đủ từ đó ở đây, ví dụ "CFS (Container Freight Station, kho gom và tách hàng lẻ)".',
      kind: 'text',
    }),
    localeField({
      name: 'seoDescription',
      title: 'Mô tả trên Google',
      description: 'Từ 70 đến 160 ký tự. Trống thì web tự dựng từ khu vực, giá, thời gian thuê.',
      kind: 'text',
    }),
    defineField({
      name: 'specs',
      title: 'Thông số kho',
      description: 'Cần nguồn và ngày, thiếu thì web không hiện. Ô nào chưa chắc thì để trống.',
      type: 'object',
      options: { columns: 2 },
      fields: [
        defineField({
          name: 'stackHeight',
          title: 'Chiều cao xếp hàng (m)',
          type: 'number',
          validation: (r) => r.positive(),
        }),
        defineField({
          name: 'floorLoad',
          title: 'Tải trọng sàn (tấn/m²)',
          type: 'number',
          validation: (r) => r.positive(),
        }),
        defineField({
          name: 'dockDoors',
          title: 'Số cửa nhập hàng',
          type: 'number',
          validation: (r) => r.integer().positive(),
        }),
        defineField({ name: 'racking', title: 'Có sẵn kệ', type: 'boolean' }),
        defineField({
          name: 'receivingHours',
          title: 'Giờ nhận hàng',
          description: 'Ví dụ "8:00–12:00, 13:00–17:00".',
          type: 'string',
        }),
        defineField({ name: 'source', title: 'Nguồn (không hiện trên web)', type: 'string' }),
        defineField({ name: 'asOf', title: 'Ngày lấy số', type: 'date' }),
      ],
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
  preview: { select: { title: 'name.en', subtitle: 'region.en', media: 'photos.0' } },
});
