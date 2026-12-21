// SPEC R19: bộ lọc webhook Sanity gọi workflow content-rebuild.
// Bản chuẩn duy nhất; Nhi dán chuỗi WEBHOOK_FILTER vào Sanity manage (xem docs/RUNBOOK.md).
// Thêm loại tài liệu mới trong Studio thì thêm vào đây và sửa webhook trong Sanity.
// In chuỗi filter: node scripts/sanity-webhook.mjs

export const REBUILD_TYPES = [
  'post',
  'jobOpening',
  'warehouse',
  'warehousePriceTable',
  'transportService',
  'stat',
  'privacyPolicy',
  'siteSettings',
];

export const WEBHOOK_FILTER =
  `_type in [${REBUILD_TYPES.map((t) => `"${t}"`).join(', ')}]` +
  ' && !(_id in path("drafts.**")) && !(_id in path("versions.**"))';

if (import.meta.url === `file://${process.argv[1]}`) console.log(WEBHOOK_FILTER);
