// Sửa chữ trang bảo mật trong Sanity theo SPEC R21 mục 5, và địa chỉ trụ sở bản tiếng Anh.
// Mặc định chạy thử: in trước/sau, không ghi. Sanity dùng chung với web thật, ghi xong là web thật tự
// dựng lại (R19), nên CHỈ GHI KHI NHI NÓI PHÁT HÀNH, sau khi tag đã lên web thật.
// Ghi thật cần --write, --date (ngày cập nhật hiện trên trang) và SANITY_WRITE_TOKEN (token Editor,
// Nhi dán vào terminal, không lưu vào repo). Trước khi ghi, lưu bản sao các tài liệu vào backups/.
// Mỗi tài liệu ghi kèm kiểm tra _rev; chạy lại lần hai không đổi gì thêm. Sửa cả bản nháp (drafts.).
//
//   node scripts/r21-privacy.mjs                                            (chạy thử)
//   SANITY_WRITE_TOKEN=... node scripts/r21-privacy.mjs --date 2026-12-31 --write
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT_ID = 'zr3zhc01';
export const BACKUP_DIR = 'backups';

/**
 * Từng chỗ sửa: mục (_key trong sections), ngôn ngữ, chữ đang có, chữ mới. Chữ đang có phải xuất hiện
 * đúng một lần; không thấy cả chữ cũ lẫn chữ mới thì dừng, vì ai đó đã sửa trong Studio.
 */
export const EDITS = [
  // Hai câu trang còn thiếu, Nhi duyệt 24/12/2026: phạm vi gồm cả ba form; form báo giá lưu trang đầu
  // tiên và nguồn (api/src/LeadSource.php).
  {
    key: 's1',
    lang: 'vi',
    from: 'Chính sách áp dụng cho form báo giá và email bạn gửi',
    to: 'Chính sách áp dụng cho form báo giá, form liên hệ, form ứng tuyển và email bạn gửi',
  },
  {
    key: 's1',
    lang: 'en',
    from: 'It applies to the quote form and to emails you send us',
    to: 'It applies to the quote form, the contact form, the job application form and emails you send us',
  },
  {
    key: 's2',
    lang: 'vi',
    from: 'từ một nơi.\n\nNếu bạn gửi email cho WingX',
    to: 'từ một nơi.\n\nKhi bạn gửi form báo giá, WingX cũng lưu trang đầu tiên bạn xem và nguồn đưa bạn tới website.\n\nNếu bạn gửi email cho WingX',
  },
  {
    key: 's2',
    lang: 'en',
    from: 'from one place.\n\nIf you email us',
    to: 'from one place.\n\nWhen you send the quote form, we also keep the first page you viewed and what brought you to the website.\n\nIf you email us',
  },
  // Dòng nằm sai chỗ ở "Dữ liệu được lưu ở đâu"; mục "Thời gian lưu dữ liệu" đã có.
  {
    key: 's4',
    lang: 'vi',
    from: '\nTin nhắn liên hệ: 12 tháng kể từ ngày gửi',
    to: '',
  },
  {
    key: 's4',
    lang: 'en',
    from: '\nContact messages: 12 months from the day you send them',
    to: '',
  },
  // Mốc thời gian cụ thể cho yêu cầu về dữ liệu cá nhân (Nghị định 356/2025, Điều 5).
  {
    key: 'jobApplicants',
    lang: 'vi',
    from: 'WingX sẽ phản hồi sớm nhất có thể.',
    to: 'WingX trả lời trong 2 ngày làm việc. Yêu cầu xem hoặc sửa được thực hiện trong 10 ngày, xóa trong 20 ngày.',
  },
  {
    key: 'jobApplicants',
    lang: 'en',
    from: 'We reply as soon as possible.',
    to: 'We reply within 2 working days. We act on requests to see or correct your application within 10 days, and to delete it within 20 days.',
  },
  {
    key: '7c8207eed44c',
    lang: 'vi',
    from: 'WingX sẽ phản hồi sớm nhất có thể.',
    to: 'WingX trả lời trong 2 ngày làm việc. Yêu cầu xem hoặc sửa được thực hiện trong 10 ngày, xóa trong 20 ngày.',
  },
  {
    key: '7c8207eed44c',
    lang: 'en',
    from: 'We reply as soon as possible.',
    to: 'We reply within 2 working days. We act on requests to see or correct your message within 10 days, and to delete it within 20 days.',
  },
  {
    key: 's6',
    lang: 'vi',
    from: 'từ địa chỉ email bạn đã dùng, WingX sẽ trả lời sớm nhất có thể.',
    to: 'từ địa chỉ email bạn đã dùng. WingX trả lời trong 2 ngày làm việc. Yêu cầu xem hoặc sửa được thực hiện trong 10 ngày, rút lại đồng ý trong 15 ngày, xóa trong 20 ngày.',
  },
  {
    key: 's6',
    lang: 'en',
    from: 'from the address you used, and we will reply as soon as possible.',
    to: 'from the address you used. We reply within 2 working days. We act on requests to see or correct data within 10 days, to withdraw consent within 15 days, and to delete data within 20 days.',
  },
  // Umami. Tài liệu chính thức (umami.is/privacy, docs.umami.is/docs/metric-definitions, đọc 23/12/2026):
  // không cookie; địa chỉ IP không nằm trong dữ liệu thống kê, nhưng có thể có trong nhật ký vận hành và
  // bảo mật của họ. Vì vậy câu ghi rõ "trong dữ liệu thống kê".
  {
    key: 's7',
    lang: 'vi',
    from: 'Website này không dùng cookie theo dõi, công cụ phân tích hay công cụ quảng cáo.',
    to: 'Website này không dùng cookie theo dõi hay công cụ quảng cáo. WingX dùng Umami để đếm lượt xem trang và lượt bấm nút, nhờ đó biết nội dung nào hữu ích. Umami không đặt cookie, không lưu địa chỉ IP trong dữ liệu thống kê và không nhận diện từng người.',
  },
  {
    key: 's7',
    lang: 'en',
    from: 'This website does not use tracking cookies, analytics or advertising tools.',
    to: 'This website does not use tracking cookies or advertising tools. We use Umami to count page views and button clicks, so we know which content helps. Umami sets no cookies, does not keep IP addresses in its analytics data and does not identify individual visitors.',
  },
];

/** Bản tiếng Anh đang ghi địa chỉ trụ sở bằng tiếng Việt; trang bảo mật và Điều khoản cùng đọc ô này. */
export const HEAD_OFFICE_EN =
  '0993/3D An Phu Dong 27 Street, An Phu Dong Ward, Ho Chi Minh City, Vietnam';

const count = (text, part) => text.split(part).length - 1;

/** Chữ sau khi sửa; đã sửa rồi thì trả nguyên văn; không khớp thì báo lỗi. */
export function applyEdit(text, { key, lang, from, to }) {
  const n = count(text, from);
  if (n === 1) return text.replace(from, () => to);
  if (n === 0 && (to === '' || text.includes(to))) return text;
  throw new Error(
    `Mục ${key} (${lang}): chữ trong Sanity khác lúc viết script. Xem lại trong Studio trước khi chạy.`,
  );
}

/** Các thay đổi cần ghi: [{ id, rev, set, before }], khóa của set là đường dẫn ô trong tài liệu. */
export function plan(docs, date) {
  const changes = [];
  for (const doc of docs) {
    const set = {};
    const before = {};
    const put = (path, from, to) => {
      if (from === to) return;
      set[path] = to;
      before[path] = from;
    };
    const id = doc._id.replace(/^drafts\./, '');
    if (id === 'privacyPolicy') {
      const byPath = new Map();
      for (const e of EDITS) {
        const section = doc.sections?.find((s) => s._key === e.key);
        const body = section?.body?.[e.lang];
        if (typeof body !== 'string')
          throw new Error(`${doc._id}: không có mục ${e.key} (${e.lang}).`);
        const path = `sections[_key=="${e.key}"].body.${e.lang}`;
        const at = byPath.get(path) ?? { from: body, to: body };
        at.to = applyEdit(at.to, e);
        byPath.set(path, at);
      }
      for (const [path, { from, to }] of byPath) put(path, from, to);
      // Chỉ đổi ngày khi có sửa chữ, để chạy lại không đổi gì.
      if (date && Object.keys(set).length) put('updatedAt', doc.updatedAt ?? null, date);
    } else if (id === 'siteSettings') {
      put('headOffice.en', doc.headOffice?.en ?? null, HEAD_OFFICE_EN);
    }
    if (Object.keys(set).length) changes.push({ id: doc._id, rev: doc._rev, set, before });
  }
  return changes.sort((a, b) => a.id.localeCompare(b.id));
}

export function formatDiff(changes) {
  if (!changes.length) return 'Không có gì cần đổi.';
  return changes
    .map((c) =>
      [
        `=== ${c.id}`,
        ...Object.keys(c.set).map(
          (k) => `\n[${k}]\nTRƯỚC: ${c.before[k] ?? '(trống)'}\nSAU:   ${c.set[k]}`,
        ),
      ].join('\n'),
    )
    .join('\n\n');
}

export function parseArgs(argv) {
  const get = (name) => {
    const i = argv.indexOf(name);
    const v = i >= 0 ? argv[i + 1] : undefined;
    return v && !v.startsWith('--') ? v : undefined;
  };
  const date = get('--date') ?? null;
  const write = argv.includes('--write');
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('--date dạng 2026-12-31.');
  if (write && !date) throw new Error('Ghi thật cần --date (ngày cập nhật hiện trên trang).');
  return { date, write, dataset: get('--dataset') ?? 'production' };
}

export const QUERY =
  '*[_id in ["privacyPolicy", "drafts.privacyPolicy", "siteSettings", "drafts.siteSettings"]]';

/** `client`: Sanity client hoặc giả lập trong test. Ghi thật: lưu bản sao rồi ghi một transaction. */
export async function run({ client, date, dataset, write, backupDir = BACKUP_DIR, now, log }) {
  const docs = await client.fetch(QUERY);
  const changes = plan(docs, date);
  log(formatDiff(changes));
  if (!write || !changes.length) {
    log(`\n${changes.length} tài liệu cần đổi${write ? '' : ' (chạy thử, chưa ghi)'}.`);
    return { changes, backup: null };
  }
  mkdirSync(backupDir, { recursive: true });
  const stamp = (now ?? new Date()).toISOString().replace(/[:.]/g, '-');
  const backup = join(backupDir, `r21-privacy-${dataset}-${stamp}.json`);
  writeFileSync(backup, `${JSON.stringify(docs, null, 2)}\n`);
  log(`\nBản sao: ${backup}`);
  const tx = client.transaction();
  for (const c of changes) tx.patch(c.id, (p) => p.ifRevisionId(c.rev).set(c.set));
  await tx.commit();
  log(`Đã ghi ${changes.length} tài liệu.`);
  return { changes, backup };
}

async function main() {
  const { date, dataset, write } = parseArgs(process.argv.slice(2));
  const token = process.env.SANITY_WRITE_TOKEN;
  if (write && !token)
    throw new Error('Ghi thật cần SANITY_WRITE_TOKEN (token Editor, tạo trong sanity.io/manage).');
  const { createClient } = await import('@sanity/client');
  const client = createClient({
    projectId: PROJECT_ID,
    dataset,
    apiVersion: '2025-01-01',
    useCdn: false,
    perspective: 'raw',
    ...(token ? { token } : {}),
  });
  if (!token) console.log('Không có token: chỉ đọc bản đã Publish, không thấy bản nháp.\n');
  await run({ client, date, dataset, write, log: (m) => console.log(m) });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
