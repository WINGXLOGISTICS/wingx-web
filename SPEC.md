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

## R2: trang Home (đang làm)

Mockup: `Main.dc.html` (desktop 1440px, mobile 390px). Hiệu ứng: `motion.css`.

### Khối trên trang

| # | Khối | Nội dung lấy từ |
| --- | --- | --- |
| 1 | Thanh menu (dính trên cùng, kính mờ) | Code. Menu "Our services" mở được bằng bàn phím |
| 2 | Hero: eyebrow, H1, đoạn dẫn, nút Get a quote, Ghost X | Code |
| 3 | Why one partner: 3 ý + hóa đơn minh họa | Code. Cột số tiền ẩn cho tới khi có giá xác nhận |
| 4 | Services: 3 thẻ Warehouse, Transport & Express, All in one | Code. Dòng "From … VND/m²/month" lấy giá thấp nhất trong Sanity, ẩn nếu chưa có |
| 5 | Instant estimate: chọn kho, m², số tháng | Sanity (kho, bảng giá) + `packages/pricing`. Ẩn cả khối nếu chưa có bảng giá xác nhận |
| 6 | Warehouse network: bản đồ minh họa, ghim kho, zoom, chip lọc vùng, tuyến từ cảng Cát Lái | Hình `home-warehouse-map.svg` (hand-off) + toạ độ ghim trong `home.ts` cạnh hình. Sanity: mã, tên, slug, vùng, mô tả ngắn. Ẩn cả khối nếu Sanity chưa có kho |
| 7 | How it works: 3 bước | Code |
| 8 | Values: 4 thẻ lật Fair, Accountable, Caring, Transparent | Code |
| 9 | Footer: logo, pháp nhân, MST, địa chỉ, email, hotline | Sanity (Thông tin chung). Phần nào trống thì không hiện |

Quyết định cho R2 (Nhi có thể đổi):

- Chữ quảng cáo của Home để trong code (`web/src/content/home.ts`), một chỗ duy nhất. Dữ liệu hay đổi (kho, giá, liên hệ, pháp nhân) để trong Sanity.
- Nút EN | VI ẩn cho tới khi chốt ngôn ngữ.
- Toạ độ ghim đi cùng hình bản đồ (hình đã vẽ sẵn tuyến tới đúng các điểm đó), nên để trong code, không để ở Sanity.
- Màn hình dưới 900px có nút "Menu" thu gọn (mockup ẩn hẳn menu; Website-guidelines yêu cầu menu thu gọn).
- Chữ trên mặt trước thẻ Values giảm từ 39px xuống 31px vì "Accountable" tràn thẻ.
- Mockup có "[PRICE]", "[NAME]" trong hóa đơn minh họa: bỏ số tiền và tên, chỉ giữ tên dòng.
- Test e2e chạy trên dữ liệu mẫu `tests/fixtures/home.json` (`WINGX_FIXTURE=home`). Giá trong file mẫu lấy từ mockup, không phải giá đã duyệt. Bản build deploy từ chối chạy khi biến này bật.
- Link tới trang chưa làm (Warehouse, Transport, All in one, Tracking, About, Quote) vẫn để; trên staging sẽ ra 404 cho tới R3, R4, R5.
- Bản đồ là hình minh họa, không đúng tỷ lệ địa lý (theo gói hand-off).

### Xong khi

- [ ] Giống mockup ở 1440px và 390px (so ảnh chụp, ghi trong PR).
- [ ] Không có chữ giữ chỗ dạng `[...]` hay `{{...}}` trên trang.
- [ ] Màu chỉ dùng token `--wx-*` (lint kiểm tra không có mã hex trong CSS của `web/src`).
- [ ] Bản đồ: bấm ghim thì zoom và hiện thẻ kho; chip vùng; nút +, −, xem toàn bộ; dùng được bằng bàn phím.
- [ ] Hiệu ứng theo `motion.css`; tắt hết khi người dùng chọn giảm chuyển động.
- [ ] Test unit cho logic bản đồ và ước tính giá; Playwright + axe cho Home (không có lỗi serious, critical), chạy trong CI.
- [ ] Lighthouse Accessibility từ 95 trên staging.
