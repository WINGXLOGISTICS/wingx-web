# SPEC: website WingX Logistics

Phạm vi đã chốt. Đổi phạm vi thì sửa file này qua PR, Nhi duyệt.
Nguồn: Claude Doc "Kế hoạch xây lại website WingX Logistics" và gói `design/handoff-2026-12-17`.

## Mục tiêu

Website giới thiệu dịch vụ kho và vận tải, nhận yêu cầu báo giá. Khách Kho nhận email báo giá sau khi sales duyệt. Nội dung do team tự sửa trong Sanity, không cần dev.

## Trang

| Trang | Đường dẫn | Mockup | Round |
| --- | --- | --- | --- |
| Home | `/` | Main.dc.html | R2 |
| Kho | `/warehouse` | WhLanding5.dc.html | R3 |
| Chi tiết kho | `/warehouse/[slug]` | WarehouseDetail.dc.html | R3 |
| Vận tải & Express | `/transport` | TrLanding1.dc.html | R4 |
| All in one | `/all-in-one` | AioLanding5.dc.html | R4 |
| About us | `/about` | AboutUs2.dc.html | R4 |
| Báo giá | `/quote` | Quote.dc.html, TransportForm.dc.html | R5 |
| Tracking | `/tracking` | Tracking.dc.html | R4 |

Slug kho: `an-suong`, `dangerous-goods`, `hiep-phuoc`, `song-than-1`, `song-than-3`, `long-duc`.
Ngôn ngữ: chờ anh Thương chốt chỉ tiếng Anh hay đủ 2 ngôn ngữ (cần trước R6).

## Chuyển hướng từ wing-xpress.vn (sau ra mắt)

| Link cũ | Link mới |
| --- | --- |
| `/kho/le-minh-xuan-3-vkt` | `/warehouse/dangerous-goods` |
| `/kho/z11-viettel` | `/warehouse/an-suong` |
| `/kho/nha-be-vpl` | `/warehouse/hiep-phuoc` |
| Các trang còn lại | Trang tương ứng hoặc `/` |

Bảng đầy đủ nằm trong `hosting/redirects.htaccess` (R7).

## Yêu cầu chung

- Lighthouse: Performance, Best Practices, SEO từ 90; Accessibility từ 95.
- Không có lỗi axe mức serious hoặc critical.
- Chạy được không cần JavaScript cho nội dung chính (trang tĩnh).
- Form có ô đồng ý xử lý dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP), lưu thời điểm đồng ý.
- Staging có mật khẩu và `noindex`. Web thật chỉ mở index sau khi ra mắt.

## R1: nền móng (xong 17/12/2026, trừ 1 mục)

Không có giao diện thật. Mục tiêu là đường ống: sửa code, kiểm tra, tải lên staging chạy tự động.

Xong khi:

- [x] `npm run check` chạy lint, typecheck, test cho mọi workspace và đều xanh.
- [x] `web/` build ra thư mục tĩnh, có 1 trang tạm dùng đúng font và màu từ tokens.
- [ ] `studio/` build ra `/studio` (xong), đăng nhập được (chờ Nhi thử), có schema `siteSettings` và `warehouse` (rỗng).
- [x] `packages/pricing` có hàm tính giá kho theo bậc m² và số tháng, test bao phủ các mốc bậc.
- [x] GitHub Actions: PR chạy `check`; gộp vào `main` thì build và tải lên staging.
- [x] Tải lên theo kiểu thư mục phiên bản + symlink `current`; quay về bản trước bằng 1 lệnh (ghi trong RUNBOOK).
- [x] Staging có Basic Auth, header `X-Robots-Tag: noindex`.
- [x] Ruleset `main` bắt buộc CI xanh.
- [x] README, RUNBOOK, CHANGELOG đủ để người mới chạy được dự án trong 30 phút.

Chưa làm trong R1: trang thật, form, PHP, Apps Script, chuyển hướng.
