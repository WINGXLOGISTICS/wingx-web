// In ra tag phát hành mới nhất (vX.Y.Z) trong danh sách tag đọc từ stdin, mỗi dòng một tag.
// Dùng trong .github/workflows/content-rebuild.yml. SPEC R9, mục Đăng bài.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RELEASE = /^v(\d+)\.(\d+)\.(\d+)$/;

/** Tag phát hành lớn nhất theo số phiên bản; null nếu không có. */
export function latestReleaseTag(tags) {
  const releases = tags
    .map((t) => t.trim())
    .map((tag) => ({ tag, m: RELEASE.exec(tag) }))
    .filter((r) => r.m)
    .map(({ tag, m }) => ({ tag, nums: m.slice(1).map(Number) }));
  releases.sort((a, b) => b.nums[0] - a.nums[0] || b.nums[1] - a.nums[1] || b.nums[2] - a.nums[2]);
  return releases[0]?.tag ?? null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tag = latestReleaseTag(readFileSync(0, 'utf8').split('\n'));
  if (!tag) {
    console.error('Không tìm thấy tag phát hành v*.');
    process.exit(1);
  }
  console.log(tag);
}
