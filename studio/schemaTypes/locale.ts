import { defineArrayMember, defineField, defineType, type FieldDefinition } from 'sanity';

// SPEC R14 mục 4: ô chữ hai ngôn ngữ. Bản tiếng Anh và tiếng Việt hiện cạnh nhau trong Studio.
// Ô tiếng Việt trống thì Studio cảnh báo nhưng vẫn cho Publish; web dùng tạm bản tiếng Anh.

type Pair = { en?: unknown; vi?: unknown } | undefined;

const filled = (v: unknown) =>
  Array.isArray(v)
    ? v.some((x) => typeof x === 'string' && x.trim() !== '')
    : typeof v === 'string' && v.trim() !== '';

/** Có chữ tiếng Anh mà chưa có chữ tiếng Việt. */
export const viGap = (v: Pair) => filled(v?.en) && !filled(v?.vi);

const EN = 'English';
const VI = 'Tiếng Việt';

export const localeString = defineType({
  name: 'localeString',
  title: 'Chữ hai ngôn ngữ',
  type: 'object',
  options: { columns: 2 },
  fields: [
    defineField({ name: 'en', title: EN, type: 'string' }),
    defineField({ name: 'vi', title: VI, type: 'string' }),
  ],
});

export const localeText = defineType({
  name: 'localeText',
  title: 'Đoạn văn hai ngôn ngữ',
  type: 'object',
  options: { columns: 2 },
  fields: [
    defineField({ name: 'en', title: EN, type: 'text', rows: 4 }),
    defineField({ name: 'vi', title: VI, type: 'text', rows: 4 }),
  ],
});

export const localeStringList = defineType({
  name: 'localeStringList',
  title: 'Danh sách hai ngôn ngữ',
  type: 'object',
  options: { columns: 2 },
  fields: [
    defineField({
      name: 'en',
      title: EN,
      type: 'array',
      of: [defineArrayMember({ type: 'string', validation: (r) => r.max(40) })],
      validation: (r) => r.max(3),
    }),
    defineField({
      name: 'vi',
      title: VI,
      type: 'array',
      of: [defineArrayMember({ type: 'string', validation: (r) => r.max(48) })],
      validation: (r) => r.max(3),
    }),
  ],
});

/** Danh sách dòng không giới hạn số dòng (vị trí tuyển dụng: việc, yêu cầu, quyền lợi). */
export const localeLines = defineType({
  name: 'localeLines',
  title: 'Các dòng hai ngôn ngữ',
  type: 'object',
  options: { columns: 2 },
  fields: [
    defineField({
      name: 'en',
      title: EN,
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'vi',
      title: VI,
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
  ],
});

export const localeTypes = [localeString, localeText, localeStringList, localeLines];

const TYPE = {
  string: 'localeString',
  text: 'localeText',
  list: 'localeStringList',
  lines: 'localeLines',
} as const;

type CustomRule = {
  custom: (fn: (v: Pair) => true | string) => { warning: () => unknown; error: () => unknown };
};

/** Ô hai ngôn ngữ trong một document. `required`: phải có bản tiếng Anh mới Publish được. */
export function localeField({
  name,
  title,
  description,
  kind,
  required = false,
}: {
  name: string;
  title: string;
  description?: string;
  kind: keyof typeof TYPE;
  required?: boolean;
}) {
  return {
    name,
    title,
    ...(description ? { description } : {}),
    type: TYPE[kind],
    validation: (rule: unknown) => {
      const r = rule as CustomRule;
      const rules = [
        r
          .custom((v) => (viGap(v) ? 'Chưa có bản tiếng Việt. Web dùng tạm bản tiếng Anh.' : true))
          .warning(),
      ];
      if (required) {
        rules.push(r.custom((v) => (filled(v?.en) ? true : 'Cần bản tiếng Anh.')).error());
      }
      return rules;
    },
  } as FieldDefinition;
}
