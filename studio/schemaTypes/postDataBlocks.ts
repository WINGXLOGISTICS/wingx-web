import { BAR_KINDS, DATA_LIMITS, dataBlockIssues, TABLE_COLUMNS } from '@wingx/blog';
import { defineArrayMember, defineField, type FieldDefinition } from 'sanity';

// 6 khối số liệu dạng chữ trong thân bài (SPEC R17). Tên ô khớp dữ liệu lệnh post:publish tạo ra.
// Luật kiểm tra là dataBlockIssues của @wingx/blog, dùng chung với post:check: lỗi hiện ở khối.

/** Chỉ thêm description khi có, vì Sanity không nhận description: undefined. */
const desc = (d?: string) => (d ? { description: d } : {});
const str = (name: string, title: string, required = true, description?: string) =>
  required
    ? defineField({
        name,
        title,
        type: 'string',
        ...desc(description),
        validation: (r) => r.required(),
      })
    : defineField({ name, title, type: 'string', ...desc(description) });
const strings = (name: string, title: string, description?: string) =>
  defineField({ name, title, ...desc(description), type: 'array', of: [{ type: 'string' }] });
const list = (name: string, title: string, fields: FieldDefinition[], description?: string) =>
  defineField({
    name,
    title,
    ...desc(description),
    type: 'array',
    of: [defineArrayMember({ type: 'object', name: `${name}Item`, fields })],
  });
const tail = [
  str('caption', 'Chú thích', true, 'Hiện dưới khối, sau "Figure n."'),
  str('credit', 'Nguồn', true, 'Nguồn số liệu, hiện ở dòng "Source:".'),
];
const range = (kind: keyof typeof DATA_LIMITS, noun: string) =>
  `Từ ${DATA_LIMITS[kind][0]} đến ${DATA_LIMITS[kind][1]} ${noun}.`;

/** Khối trống (vừa thêm) chưa báo lỗi; ô bắt buộc tự báo khi bấm Publish. */
const sharedRule = (v: unknown) => {
  if (!v) return true;
  const errors = dataBlockIssues(v as Record<string, unknown> & { _type: string });
  return errors.length ? errors.join('; ') : true;
};

const block = (
  name: string,
  title: string,
  fields: FieldDefinition[],
  preview: { title: string; subtitle?: string; media?: string },
) =>
  defineArrayMember({
    name,
    title,
    type: 'object',
    fields,
    validation: (r) => r.custom(sharedRule),
    preview: { select: preview },
  });

export const dataBlocks = [
  block(
    'stats',
    'Thẻ số liệu',
    [
      str('title', 'Tiêu đề'),
      str('subtitle', 'Dòng phụ', false),
      list(
        'items',
        'Các mục',
        [
          str('label', 'Tên mục'),
          str('value', 'Số', true, 'Viết như trong bài, ví dụ "about USD 4.99 billion".'),
          str('note', 'Ghi chú', false),
          str('date', 'Nhãn ngày', false, 'Ví dụ "Approved 29 Apr 2026". Hiện màu cam.'),
        ],
        range('stats', 'mục'),
      ),
      ...tail,
    ],
    { title: 'title', subtitle: 'caption' },
  ),
  block(
    'checklist',
    'Checklist',
    [str('title', 'Tiêu đề'), strings('items', 'Các việc', range('checklist', 'việc')), ...tail],
    { title: 'title', subtitle: 'caption' },
  ),
  block(
    'timeline',
    'Mốc thời gian',
    [
      str('title', 'Tiêu đề'),
      list(
        'items',
        'Các mốc',
        [
          str('when', 'Ngày hoặc nhãn', true, 'Ngày dạng YYYY-MM-DD, hoặc nhãn như "Before Tet".'),
          str('text', 'Nội dung'),
        ],
        range('timeline', 'mốc'),
      ),
      ...tail,
    ],
    { title: 'title', subtitle: 'caption' },
  ),
  block(
    'bars',
    'Biểu đồ thanh',
    [
      str('title', 'Tiêu đề'),
      str('unit', 'Đơn vị', true, 'Ví dụ "VND per m² per month".'),
      defineField({
        name: 'kind',
        title: 'Kiểu',
        type: 'string',
        options: { list: BAR_KINDS.map((k) => ({ title: k, value: k })), layout: 'radio' },
        validation: (r) => r.required(),
      }),
      strings('series', 'Tên các nhóm', 'Chỉ kiểu grouped và stacked, ít nhất 2 nhóm.'),
      list(
        'rows',
        'Các dòng',
        [
          str('label', 'Nhãn'),
          defineField({
            name: 'values',
            title: 'Số',
            description: 'range: số nhỏ rồi số lớn. grouped, stacked: mỗi nhóm một số.',
            type: 'array',
            of: [{ type: 'number' }],
          }),
          strings('texts', 'Chữ trên thanh', 'Viết như trong bài, ví dụ "VND 150,000".'),
        ],
        range('bars', 'dòng'),
      ),
      ...tail,
    ],
    { title: 'title', subtitle: 'caption' },
  ),
  block(
    'card',
    'Thẻ có ảnh chụp',
    [
      defineField({
        name: 'image',
        title: 'Ảnh chụp',
        type: 'image',
        validation: (r) => r.required(),
      }),
      str('alt', 'Mô tả ảnh (alt)'),
      str('imageCredit', 'Nguồn ảnh'),
      str('title', 'Tiêu đề'),
      list(
        'rows',
        'Các dòng',
        [str('label', 'Nhãn'), str('text', 'Nội dung')],
        range('card', 'dòng'),
      ),
      ...tail,
    ],
    { title: 'title', subtitle: 'caption', media: 'image' },
  ),
  block(
    'table',
    'Bảng',
    [
      strings(
        'head',
        'Tiêu đề cột',
        `Từ ${TABLE_COLUMNS[0]} đến ${TABLE_COLUMNS[1]} cột. Ô đầu có thể để trống.`,
      ),
      list(
        'rows',
        'Các dòng',
        [strings('cells', 'Các ô', 'Đủ số ô như tiêu đề cột.')],
        range('table', 'dòng'),
      ),
      ...tail,
    ],
    { title: 'caption' },
  ),
];
