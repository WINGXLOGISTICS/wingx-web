import {
  DESCRIPTION_MAX,
  LANGUAGES,
  OUTLINES,
  RECOMMENDED_MAX,
  SERIES,
  SOURCES_MAX,
  SOURCES_MIN,
  TOPICS,
  seriesIssues,
  updatedAtIssue,
} from '@wingx/blog';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { dataBlocks } from './postDataBlocks';

// Bài viết blog (SPEC R9). Ô bắt buộc dùng validation required: thiếu thì Studio không cho Publish.
// Tên ô (name) là hợp đồng với lệnh post:publish (SPEC R9b): đổi tên thì báo Nhi.
// Ô bắt buộc phải khớp REQUIRED trong @wingx/blog (có test).

type PostDoc = { publishedAt?: string; series?: string; seriesPart?: number };

/** Lỗi loạt bài của một ô, cùng luật với post:check (SPEC R16 mục 10). */
const seriesCheck = (name: 'series' | 'seriesPart') => (value: unknown, doc: PostDoc) => {
  const d = { ...doc, [name]: value ?? undefined };
  const own = seriesIssues(d.series, d.seriesPart).find((e) => e.startsWith(`${name}:`));
  return own ? own.slice(name.length + 2) : true;
};

const credit = (description: string) =>
  defineField({
    name: 'credit',
    title: 'Nguồn ảnh',
    description,
    type: 'string',
    validation: (r) => r.required(),
  });

export const post = defineType({
  name: 'post',
  title: 'Bài viết',
  type: 'document',
  groups: [
    { name: 'main', title: 'Bài', default: true },
    { name: 'sources', title: 'Nguồn và liên kết' },
  ],
  fields: [
    defineField({
      name: 'language',
      title: 'Ngôn ngữ',
      description:
        'Bài English hiện ở /blog/, bài tiếng Việt hiện ở /vi/blog/. Nối hai bản bằng ô "Bản dịch".',
      type: 'string',
      options: { list: LANGUAGES.map((l) => ({ ...l })), layout: 'radio', direction: 'horizontal' },
      initialValue: 'en',
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'translation',
      title: 'Bản dịch',
      description:
        'Bài cùng nội dung ở ngôn ngữ kia. Có ô này thì nút EN | VI dẫn thẳng sang bài đó.',
      type: 'reference',
      to: [{ type: 'post' }],
      options: {
        filter: ({ document }) => ({
          filter: 'language != $lang',
          params: { lang: (document as { language?: string }).language ?? 'en' },
        }),
      },
      group: 'main',
    }),
    defineField({
      name: 'title',
      title: 'Tiêu đề',
      type: 'string',
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'Đường dẫn /blog/[slug]/. Không đổi sau khi đã đăng.',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'description',
      title: 'Mô tả ngắn',
      description: `Dùng cho SEO và danh sách bài. Tối đa ${DESCRIPTION_MAX} ký tự.`,
      type: 'text',
      rows: 3,
      group: 'main',
      validation: (r) => r.required().max(DESCRIPTION_MAX),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Ngày đăng',
      type: 'date',
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Ngày cập nhật',
      description:
        'Không bắt buộc. Điền khi sửa nội dung bài đã đăng. Riêng từng bản ngôn ngữ. Không đổi thứ tự bài trên /blog/.',
      type: 'date',
      group: 'main',
      validation: (r) =>
        r.custom((value, ctx) => {
          const doc = (ctx.document ?? {}) as PostDoc;
          return updatedAtIssue(value as string | undefined, doc.publishedAt) ?? true;
        }),
    }),
    defineField({
      name: 'topic',
      title: 'Chủ đề',
      type: 'string',
      options: { list: TOPICS.map((t) => ({ value: t.slug, title: `${t.en} (${t.vi})` })) },
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'series',
      title: 'Loạt bài',
      description: 'Không bắt buộc. Chọn loạt thì điền cả ô "Phần thứ".',
      type: 'string',
      options: { list: SERIES.map((x) => ({ value: x.slug, title: `${x.en} (${x.vi})` })) },
      group: 'main',
      validation: (r) =>
        r.custom((value, ctx) => seriesCheck('series')(value, (ctx.document ?? {}) as PostDoc)),
    }),
    defineField({
      name: 'seriesPart',
      title: 'Phần thứ',
      description: 'Thứ tự bài trong loạt: 1, 2, 3... Hai bài cùng loạt không trùng số.',
      type: 'number',
      group: 'main',
      validation: (r) =>
        r.custom((value, ctx) => seriesCheck('seriesPart')(value, (ctx.document ?? {}) as PostDoc)),
    }),
    defineField({
      name: 'outline',
      title: 'Sườn bài',
      description: 'Chỉ dùng nội bộ, không hiện trên web.',
      type: 'string',
      options: { list: OUTLINES.map((o) => ({ ...o })) },
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'coverImage',
      title: 'Ảnh bìa',
      description: 'Cũng là ảnh khi chia sẻ link.',
      type: 'image',
      options: { hotspot: true },
      group: 'main',
      validation: (r) => r.required(),
      fields: [
        defineField({
          name: 'alt',
          title: 'Mô tả ảnh (alt)',
          type: 'string',
          validation: (r) => r.required(),
        }),
        credit('Ví dụ "WingX" hoặc "Tác giả, CC BY-SA 4.0, Wikimedia Commons".'),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Nội dung',
      type: 'array',
      group: 'main',
      validation: (r) => r.required(),
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            { title: 'Đoạn văn', value: 'normal' },
            { title: 'Tiêu đề mục (H2)', value: 'h2' },
            { title: 'Tiêu đề nhỏ (H3)', value: 'h3' },
          ],
          lists: [
            { title: 'Gạch đầu dòng', value: 'bullet' },
            { title: 'Đánh số', value: 'number' },
          ],
          marks: {
            decorators: [
              { title: 'Đậm', value: 'strong' },
              { title: 'Nghiêng', value: 'em' },
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (r) => r.required().uri({ scheme: ['http', 'https', 'mailto'] }),
                  }),
                ],
              },
            ],
          },
        }),
        defineArrayMember({
          name: 'figure',
          title: 'Hình (ảnh hoặc sơ đồ)',
          type: 'object',
          fields: [
            defineField({
              name: 'image',
              title: 'Ảnh',
              type: 'image',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'alt',
              title: 'Mô tả ảnh (alt)',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'caption',
              title: 'Chú thích',
              type: 'string',
              validation: (r) => r.required(),
            }),
            credit('Biểu đồ: nguồn số liệu. Ảnh ngoài: tác giả và giấy phép.'),
          ],
          preview: { select: { title: 'caption', media: 'image' } },
        }),
        defineArrayMember({
          name: 'pullQuote',
          title: 'Trích dẫn',
          type: 'object',
          fields: [
            defineField({
              name: 'text',
              title: 'Câu trích',
              type: 'text',
              rows: 3,
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'attribution',
              title: 'Người hoặc tổ chức được trích',
              type: 'string',
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: 'text', subtitle: 'attribution' } },
        }),
        defineArrayMember({
          name: 'callout',
          title: 'Khung ghi chú',
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Tiêu đề', type: 'string' }),
            defineField({
              name: 'text',
              title: 'Nội dung',
              type: 'text',
              rows: 4,
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'text' } },
        }),
        ...dataBlocks,
      ],
    }),
    defineField({
      name: 'sources',
      title: 'Nguồn',
      description: `Từ ${SOURCES_MIN} đến ${SOURCES_MAX} mục. Mọi số liệu trong bài phải có nguồn ở đây.`,
      type: 'array',
      group: 'sources',
      validation: (r) => r.required().min(SOURCES_MIN).max(SOURCES_MAX),
      of: [
        defineArrayMember({
          name: 'source',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Tên bài',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'publisher',
              title: 'Đơn vị đăng',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({ name: 'date', title: 'Ngày đăng (nếu có)', type: 'date' }),
            defineField({
              name: 'url',
              title: 'Link (nếu có)',
              type: 'url',
              validation: (r) => r.uri({ scheme: ['http', 'https'] }),
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'publisher' } },
        }),
      ],
    }),
    defineField({
      name: 'recommended',
      title: 'Bài nên đọc',
      description: `Chọn tay, tối đa ${RECOMMENDED_MAX} bài. Hiện ở mục "Recommended" trang /blog/.`,
      type: 'array',
      group: 'sources',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'post' }] })],
      validation: (r) =>
        r
          .max(RECOMMENDED_MAX)
          .unique()
          .custom((value, ctx) => {
            const self = ctx.document?._id?.replace(/^drafts\./, '');
            const refs = (value ?? []) as { _ref?: string }[];
            return refs.some((x) => x._ref === self) ? 'Không chọn chính bài này' : true;
          }),
    }),
  ],
  orderings: [
    {
      title: 'Ngày đăng, mới nhất',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', language: 'language', date: 'publishedAt', media: 'coverImage' },
    prepare: ({ title, language, date, media }) => ({
      title,
      subtitle: [language?.toUpperCase(), date].filter(Boolean).join(' · '),
      media,
    }),
  },
});
