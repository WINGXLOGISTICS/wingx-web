// Lệnh đăng bài blog (SPEC R9b). Cách dùng: docs/RUNBOOK.md, mục "Đăng bài blog".
//   npm run post:check -- <thư mục bài> [--update]     chỉ kiểm tra, không ghi gì
//   npm run post:publish -- <thư mục bài> [--update]   kiểm tra rồi ghi cả 2 bản lên Sanity
// Chỉ chạy post:publish sau khi Nhi trả lời "Duyệt" trong chat.
// Ghi bằng `sanity dataset import` với phiên đăng nhập Sanity CLI trên máy: không cần khóa API.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bannedTerms } from '@wingx/blog';
import { checkPost, toDocuments, type ExistingPost } from './lib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PROJECT = 'zr3zhc01';
const DATASET = 'production';
const SITE = 'https://wingx-logistics.vn';
/** Danh sách tên chủ kho, ngoài repo (SPEC R9b, Nhi chốt 3). */
const BANNED_FILE = process.env.WINGX_BANNED_NAMES ?? resolve(ROOT, '..', '.blog-banned-names.txt');

async function existingPosts(): Promise<ExistingPost[]> {
  const query =
    '*[_type == "post" && language == "en"]{_id, "slug": slug.current, series, seriesPart}';
  const url = `https://${PROJECT}.api.sanity.io/v2025-01-01/data/query/${DATASET}?query=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Không đọc được danh sách bài trên Sanity (HTTP ${res.status})`);
  return ((await res.json()) as { result: ExistingPost[] }).result;
}

async function main() {
  const [command, dirArg, ...flags] = process.argv.slice(2);
  if ((command !== 'check' && command !== 'publish') || !dirArg) {
    console.error('Dùng: npm run post:check -- <thư mục bài> [--update]');
    console.error('     npm run post:publish -- <thư mục bài> [--update]');
    process.exit(2);
  }
  const dir = resolve(process.env.INIT_CWD ?? process.cwd(), dirArg);
  const update = flags.includes('--update');

  let bannedNames: string[] = [];
  if (existsSync(BANNED_FILE)) bannedNames = bannedTerms(readFileSync(BANNED_FILE, 'utf8'));
  else console.warn(`Cảnh báo: không có ${BANNED_FILE}, bỏ qua bước rà tên chủ kho.`);

  const result = checkPost(dir, { bannedNames, existing: await existingPosts(), update });
  if (result.errors.length) {
    console.error(`Chưa đạt, ${result.errors.length} lỗi:`);
    for (const e of result.errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const { en, vi } = result;
  const figures = en.body.filter((b) => b._type === 'figure').length;
  console.log(`Đạt: "${en.title}" / "${vi.title}"`);
  console.log(
    `  ${en.body.length} khối (${figures} hình), ${en.sources.length} nguồn, chủ đề ${en.topic}, ngày ${en.publishedAt}`,
  );
  if (command === 'check') return;

  const tmp = mkdtempSync(join(tmpdir(), 'wingx-post-'));
  const file = join(tmp, `${en.slug}.ndjson`);
  writeFileSync(
    file,
    toDocuments(result, dir)
      .map((d) => JSON.stringify(d))
      .join('\n') + '\n',
  );
  const args = ['sanity', 'dataset', 'import', file, DATASET, ...(update ? ['--replace'] : [])];
  const run = spawnSync('npx', args, { cwd: join(ROOT, 'studio'), stdio: 'inherit' });
  rmSync(tmp, { recursive: true, force: true });
  if (run.status !== 0) {
    console.error('Nhập vào Sanity không thành công, bài chưa đăng.');
    process.exit(run.status ?? 1);
  }
  console.log(`Đã đăng cả 2 bản. Web tự dựng lại qua webhook, khoảng 2 phút sau mở:`);
  console.log(`  ${SITE}/blog/${en.slug}/`);
}

main().catch((e: Error) => {
  console.error(e.message);
  process.exit(1);
});
