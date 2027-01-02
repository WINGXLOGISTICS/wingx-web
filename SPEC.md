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
Ngôn ngữ: ra mắt bằng tiếng Anh, tiếng Việt làm sau (Nhi chốt 18/12/2026).

## Yêu cầu chung

- Lighthouse: Performance, Best Practices, SEO từ 90; Accessibility từ 95.
- Không có lỗi axe mức serious hoặc critical.
- Chạy được không cần JavaScript cho nội dung chính (trang tĩnh).
- Form có ô đồng ý xử lý dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP), lưu thời điểm đồng ý.
- Staging có mật khẩu và `noindex`. Web thật (wingx-logistics.vn) cũng có mật khẩu và `noindex` đến ngày ra mắt (R7): gỡ mật khẩu, mở index cùng lúc (Nhi duyệt 18/12/2026).
- Chân trang (mọi trang): tên pháp nhân, mã số thuế, trụ sở chính, địa chỉ văn phòng, số giấy phép kinh doanh vận tải, email, hotline, link LinkedIn và Facebook (chữ, không icon: bộ icon thương hiệu không có). Lấy từ Sanity "Thông tin chung" (ô `headOffice`, `transportLicence`, `linkedinUrl`, `facebookUrl` thêm ngày 18/12/2026, Nhi duyệt); ô nào trống thì không hiện. Dữ liệu theo hồ sơ pháp lý của công ty; không đưa thông tin cá nhân người đại diện, số tài khoản ngân hàng.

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

## R2: trang Home (xong 18/12/2026, trừ 1 mục)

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

- [x] Giống mockup ở 1440px và 390px (so ảnh chụp, ghi trong PR).
- [x] Không có chữ giữ chỗ dạng `[...]` hay `{{...}}` trên trang.
- [x] Màu chỉ dùng token `--wx-*` (lint kiểm tra không có mã hex trong CSS của `web/src`).
- [x] Bản đồ: bấm ghim thì zoom và hiện thẻ kho; chip vùng; nút +, −, xem toàn bộ; dùng được bằng bàn phím.
- [x] Hiệu ứng theo `motion.css`; tắt hết khi người dùng chọn giảm chuyển động.
- [x] Test unit cho logic bản đồ và ước tính giá; Playwright + axe cho Home (không có lỗi serious, critical), chạy trong CI.
- [ ] Lighthouse Accessibility từ 95 trên staging (bản build ở máy đạt 96; trên staging chưa đo vì cần mật khẩu).

## R3: trang Kho và Chi tiết kho (xong 18/12/2026)

Mockup: `WhLanding5.dc.html` (`/warehouse/`) và `WarehouseDetail.dc.html` (`/warehouse/[slug]/`), desktop 1440px, mobile 390px.

### Trang Kho `/warehouse/`

| # | Khối | Nội dung lấy từ |
| --- | --- | --- |
| 1 | Hero: eyebrow, H1, đoạn dẫn | Code |
| 2 | "What do you store?": 3 chip loại hàng, dòng "N WAREHOUSES FIT", danh sách kho hợp | Sanity (kho, loại hàng nhận). Chữ chip trong code |
| 3 | "Walk through every warehouse": 6 thẻ kéo ngang, mỗi thẻ 2 ảnh, mã, vùng, tên, mô tả, link | Sanity |
| 4 | All in one: 3 gói Storage only, Storage + transport, One-stop | Code. Không có giá (mockup để `[PRICE]`) |

### Trang Chi tiết kho `/warehouse/[slug]/`

| # | Khối | Nội dung lấy từ |
| --- | --- | --- |
| 1 | Đường dẫn Warehouse / vùng / tên, hàng nút 6 kho, eyebrow, H1, khu vực | Sanity |
| 2 | Ảnh: ảnh lớn, nút trước/sau, số thứ tự, hàng ảnh nhỏ, nút "Open in Google Maps" | Sanity (ảnh + alt, link bản đồ) |
| 3 | Ước tính giá: m², số tháng, giá/tháng, nút báo giá, "We reply as soon as possible." | Bảng giá Sanity + `packages/pricing`. Chưa có bảng giá xác nhận thì chỉ hiện nút báo giá. Kho hàng nguy hiểm luôn báo giá qua email |
| 4 | Key facts: diện tích trống, PCCC, an ninh, bốc xếp, loại hàng, thuê từ, hệ thống | Sanity. Ô nào trống thì không hiện |
| 5 | What this warehouse does: danh sách dịch vụ + mã, ghi chú (kho DG) | Sanity |
| 6 | Other warehouses: 5 kho còn lại | Sanity |

Quyết định cho R3 (Nhi có thể đổi):

- Ảnh kho để trong Sanity cùng dữ liệu kho (team tự thay ảnh, sửa alt). Ảnh lấy qua CDN của Sanity, có cỡ nhỏ cho mobile. File seed nhập ảnh từ `design/handoff-2026-12-17/02-photos`.
- Mockup đổi kho bằng nút trên cùng một trang. Web làm mỗi kho một trang riêng (`/warehouse/an-suong/`...), nút là link. Lý do: link chia sẻ được, Google đọc được từng kho, chạy không cần JavaScript.
- Chip "What do you store?" lọc theo trường "Loại hàng nhận" của kho trong Sanity (hàng thường, hóa chất, ngoại quan), không gắn cứng theo mã kho như mockup. Mặc định chọn "General cargo".
- Thẻ kho ở trang Kho dùng 2 ảnh đầu của kho. Mô tả thẻ là "mô tả ngắn. PCCC." lấy từ Sanity (mockup ghi "Automatic sprinklers", dữ liệu kho ghi "Automatic fire protection": theo dữ liệu kho).
- Diện tích trống (1,000 m²) lưu trong Sanity kèm ngày cập nhật, theo quy tắc số liệu phải có ngày. Không có ngày thì ẩn ô này.
- Gói All in one giữ nhãn "MOST CHOSEN" như mockup. Nếu chưa có số liệu chứng minh, Nhi có thể đổi thành nhãn khác.
- Test e2e dùng dữ liệu mẫu như R2; ảnh trong dữ liệu mẫu là file tĩnh trong repo, không gọi Sanity.

### Xong khi

- [x] Giống mockup ở 1440px và 390px (xem trong trình duyệt, ghi trong PR).
- [x] 6 trang chi tiết kho build ra tĩnh, đúng slug trong SPEC; slug lạ ra 404.
- [x] Ảnh: nút trước/sau, ảnh nhỏ, dùng được bằng bàn phím; không có JavaScript vẫn thấy ảnh đầu và đủ chữ.
- [x] Bộ lọc loại hàng có test unit; ước tính giá dùng lại `packages/pricing`.
- [x] Không có chữ giữ chỗ, không nhắc tên chủ kho (alt ảnh, tên file, slug).
- [x] Playwright + axe cho 2 trang (không có lỗi serious, critical), chạy trong CI.
- [x] Lighthouse Accessibility từ 95 (bản build ở máy, dữ liệu thật: Kho 96, Chi tiết kho 100).

## R4: Transport, All in one, About us, Tracking (xong 18/12/2026)

Mockup: `TrLanding1.dc.html`, `AioLanding5.dc.html`, `AboutUs2.dc.html`, `Tracking.dc.html` (desktop 1440px, mobile 390px).

### Dữ liệu mới trong Sanity

- **Dịch vụ vận tải** (`transportService`): tên, mã (FCL, LCL, FTL, LTL...), trạng thái (đang chạy / sắp mở), mô tả 1 dòng, phạm vi, phương tiện, cách tính giá, phù hợp cho, icon, thứ tự. Dùng chung cho Transport và All in one. Dữ liệu ban đầu lấy từ mockup TrLanding1 bằng file seed (như kho). Ô nào chưa chốt (tuyến LCL) thì để trống, trang không hiện dòng đó.
- **Số liệu** (`stat`): trang (transport, about), giá trị, đơn vị, nhãn, nguồn, ngày. Nguồn và ngày bắt buộc. Trang chỉ hiện dải số liệu khi có ít nhất 1 số. Mình không nhập sẵn số nào: số trong mockup (4 dịch vụ, 200 km, 15 t, 3 tỉnh...) chưa có nguồn, team nhập trong Studio khi có.

### Transport & Express `/transport/`

| # | Khối | Nguồn |
| --- | --- | --- |
| 1 | Hero: eyebrow, H1, đoạn dẫn, 2 nút | Code |
| 2 | Dải số liệu (số đếm chạy) | Sanity `stat`, ẩn nếu chưa có |
| 3 | Chọn dịch vụ: danh sách 6 dịch vụ + chi tiết dịch vụ đang chọn, nút báo giá | Sanity `transportService` |
| 4 | How it works: 4 bước | Code |
| 5 | What we carry: 4 loại hàng, YES/NO | Code |
| 6 | Dải kêu gọi: "Moving goods next week?" | Code |

### All in one `/all-in-one/`

| # | Khối | Nguồn |
| --- | --- | --- |
| 1 | Hero + hóa đơn minh họa | Code. Bỏ số tiền và tên coordinator (mockup để `[PRICE]`, `[TOTAL]`, `[NAME]`), như Home |
| 2 | Warehouse: 6 kho, link tới trang kho | Sanity (kho) |
| 3 | Transport & Express: cùng khối chọn dịch vụ như trang Transport | Sanity `transportService` |
| 4 | Plans: 3 gói, không có giá | Code |

### About us `/about/`

| # | Khối | Nguồn |
| --- | --- | --- |
| 1 | Our vision: H1, đoạn dẫn | Code |
| 2 | Dải số liệu | Sanity `stat`, ẩn nếu chưa có |
| 3 | How WingX works: 4 bước | Code; số kho lấy từ Sanity |
| 4 | What you can hold us to: 4 giá trị | Code |
| 5 | Dải kêu gọi | Code |

### Tracking `/tracking/`

| # | Khối | Nguồn |
| --- | --- | --- |
| 1 | Form: loại booking (Transport / Warehouse), ô nhập số, nút Track, gợi ý định dạng | Code |
| 2 | Kết quả: luôn báo "This number is not valid. Check it, or ask your WingX contact." | Code |
| 3 | Câu hỏi thường gặp (2 câu, mở/đóng) | Code |
| 4 | 3 thẻ: giá và báo giá, tìm kho, không có số tracking | Code; số kho lấy từ Sanity |

Quyết định cho R4 (Nhi có thể đổi):

- Tracking: mockup có 3 mã mẫu (WX-DEMO-001...) hiện hành trình giả và "Your contact: [Name]". Web bỏ hết, theo quy tắc không hứa tracking trực tuyến. Không gửi số người dùng nhập đi đâu cả.
- Dịch vụ "sắp mở" (Last mile, Express): nút "Join the waiting list" / "Tell me when it opens" dẫn tới `/quote/` (R5), không có danh sách chờ riêng.
- Link ở 3 thẻ cuối trang Tracking theo mockup: "View prices" tới `/warehouse/`, "View warehouses" tới `/warehouse/`, "Contact us" tới `/quote/`.
- Số đếm chạy: số luôn có trong HTML (đọc được khi tắt CSS, JavaScript hay giảm chuyển động); hiệu ứng đếm chỉ thêm khi trình duyệt hỗ trợ.
- About: chữ giá trị lấy đúng mockup AboutUs2 (khác chữ thẻ lật ở Home).

### Xong khi

- [x] 4 trang giống mockup ở 1440px và 390px.
- [x] Không có chữ giữ chỗ dạng `[...]`, không có số liệu không nguồn, không hứa thời gian phản hồi.
- [x] Tracking: nhập mã nào cũng báo không hợp lệ và mời liên hệ (test e2e).
- [x] Chọn dịch vụ vận tải dùng được bằng bàn phím; không có JavaScript vẫn đọc được đủ 6 dịch vụ.
- [x] Schema `transportService`, `stat` có test cho file seed; Studio build được.
- [x] Playwright + axe cho 4 trang, chạy trong CI. Lighthouse Accessibility từ 95.

Đo Lighthouse trên bản build dữ liệu thật (18/12/2026), Performance / Accessibility / Best practices, mobile và desktop như nhau:
Transport 100 / 97 / 100, All in one 100 / 97 / 100, About us 100 / 96 / 100, Tracking 100 / 100 / 100.
Điểm trừ Accessibility là ảnh chụp giữa lúc hiệu ứng tiêu đề chạy; màu sau hiệu ứng đạt tương phản.

## R5: Báo giá (đang làm)

Mockup: `Quote.dc.html`, `TransportForm.dc.html`. Kế hoạch chia 2 phần: R5a (trang báo giá, PHP nhận form, MySQL, sheet Leads, tự soạn email báo giá Kho) và R5b (dashboard duyệt, gửi từ info@ qua PHP).

### Trang Báo giá `/quote/`

| # | Khối | Ghi chú |
| --- | --- | --- |
| 1 | Chọn dịch vụ: Warehouse only, Transport only, All in one | Link từ trang khác chọn sẵn: `?service=warehouse\|transport\|all-in-one`, thêm `&warehouse=<slug>` từ trang chi tiết kho |
| 2 | Kho: thuê theo m² hoặc pallet, diện tích hoặc số pallet, số tháng, loại hàng, dịch vụ, ngày dọn vào, kho muốn thuê, yêu cầu riêng | Danh sách kho lấy từ Sanity |
| 3 | Vận tải: chọn FCL, LCL, FTL, LTL (Last mile, Express hiện "sắp mở", không chọn được); tuyến và khối lượng theo từng dịch vụ; ngày lấy hàng, khi nào bắt đầu, tổng khối lượng mỗi tháng | Tuyến lấy đúng mockup |
| 4 | Hàng hóa: loại hàng (chọn nhiều), hàng đặc biệt, mô tả lô hàng (bắt buộc với vận tải) | All in one: hỏi loại hàng 1 lần |
| 5 | Liên hệ: tên, phòng ban, công ty, điện thoại, email công việc, kênh liên hệ, ô đồng ý | Ô đồng ý bắt buộc, lưu thời điểm đồng ý |
| 6 | Đã gửi: mã yêu cầu, 3 bước tiếp theo, link xem kho, gửi yêu cầu khác | Có hotline trong Sanity thì hiện "Need it sooner? Call …", không có thì ẩn |

Quyết định:

- Form là form HTML thật gửi tới `/api/lead.php`. Không có JavaScript vẫn gửi được: CSS hiện đúng phần theo dịch vụ đã chọn, PHP kiểm tra lại và chuyển sang trang "Đã gửi". Có JavaScript thì kiểm tra ngay khi nhập và gửi không tải lại trang.
- Các phần luôn mở sẵn (mockup gập lại), để khách thấy hết câu hỏi và trình đọc màn hình đọc được.
- Bỏ khỏi mockup: nút "fill sample answers", khung "For the developer", tên mẫu "Lan", `[hotline]`.
- Thuê theo pallet hoặc diện tích nằm ngoài bảng giá: không tính giá tự động, lead gắn "Cần xem lại" (R5a, Apps Script).
- Quy tắc kiểm tra viết 2 lần (TypeScript cho trình duyệt, PHP cho máy chủ) nhưng chung 1 bộ ca kiểm thử `tests/fixtures/quote-cases.json`, Vitest và PHPUnit cùng chạy. Lệch nhau là CI đỏ.

### API `/api/lead.php`

- Chỉ nhận POST cùng tên miền. Lọc bot: ô ẩn, gửi nhanh dưới 3 giây sau khi mở trang, tối đa 5 lần mỗi giờ mỗi IP (lưu IP dạng băm).
- Lưu 1 dòng vào MySQL (`db/migrations/001_leads.sql`): mã yêu cầu `WX-<năm>-<số>`, loại, dữ liệu form (JSON), thời điểm đồng ý, thời điểm đã chuyển sang sheet.
- Chuyển lead sang Apps Script (webhook có mã bí mật). Apps Script lỗi hoặc chưa cấu hình thì lead vẫn nằm trong MySQL, cột "đã chuyển" để trống để gửi lại sau.
- Cấu hình (MySQL, địa chỉ Apps Script, mã bí mật) nằm trong file ngoài `public_html`: `~/<tên miền>/wingx-config.php`, mỗi môi trường 1 file. Mẫu: `api/config.example.php`.
- Test: PHPUnit chạy trong CI (PHP 8.2 như hosting).

### Apps Script và sheet Leads (R5a)

- Code trong `apps-script/`, đẩy bằng clasp từ GitHub Actions. Ghi lead vào sheet "Leads".
- Kho: tính giá bằng `packages/pricing` (đóng gói vào Apps Script) với bảng giá đọc từ Sanity, soạn sẵn email báo giá. Ngoài bảng giá thì "Cần xem lại".
- Vận tải: trạng thái "Chờ báo giá".
- Staging dùng sheet thử, không bao giờ gửi email cho khách.

### R5b: dashboard duyệt và gửi báo giá (chờ Nhi duyệt mục này)

Mockup: artboard `Dashboard.dc.html` trong demo (danh sách lead bên trái, chi tiết + ô giá + email xem trước bên phải).

| # | Khối | Ghi chú |
| --- | --- | --- |
| 1 | Thanh trên: logo, "Duyệt báo giá", số lead theo trạng thái, email người đang dùng | Đếm từ sheet Leads |
| 2 | Danh sách lead: mã, trạng thái, công ty, tóm tắt, dịch vụ, thời gian từ lúc nhận | Mới nhất lên trên; lọc theo trạng thái |
| 3 | Chi tiết: "Khách điền" (tiếng Việt), ô đơn giá cho từng dòng (VND, chưa VAT), gợi ý giá dưới mỗi ô | Kho trong bảng giá: điền sẵn giá tính tự động. Gợi ý vận tải lấy từ Sanity, chưa có thì ẩn |
| 4 | "Email khách sẽ nhận": xem trước đúng email sẽ gửi, cập nhật khi sửa giá | Cùng mẫu với email nháp R5a, có thêm bản HTML (logo, đường kẻ cam) |
| 5 | Nút: Duyệt và gửi (khóa khi còn ô giá trống), Lưu nháp, Từ chối (bắt buộc ghi lý do, không gửi gì cho khách) | Gửi xong: trạng thái "Đã gửi", ghi người gửi và giờ gửi |

Quyết định:

- Dashboard là web app Apps Script thứ hai (`doGet`, HtmlService), chạy dưới tài khoản người mở. Chỉ email trong Script property `SALES_EMAILS` mở được; người khác thấy "Không có quyền". Sheet Leads chia sẻ quyền sửa cho đúng các email này.
- Gửi email: dashboard gọi `/api/send-quote.php` (POST, mã bí mật như R5a). PHP đăng nhập SMTP của hộp thư `info@wingx-logistics.vn` trên hosting (`mail.wingx-logistics.vn:465`, TLS) và gửi từ info@ (có DKIM/SPF sẵn). Trả lời của khách về info@.
- Hosting tắt `mail()` của PHP (`sendmail_path = /bin/true`: báo gửi được nhưng bỏ thư), nên không dùng `mail()`. Mật khẩu info@ nằm trong `wingx-config.php` (ô `smtp_pass`, ngoài thư mục web), Nhi tự dán; đổi mật khẩu info@ thì sửa cả ô này. Nhi duyệt ngày 18/12/2026.
- MySQL thêm `002_quote_sends.sql`: mã lead, người gửi, giờ gửi, tiêu đề, nội dung đã gửi. Gửi lại cùng mã lead bị chặn trừ khi bấm "Gửi lại" có xác nhận.
- Staging không bao giờ gửi cho khách: PHP đổi người nhận thành info@ và thêm "[STAGING]" vào tiêu đề.
- Email vận tải và All in one dùng cùng khung với email Kho (theo demo): lời mở đầu, Your request, Your quote, Next steps riêng cho từng loại.
- "Hạn trả lời" trong mockup chỉ hiện nội bộ: 2 giờ làm việc từ lúc nhận. Không hiện cho khách (quy tắc không cam kết thời gian phản hồi).
- Giá vận tải tham khảo: document `transportReferencePrices` trong Sanity (dịch vụ, tuyến hoặc khoảng cách, đơn vị, giá, người xác nhận, ngày). Chỉ là gợi ý cho sales, không bao giờ hiện trên web hay tự điền vào email.

### Xong khi (R5b)

- [ ] Email ngoài `SALES_EMAILS` mở dashboard thấy "Không có quyền", có test.
- [ ] Lead Kho trong bảng giá: mở là thấy giá điền sẵn, bấm gửi được ngay.
- [ ] Lead vận tải: nút gửi khóa tới khi điền đủ giá; email xem trước khớp email nhận được.
- [ ] Staging: bấm gửi thì email về info@ với tiêu đề "[STAGING]", sheet đổi "Đã gửi", MySQL có bản ghi.
- [ ] Từ chối: bắt buộc lý do, khách không nhận gì.

### Cần Nhi cung cấp

- R5a: tạo database MySQL + user trong cPanel (mật khẩu Nhi tự đặt, lưu Bitwarden); tài khoản Google cho Sheet và Apps Script, đăng nhập clasp 1 lần; mẫu email báo giá Kho (đã có: artboard Dashboard trong demo); VAT ghi "Prices exclude VAT, charged at the current rate", không cần số cụ thể.
- R5b: danh sách email Google của sales được mở dashboard (bắt buộc trước khi dùng thật); giá vận tải tham khảo (không bắt buộc: chưa có thì sales tự điền giá, dashboard không hiện gợi ý).

### Xong khi (R5a)

- [ ] 3 chế độ form giống mockup ở 1440px và 390px; gửi được cả khi tắt JavaScript.
- [ ] Bộ ca kiểm thử chung qua cả Vitest và PHPUnit; PHPUnit chạy trong CI.
- [x] Lead thử trên staging vào MySQL và sheet Leads; lead Kho có email nháp đúng giá.
- [ ] Bot (ô ẩn, gửi quá nhanh, quá 5 lần/giờ) bị chặn, có test.
- [ ] Playwright + axe cho `/quote/`.

## R7: ra mắt (xong 18/12/2026)

Ra mắt sớm nhất có thể. Web cũ wing-xpress.vn chưa từng ra mắt nên không chuyển hướng, không đụng tới. Giá kho thật và tiếng Việt cập nhật sau ra mắt; dashboard tạm chỉ cho info@ (chưa có sales).

### Bật ra mắt bằng 1 biến

- Variable `SITE_INDEXABLE` của environment production quyết định trạng thái web thật:
  - Trống: có mật khẩu, `noindex`, `robots.txt` chặn hết (như hiện nay).
  - `true`: không mật khẩu, cho index, `robots.txt` trỏ tới sitemap, chặn `/studio/` và `/api/`.
- Khối mật khẩu và `noindex` tách ra `hosting/prelaunch.htaccess`. `.htaccess` và `robots.txt` do `scripts/release-files.mjs` ghép theo môi trường và biến trên; không sửa tay ngày ra mắt.
- `sitemap.xml` sinh lúc build: 6 trang (không có Tracking) + các trang kho có trong Sanity.
- Bước kiểm tra sau tải lên chỉ gửi mật khẩu khi có secret `BASIC_AUTH`.

### Ngày ra mắt

1. GitHub → environment production: variable `SITE_INDEXABLE` = `true`; tạo tag `v1.0.0` → web thật mở.
2. Kiểm tra: không hỏi mật khẩu, không `noindex`, `robots.txt` và `sitemap.xml` đúng, gửi 1 lead thử.
3. Tắt Directory Privacy của `wingx-logistics.vn` trong cPanel, xóa secret `BASIC_AUTH` production.
4. Search Console (tài khoản info@): property `https://wingx-logistics.vn/`, xác minh bằng file `web/public/google….html` (không xóa file này), gửi sitemap; đặt link web trên Google Business, Facebook, LinkedIn, Zalo OA, chữ ký email.
5. Có sự cố: xóa `SITE_INDEXABLE`, chạy lại workflow deploy với tag cũ → web có mật khẩu lại.

### Gỡ wing-xpress.vn (Nhi yêu cầu 18/12/2026)

- Web cũ chưa từng ra mắt: mọi đường dẫn trên wing-xpress.vn chuyển 301 về `https://wingx-logistics.vn/` (chừa `/.well-known/` cho SSL).
- File `hosting/wing-xpress.htaccess`, đặt bằng workflow `old-site` (`off` / `restore`). Không xóa file web cũ; `.htaccess` cũ giữ thành `.htaccess.before-off`. DNS và email @wing-xpress.vn không đổi.
- Workflow tự kiểm tra sau khi đặt; sai thì tự trả lại.

### Xong khi (R7)

- [x] `release-files`: production chưa ra mắt có mật khẩu, `noindex`, `robots.txt` chặn hết; đã ra mắt thì không có hai thứ đó và `robots.txt` trỏ sitemap; staging không đổi. Có test.
- [x] `sitemap.xml` đúng danh sách trang, có test.
- [x] RUNBOOK có mục "Ngày ra mắt".
- [x] Web thật mở 18/12/2026 (v1.0.0). Lighthouse trang chủ: Performance 99, Accessibility 100, Best Practices 100; SEO kiểm tay (title, description, canonical, lang, robots, sitemap) vì Lighthouse không chạy được mục SEO.

### Cần Nhi sau ra mắt

- Giá kho thật trong Sanity; nội dung tiếng Việt; email Google của sales khi có.
- Search Console và link trên các kênh (bước 4).

## R8: sửa sau audit, Đợt 1 (Nhi duyệt 18/12/2026)

Nguồn: Claude Doc "Audit website WingX Logistics (18/12/2026)", các mục #3, #4, #5, #16. Làm trước khi đăng link web lên mạng xã hội. Đợt 2 đến 4 viết SPEC riêng sau.

### 1. Ảnh và chữ xem trước khi chia sẻ link (#4)

Hiện không trang nào có thẻ Open Graph: dán link vào Facebook, LinkedIn, Zalo chỉ ra dòng chữ trần.

- Mọi trang có: `og:title` (= tiêu đề trang), `og:description` (= mô tả trang), `og:url` (= canonical), `og:type` `website`, `og:site_name` `WingX Logistics`, `og:locale` `en_US`, `og:image` 1200×630 kèm `og:image:alt`, `twitter:card` `summary_large_image`. Khai báo một chỗ trong `web/src/lib/` và dùng lại cho mọi trang, không chép tay từng trang.
- Ảnh chung `web/public/og.png` (1200×630, dưới 300 KB): nền Midnight, logo bản reversed, câu "Your goods arrive. We handle the rest." và dòng "Warehousing and transport in Ho Chi Minh City and Dong Nai". Tối đa 1 Ghost X. Màu, font lấy từ `packages/ui/tokens.css` và gói hand-off; ảnh sinh bằng script từ SVG trong repo để sửa lại được, PNG commit kèm.
- Trang chi tiết kho: `og:image` là ảnh đầu tiên của kho trong Sanity, cắt 1200×630 qua URL ảnh Sanity; alt lấy alt ảnh trong Sanity. Kho chưa có ảnh thì dùng ảnh chung.
- Không đưa tên chủ kho vào ảnh, alt hay chữ xem trước.

### 2. Tiêu đề tab trang chủ (#16)

- Trang chủ: `Warehouse & transport in Ho Chi Minh City | WingX Logistics` (59 ký tự). Các trang khác giữ mẫu `<Tên trang> | WingX Logistics`.

### 3. Chữ trên thẻ giá trị không bị cắt (#5)

Hiện "Accountable", "Transparent" bị cắt ở màn 1024–1200px vì cỡ chữ cố định 31px.

- Cỡ chữ của từ giá trị co theo bề rộng thẻ (container query), tối đa 31px như hiện nay, tối thiểu 20px.
- Không từ nào tràn thẻ ở 375, 768, 1024, 1280, 1440px. Mặt sau thẻ giữ nguyên.

### 4. Trang Tracking nói đúng sự thật (#3)

Hiện trang mời "enter your number to see where your goods are" và có mục "What will tracking show me?", rồi báo mã thật (WX-2026-0001) là "not valid". Dòng gợi ý "8 digits" không khớp mã thật `WX-2026-0001`. Giữ quy tắc: không tra cứu, không gửi mã đi đâu. Đổi chữ và kết quả như sau (thay mục Tracking của R4, dòng 1–3):

| Chỗ | Chữ mới |
| --- | --- |
| Đoạn dưới tiêu đề | Online tracking is coming soon. Until then, your WingX coordinator tells you where your goods are. |
| Gợi ý định dạng (Transport) | Order numbers look like WX-2026-0142. Container numbers have 4 letters and 7 digits, like MSKU1234567. |
| Gợi ý định dạng (Warehouse) | Order numbers look like WX-2026-0142 and are on your confirmation email. |
| Mã đúng định dạng | Online tracking is not open yet. Email us with your number and your coordinator replies as soon as possible. Nút "Email about WX-2026-0001" mở thư tới info@ với tiêu đề có sẵn mã đó; kèm số hotline. |
| Mã sai định dạng | This does not look like an order or container number. Check it against your confirmation email. |
| Câu hỏi 1 | Giữ "What is an order or container number?", sửa ví dụ theo định dạng trên. |
| Câu hỏi 2 (thay "What will tracking show me?") | "How do I find out where my goods are?" — Email info@wingx-logistics.vn or call the hotline with your order number. Your coordinator replies as soon as possible. |

- Định dạng: mã đơn `WX-` + năm 4 số + `-` + số thứ tự từ 4 số (khớp `api/src/PdoLeadStore.php`), không phân biệt hoa thường; mã container 4 chữ + 7 số (ISO 6346, không kiểm số cuối).
- Email và hotline lấy từ Sanity "Thông tin chung", như chân trang.
- Mã chỉ dùng để chọn câu trả lời và điền vào tiêu đề thư trên máy khách; không gửi đi đâu. Tracking vẫn không vào sitemap.
- Không hứa mốc thời gian, không hứa "status updates by email" vì chưa có quy trình đó.

### Cách làm

- 3 PR: (a) Open Graph + tiêu đề trang chủ, (b) thẻ giá trị, (c) Tracking. Mỗi PR có test trước, cập nhật CHANGELOG. Sau khi gộp cả 3, tag `v1.1.0` đưa lên web thật.

### Xong khi (R8 Đợt 1)

- [x] Test: HTML của cả 13 trang (sitemap + Tracking) có đủ thẻ ở mục 1; `og:image` trả về 200, đúng 1200×630.
- [x] Test: trang chủ có tiêu đề mới.
- [x] Playwright: từ giá trị không tràn thẻ ở 5 bề rộng ở mục 3.
- [x] Unit test `tracking`: mã đơn, mã container, mã sai, chữ hoa thường; Playwright: nhập WX-2026-0001 thấy câu "not open yet" và nút email đúng tiêu đề.
- [x] Lighthouse không thấp hơn hiện nay ở trang chủ và Tracking.
  - 19/12/2026, web thật: trang chủ desktop 100 (lúc ra mắt 99), mobile 87–98 qua 3 lần đo (audit: 85–100); Tracking 100 cả mobile và desktop. Accessibility, Best Practices, SEO đều 100.
- [ ] Nhi dán link trang chủ và 1 trang kho vào Zalo hoặc Facebook, thấy ảnh và tiêu đề.

### Nhi đã chốt (18/12/2026)

- Ảnh chia sẻ chung: logo trên nền Midnight như mục 1.
- Chữ mới trang Tracking theo bảng mục 4.

## R8: sửa sau audit, Đợt 2: tăng số lead (Nhi duyệt 18/12/2026)

Nguồn: Claude Doc "Audit website WingX Logistics (18/12/2026)", các mục #1, #8, #15. Mục tiêu: khách đã chọn kho, diện tích, dịch vụ thì không phải nhập lại, và trên điện thoại luôn thấy nút báo giá.

### 1. Nút báo giá mang theo lựa chọn, form tự điền (#1)

Hiện mọi nút "Get a quote" trỏ tới `/quote/` trống. Form đã đọc sẵn `?service=` và `?warehouse=` nhưng chưa nút nào truyền vào.

| Nút | Link | Form điền sẵn |
| --- | --- | --- |
| Máy tính giá trang chủ ("Get the full quote by email") | `/quote/?service=warehouse&warehouse=<slug>&unit=m2&qty=<m²>&months=<tháng>` | Dịch vụ Warehouse, kho, "Rent by" m², diện tích, số tháng |
| "Get a quote for this warehouse" ở 6 trang kho | như trên, kho của trang; có máy tính giá thì kèm diện tích, số tháng đang nhập | như trên |
| Nút từng dịch vụ ở trang Transport ("Get a full container quote"…) | `/quote/?service=transport&tr=<FCL\|LCL\|FTL\|LTL>` | Dịch vụ Transport, tick sẵn loại vận tải |
| Nút từng dịch vụ ở trang All in one | `/quote/?service=all-in-one&tr=<mã>` | Dịch vụ All in one, tick sẵn loại vận tải |
| 3 thẻ gói ở /warehouse/ và /all-in-one/ | gói chỉ kho: `?service=warehouse`; gói có vận tải: `?service=all-in-one` | Dịch vụ tương ứng |
| Nút ở header, CTA cuối trang, trang lỗi | giữ `/quote/` trống | không |

- Một hàm dựng link và một hàm đọc link, dùng chung (`web/src/lib/quote-link.ts`), có unit test.
- Form chỉ điền giá trị hợp lệ theo đúng luật của `packages/quote` (kho có trong danh sách, diện tích số nguyên 1 đến 1,000,000, tháng 1 đến 120, mã vận tải là dịch vụ đang mở). Giá trị sai thì bỏ qua, không báo lỗi.
- Diện tích, số tháng chỉ truyền khi máy tính giá đang hợp lệ (mục 2). Dịch vụ "soon" (Last mile, Express) không truyền `tr`, giữ như hiện nay.
- Khách vẫn sửa được mọi ô. Link chỉ chứa lựa chọn dịch vụ, không có thông tin cá nhân.

### 2. Máy tính giá báo đúng lỗi (#8)

Hiện: số tháng 0 lại báo "Under 50 m²?"; 99,999,999 m² ra giá 15,399,999,846,000 VND; 50.5 m² báo "For 50.5 m² we quote by email".

| Trường hợp | Hiện chữ |
| --- | --- |
| Diện tích trống, 0, âm hoặc số lẻ | Dưới ô diện tích: "Enter a whole number of m², like 200." Không hiện giá. |
| Số tháng trống, 0, số lẻ hoặc trên 120 | Dưới ô số tháng: "Enter 1 to 120 months." Không hiện giá. |
| Dưới bậc nhỏ nhất (hiện 50 m²) | Giữ "Under 50 m²? We quote by email." |
| Trên mức trần | "For more than <trần> m² at <tên kho>, we quote by email." |
| Hàng nguy hiểm | Giữ nguyên câu hiện có. |

- Mức trần: diện tích trống của kho trong Sanity (`availableArea`, chỉ khi có ngày kiểm tra `availableAreaAsOf`, giống cách trang kho đang hiện); kho chưa có thì 1,000,000 m² như form.
- Luật nằm trong `packages/pricing` (thêm lý do `invalid-area`, `invalid-months`, `above-max-area`), Apps Script dùng chung. Ô lỗi có `aria-invalid` và câu lỗi gắn `aria-describedby`, như form báo giá.
- Áp dụng cho máy tính giá trang chủ và 6 trang kho.

### 3. Trang kho trên điện thoại: nút báo giá luôn thấy (#15)

Hiện ở 375px, 6 nút chọn kho chiếm khoảng 230px trước tên kho; máy tính giá ở khoảng 920px; không có nút báo giá nào luôn hiện.

- Dưới 768px: 6 nút chọn kho thành một hàng cuộn ngang (kho đang xem cuộn vào giữa), cao tối đa 48px. Desktop giữ nguyên.
- Dưới 768px: thanh dính đáy màn hình, nền trắng đặc (không phải glass), có tên kho và nút "Get a quote" (link như mục 1). Thanh ẩn khi nút báo giá trong trang đang hiện trên màn hình, để không có 2 nút giống nhau cùng lúc. Có chừa chỗ đáy trang để thanh không che chân trang.
- Chỉ ở 6 trang kho. Trang khác giữ như hiện nay.

### Cách làm

- 3 PR: (a) máy tính giá báo lỗi đúng, (b) link báo giá và form tự điền, (c) trang kho trên điện thoại. Mỗi PR có test trước, cập nhật CHANGELOG. Gộp cả 3 thì tag `v1.2.0`.
- Không cần dữ liệu mới trong Sanity; Nhi không phải nhập gì.

### Xong khi (R8 Đợt 2)

- [x] Unit test `packages/pricing`: diện tích 0, âm, số lẻ; tháng 0, số lẻ, 121; trên mức trần; dưới bậc nhỏ nhất.
- [x] Unit test `quote-link`: dựng link, đọc link, bỏ qua giá trị sai.
- [x] Playwright: chọn ST3, 300 m², 12 tháng ở trang chủ, bấm nút, form có sẵn Warehouse, ST3, 300, 12. Tương tự 1 trang kho và nút Full container ở trang Transport.
- [x] Playwright: số tháng 0 báo đúng ô, không hiện "Under 50 m²".
- [x] Playwright 390px: trang kho, hàng chọn kho cao tối đa 48px; thanh báo giá hiện khi cuộn qua nút trong trang, ẩn khi nút trong trang hiện lại; không che chân trang.
- [x] Không lỗi axe serious hoặc critical ở trang chủ, trang kho, /quote/.
- [x] Lighthouse mobile không thấp hơn ngày 18/12/2026 (trang chủ 88/96/100/100, Tracking 100). Sau v1.2.0: trang chủ 100/96/100/100, Song Than 3 94/100/100/100, /quote/ 100.

### Nhi đã chốt (18/12/2026)

- Mức trần máy tính giá: theo diện tích trống của từng kho, như mục 2.
- Thanh báo giá dính đáy: chỉ 6 trang kho, như mục 3.

## R8: favicon nền trong suốt (Nhi yêu cầu 18/12/2026)

- `favicon.svg` lấy từ gói hand-off, bỏ ô nền trắng (`npm run sync:design`); `favicon.ico` (16, 32, 48 px) dựng lại từ đó bằng `scripts/favicon-ico.mjs`. Icon iPhone (`apple-touch-icon.png`) giữ nền trắng vì iOS tô đen phần trong suốt.
- Xong khi: unit test kiểm `favicon.svg` = bản hand-off bỏ nền trắng và `favicon.ico` có 3 cỡ PNG.

## R8: thẻ giá trị chung một dải nền (Nhi yêu cầu 18/12/2026)

- 4 thẻ giá trị ở trang chủ dùng chung một dải nền gradient trải từ thẻ 1 tới thẻ 4 (thay cho nền riêng từng thẻ, nhìn thành từng cặp). Mỗi thẻ là một khung nhìn vào đúng phần nền của nó. Lưới 2×2 trên điện thoại: nền chung 2×2.
- Màu giữ nguyên bộ cũ (cam, peach, periwinkle, tint). Mặt sau thẻ không đổi.
- Xong khi: Playwright kiểm 4 thẻ cùng kích thước nền và lệch đúng vị trí; ảnh chụp 1440 và 390px.

## R8: chân trang, liên hệ có icon (Nhi chọn hướng A, 18/12/2026)

Nhi yêu cầu: email, hotline, LinkedIn, Facebook ở chân trang có icon và trình bày rõ hơn. Bộ icon thương hiệu chỉ có hotline.

- Mỗi mục là một nút viền mảnh trên nền tối: icon 20px bên trái, chữ bên phải. Icon lấy màu chữ (giống quy tắc utility icon), sáng lên khi rê chuột hoặc focus.
- Hotline: `wingx-hotline-white.svg` của bộ thương hiệu, chép nguyên file.
- Email: vẽ theo kiểu utility của bộ (một nét, dày 1.75 ở 24px, đầu tròn). Khi designer có icon email chính thức thì thay file.
- LinkedIn, Facebook: logo chính thức của từng hãng, bản đơn sắc, không đổi hình.
- File icon nằm trong `web/public/icons/`; chữ và link vẫn lấy từ Sanity như hiện nay. Mục nào trống trong Sanity thì không hiện.
- Không đổi phần thông tin pháp nhân bên trái.

### Xong khi

- [x] Playwright: chân trang có 4 nút liên hệ, mỗi nút có icon và tên đọc được; link đúng mailto, tel, LinkedIn, Facebook.
- [x] Không lỗi axe serious hoặc critical; ảnh chụp 1440 và 375px.

## R8: sửa sau audit, Đợt 3: nội dung và pháp lý (Nhi duyệt 18/12/2026)

Nguồn: Claude Doc "Audit website WingX Logistics (18/12/2026)", các mục #2, #6, #7, #11, #12, #13. Mục tiêu: mọi con số trên web đúng và có ngày, khách biết dữ liệu của họ được dùng thế nào, chữ thống nhất giữa các trang.

### 1. Giá kho: nói rõ là giá tham khảo (#2)

Hiện bảng giá trong Sanity là bản tạm Nhi đưa (đã xác nhận để web hiện máy tính giá). Trang chủ ghi "reference price", 6 trang kho chỉ ghi "per month, excl. VAT".

- 6 trang kho ghi giống trang chủ: "per month, reference price, excl. VAT". Đoạn dưới máy tính giá trang kho thêm câu "Your final price comes in your quote." như trang chủ.
- Khi có giá thật: Nhi sửa bảng giá trong Sanity Studio, không cần sửa code. Muốn tạm ẩn máy tính giá: bỏ ngày xác nhận của bảng giá trong Sanity (web tự ẩn, chỉ còn nút báo giá), ghi cách làm vào RUNBOOK.

### 2. Diện tích trống có ngày kiểm tra (#6)

Hiện web hiện "1,000 m²" (chỉ khi Sanity có ngày kiểm tra) nhưng không in ngày ra. Trang chủ hứa "free space with the date we checked it".

- Trang kho, ô "Space available": `1,000 m²` và dòng nhỏ "Checked 18 Dec 2026" (ngày lấy từ `availableAreaAsOf`), thay cho dòng "or sized to your needs" hiện nay; câu "or sized to your needs" chuyển xuống sau ngày.
- Trang /warehouse/, đoạn đầu: "… each with about 1,000 m² free (checked 18 Dec 2026), or sized to your needs." Kho có ngày khác nhau thì bỏ vế diện tích như hiện nay.
- Ngày hiện dạng "18 Dec 2026" (web tiếng Anh). Ngày cũ hơn 60 ngày thì ẩn con số và ngày, để không hiện số cũ; Nhi cập nhật trong Sanity.

### 3. Trang Privacy policy (#7)

Hiện form có ô đồng ý lưu thông tin nhưng không có trang nào giải thích. Nghị định 13/2023/NĐ-CP yêu cầu thông báo việc xử lý dữ liệu cá nhân.

- Trang mới `/privacy/` (tiếng Anh, có trong sitemap), nội dung lấy từ Sanity (document "Privacy policy", có ngày cập nhật) để Nhi hoặc người tư vấn sửa không cần code. Bản đầu do Claude soạn theo đúng cách web đang chạy:
  - Ai xử lý: pháp nhân trong "Thông tin chung" (tên công ty, mã số thuế, địa chỉ), email info@.
  - Thu gì: thông tin trong form báo giá (tên, công ty, bộ phận, điện thoại, email, nhu cầu), thời điểm đồng ý, trình duyệt, địa chỉ IP dạng băm (chỉ để chặn gửi quá nhiều).
  - Để làm gì: gửi báo giá và liên hệ về yêu cầu đó. Không bán, không dùng quảng cáo.
  - Lưu ở đâu: máy chủ web của WingX, Google Sheet và hộp thư của WingX.
  - Lưu bao lâu: xem mục "Nhi cần chốt".
  - Quyền của khách: xem, sửa, xóa, rút lại đồng ý bằng email info@; WingX trả lời as soon as possible.
  - Web không dùng cookie theo dõi, không có công cụ phân tích hay quảng cáo.
- Ô đồng ý ở /quote/ thêm link "Privacy policy", mở tab mới để khách không mất phần đã nhập. Chân trang có link (mục 4).
- Trang chỉ đưa lên web thật sau khi Nhi (hoặc người tư vấn Nhi chọn) đọc và duyệt nội dung trên staging.
- Lưu bao lâu thì xóa thật: lệnh hằng ngày trên máy chủ xóa lead quá hạn trong MySQL (`leads`, `quote_sends`) và lượt gửi (`lead_attempts`) quá 1 ngày; Apps Script xóa dòng quá hạn trong sheet Leads hằng tuần. Có test và ghi vào RUNBOOK.

### 4. Chân trang có link điều hướng (#11)

- Thêm một hàng link: Warehouse, Transport, All in one, About, Tracking, Get a quote, Privacy policy. Link lấy từ `routes` (một nguồn với menu).
- Trên điện thoại xếp 2 cột. Giữ nguyên khối pháp nhân và 4 nút liên hệ.

### 5. Tên 3 gói thống nhất, bỏ "MOST CHOSEN" (#12)

Hiện /warehouse/ ghi "Storage only / Storage + transport / One-stop", /all-in-one/ ghi "Warehouse only / Warehouse + transport / All in one". Nhãn "MOST CHOSEN" là khẳng định chưa có số liệu.

- Cả hai trang dùng: "Warehouse only", "Warehouse + transport", "All in one" (trùng tên dịch vụ trong form báo giá). Khai báo gói một lần, hai trang dùng chung.
- Bỏ "MOST CHOSEN": cả 3 thẻ ghi "PLAN", không thẻ nào nổi bật hơn.

### 6. Trang Tracking không hứa bảng giá không có (#13)

Hiện thẻ "Prices and quotes" ở trang Tracking ghi "Warehouse rates for all 6 warehouses … in one place" và trỏ về /warehouse/, nơi không có giá. Cả 6 kho dùng chung một bảng giá, nên ghi giá lên từng thẻ kho sẽ ra 6 con số giống nhau.

- Sửa thẻ: tiêu đề "Prices and quotes", chữ "Pick a warehouse to see a reference price for your space, or ask us for a full quote.", nút "Estimate a price" trỏ tới máy tính giá trang chủ (`/#estimate`). Không có bảng giá đã xác nhận thì nút trỏ /quote/.

### Cách làm

- 5 PR: (a) giá tham khảo + ngày diện tích trống, (b) tên gói + thẻ Tracking, (c) chân trang có link, (d) trang Privacy (Sanity + trang + link ở form), (e) xóa dữ liệu quá hạn. Mỗi PR có test trước, cập nhật CHANGELOG.
- (a), (b), (c) lên web thật ngay khi gộp (tag `v1.3.0`). (d), (e) lên staging trước, lên web thật khi Nhi duyệt nội dung Privacy (tag `v1.4.0`).

### Xong khi (R8 Đợt 3)

- [x] Unit test: định dạng ngày "18 Dec 2026"; ẩn diện tích khi ngày quá 60 ngày.
- [x] Playwright: trang kho thấy "reference price" và "Checked …"; /warehouse/ và /all-in-one/ cùng 3 tên gói, không còn "MOST CHOSEN".
- [x] Playwright: chân trang có 6 link đúng (Privacy thêm cùng trang Privacy); thẻ Tracking trỏ đúng chỗ.
- [x] Playwright: /privacy/ có đủ các mục; ô đồng ý ở /quote/ có link Privacy; bản nháp không vào sitemap, bản đã duyệt có (unit test).
- [x] Test xóa dữ liệu quá hạn (PHPUnit cho MySQL, unit cho Apps Script); chạy thử trên staging (deploy 18/12/2026: cron có, purge.php chạy được). Trigger hằng tuần của sheet: Nhi tạo theo RUNBOOK.
- [ ] Nhi hoặc người tư vấn duyệt nội dung Privacy trên staging.

### Nhi đã chốt (18/12/2026)

- Giữ máy tính giá với giá tạm, ghi "reference price" (mục 1).
- Diện tích trống tự ẩn khi ngày kiểm tra quá 60 ngày (mục 2).
- Lưu dữ liệu khách 24 tháng từ lần liên hệ cuối rồi xóa; khách đã ký hợp đồng thì theo hợp đồng, ngoài web (mục 3).
- Cả 3 thẻ gói ghi "PLAN", bỏ "MOST CHOSEN" (mục 5).
- Người duyệt nội dung Privacy: chưa chốt; trang chỉ lên web thật khi có người duyệt (mục 3).

## R8: sửa sau audit, Đợt 4: hoàn thiện (đã duyệt 18/12/2026)

Nguồn: Claude Doc "Audit website WingX Logistics (18/12/2026)", các mục #9, #10, #14, #17 đến #24. Không mục nào chặn khách; mục tiêu là web trông xong và dễ dùng hơn.

### 1. Hiệu ứng hiện chữ không làm mờ tiêu đề (#9)

Hiện tiêu đề mờ (blur 12px) và nhạt dần theo thanh cuộn, nên lúc chưa cuộn đủ xa chữ bị nhòe; Lighthouse báo thiếu tương phản ở Warehouse, Transport, About.

- Bỏ blur ở tiêu đề. Chữ chỉ trượt lên và hiện hẳn trong khoảng ngắn khi khối vừa vào màn hình, chạy một lần, không chạy ngược khi cuộn lên.
- Giữ cách tắt hiệu ứng khi máy đặt "giảm chuyển động".
- Xong khi Lighthouse không còn báo tương phản ở 3 trang trên.
- ~~Tiêu đề khối (H2) trượt lên kèm vệt sáng cam chạy ngang tiêu đề khi khối vào màn hình.~~ **Đã bỏ (20/12/2026, Nhi):** "Cái tính năng hiệu ứng line màu cam chạy ngang tiêu đề khi lướt á bỏ nhé, k hợp". Tiêu đề khối đứng yên, không vệt cam, không trượt lên, ở cả bản Việt và bản Anh; phần tử lưới trong khối vẫn hiện lần lượt như cũ. Playwright kiểm tiêu đề khối ở Trang chủ, Kho, Giới thiệu (hai ngôn ngữ) không có `::before`/`::after` và không có animation sau khi cuộn.

### 2. Trang 404 theo giao diện web (#10)

- Tiêu đề "We can't find that page.", một câu ngắn, 3 nút: Home, View warehouses, Get a quote. Có đầu trang và chân trang như mọi trang.
- Tiêu đề tab "Page not found | WingX Logistics", không index. Hosting trả đúng mã 404 (`.htaccess` đã trỏ ErrorDocument tới `/404.html`).

### 3. Dải ảnh "Walk through every warehouse" có nút mũi tên (#14)

- Desktop (chuột): 2 nút trái/phải cạnh tiêu đề dải, cuộn mỗi lần một ảnh, tự mờ ở đầu và cuối dải. Màn cảm ứng giữ vuốt như hiện nay.
- Chữ gợi ý đổi thành "6 WAREHOUSES" khi có nút (bỏ "SCROLL SIDEWAYS" trên desktop).

### 4. Menu mobile (#17) và menu "Our services" (#22)

- Mobile: chạm ra ngoài hoặc bấm Esc thì đóng; chữ "Menu" đổi thành "Close" khi mở; thêm mục "Home" đầu danh sách.
- Desktop: nút "Our services" báo trạng thái mở/đóng cho trình đọc màn hình (`aria-expanded`), Esc đóng và trả focus về nút.

### 5. Thẻ giá trị: gợi ý lật, thấp hơn trên mobile (#18)

- ~~Dòng nhỏ dưới khối: "Tap a card to see the proof" (mobile) / "Click a card to see the proof" (desktop).~~ Bỏ cả dòng ở hai ngôn ngữ (Nhi duyệt 20/12/2026).
- Mobile: thẻ thấp hơn (khoảng 1/3 màn hình thay vì gần 1/2), giữ nền chung một dải (v1.2.2). Điện thoại (dưới 600px) xếp 1 cột, vì ở 2 cột mặt sau cần tới 448px mới đủ chữ; tablet giữ 2×2.

### 6. Phần đầu trang Transport có hình bên phải (#19)

- Thẻ tóm tắt 4 kiểu vận chuyển (FCL, LCL, FTL, LTL), mỗi dòng một icon trong bộ handoff và một câu, cùng kiểu thẻ ở trang All in one. Không vẽ hình mới, không ảnh mẫu.
- Tối đa 1 thẻ glass mỗi màn hình: thẻ này dùng nền thường nếu màn đã có glass.

### 7. Ô chọn kho dễ đọc (#20)

- Máy tính giá trang chủ và form báo giá: bỏ mã nội bộ ("AS", "ST3"), ghi "Song Than 3 (Di An)" theo tên kho và khu vực ngắn trong Sanity. Không bị cắt chữ ở 375px.

### 8. Trang About không hứa gặp người khi chưa có người (#21)

- Chưa có tên và ảnh thật: đổi tiêu đề khối thành câu không hứa mặt người, ví dụ "Talk to us directly.", giữ email và hotline.
- Khi Nhi gửi tên, vai trò, ảnh (người trong ảnh đồng ý đăng): thêm khối người trong Sanity (document mới "Thành viên"), có thì hiện, không có thì ẩn. Không dùng ảnh mẫu.

### 9. Tốc độ trên mobile (#23)

- Ảnh đầu trang kho: trên mobile tải bản rộng 640px thay vì bản lớn (hiện LCP 3.6 s).
- /quote/ và /warehouse/: chỉ tải phần JavaScript của form/bộ lọc khi cần, mục tiêu Lighthouse mobile Performance từ 90 trở lên, TBT dưới 200 ms.

### 10. Form báo giá: các ô cùng hàng thẳng nhau khi báo lỗi (#24)

- Ô "Rent by" và "Area" (và các cặp ô khác) căn theo cạnh trên; dòng báo lỗi không đẩy ô bên cạnh.

### Cách làm

- 5 PR: (a) hiệu ứng chữ + 404, (b) menu + dải ảnh có nút, (c) thẻ giá trị + ô chọn kho + căn form, (d) Transport + About, (e) tốc độ mobile. Mỗi PR có test trước, cập nhật CHANGELOG, ảnh chụp 1440 và 390.
- Lên web thật một lần khi xong cả 5 (tag `v1.5.0`; `v1.4.0` để dành cho trang Privacy khi được duyệt).

### Xong khi (R8 Đợt 4)

- [x] Playwright: tiêu đề không còn `filter: blur` ở trạng thái cuối; axe và Lighthouse không báo tương phản ở Warehouse, Transport, About.
- [x] Playwright: đường dẫn sai trả 404, có 3 nút đúng; tiêu đề tab đúng.
- [x] Playwright: nút mũi tên cuộn dải ảnh trên desktop; menu mobile đóng khi chạm ngoài và Esc, có Home, chữ đổi Close; "Our services" có aria-expanded đúng.
- [x] Playwright: thẻ giá trị có dòng gợi ý; ô chọn kho không có mã nội bộ; form căn hàng khi báo lỗi (ảnh chụp).
- [x] Trang Transport có thẻ tóm tắt bên phải trên desktop; About không còn "the team behind" khi chưa có người.
- [ ] Lighthouse mobile: trang kho LCP dưới 2.5 s; /quote/ và /warehouse/ Performance từ 90.
  - 18/12/2026: /quote/ và /warehouse/ đạt 100 (TBT 0 ms) trên web thật, không cần tách JS. Trang kho: ảnh 640px + preconnect, Performance 96–97, LCP còn khoảng 2.7 s (Lighthouse giả lập mạng chậm; ảnh tải chung băng thông với khoảng 174 KB JS của React/Next). Xuống dưới 2.5 s cần bớt JS trang kho, để thành việc riêng nếu Nhi muốn.

### Nhi đã chốt (18/12/2026)

Nhi duyệt theo đề xuất:

- About: "Talk to us directly." cho tới khi có người thật; khối Thành viên làm sau khi Nhi gửi tên, ảnh.
- Ô chọn kho: tên quận/thành phố cũ quen gọi, ví dụ "Song Than 3 (Di An)".
- Transport: thẻ tóm tắt FCL/LCL/FTL/LTL với icon handoff.

### Câu hỏi đã hỏi Nhi

- Câu thay cho "Talk to the team behind WingX." khi chưa có người thật (đề xuất "Talk to us directly."), và có muốn thêm tên, ảnh coordinator sau này không.
- Khu vực ngắn trong ô chọn kho: dùng tên quận/thành phố cũ quen gọi (đề xuất, ví dụ "Di An", "Long Duc") hay tên phường mới sau sáp nhập.
- Thẻ tóm tắt bên phải trang Transport (đề xuất) hay ảnh xe/container thật nếu WingX có ảnh.


## R9: Blog (Nhi duyệt 18/12/2026)

Mục này thêm vào SPEC.md của repo wingx-web.

Ảnh mẫu đã duyệt lưu trong `docs/r9/` (B2-gradient-sidebar-don-gian, T2-v6-english).

### Mục tiêu

Mỗi ngày có 1 bài blog. Blog đăng bằng tiếng Anh, giọng tự nhiên và thân thiện (Nhi chốt 18/12/2026). Bản tiếng Việt của mỗi bài được lưu sẵn, sẽ đưa lên khi web có tiếng Việt. Bài được soạn và Nhi duyệt trong thread kế hoạch nội dung, rồi đưa lên web. Mỗi bài viết sâu hơn một chủ đề đã đăng trên mạng xã hội, có từ 3 đến 5 nguồn thật.

### Trang

| Trang | Đường dẫn | Mẫu đã duyệt |
| --- | --- | --- |
| Danh sách bài | /blog/ | B2-gradient-sidebar-don-gian.png |
| Bài theo chủ đề | /blog/topic/[slug]/ | B2, lọc theo chủ đề |
| Chi tiết bài | /blog/[slug]/ | T2-v6-english.png |

Khi web có tiếng Việt: bản tiếng Việt ở /vi/blog/, làm trong Round tiếng Việt, không thuộc R9.

Menu chính thêm mục "Blog". Chân trang thêm link "Blog".

Bài đầu tiên: "HCMC warehouses are 99.1% full: how to make sure you have space this Tet" (bản Việt: "Kho TP.HCM đã kín 99,1%: chuẩn bị gì để Tết này không lo thiếu chỗ").

### Nội dung trong Sanity: loại "Bài viết" (post)

Ô nào có dấu * là bắt buộc. Thiếu ô bắt buộc thì Studio không cho Publish.

- Ngôn ngữ* (en hoặc vi) và liên kết tới bản dịch. R9 chỉ dựng trang cho bài en; bài vi nằm trong Studio, chưa hiện trên web.
- Tiêu đề*, slug*, mô tả ngắn* (tối đa 160 ký tự, dùng cho SEO), ngày đăng*.
- Chủ đề*, chọn 1 trong các pillar: Market news, Our warehouses, Why WingX, Glossary, By industry, Costs and tips (tên tiếng Việt lưu kèm cho sau này).
- Sườn bài*, chọn 1 trong 5 sườn. Ô này chỉ dùng nội bộ, không hiện trên web.
- Ảnh bìa*, kèm mô tả ảnh (alt)* và nguồn ảnh*.
- Nội dung*, gồm các khối:
  - Đoạn văn, tiêu đề mục (H2, H3), danh sách.
  - Hình: ảnh, alt*, chú thích*, nguồn*. Biểu đồ cũng đưa vào dạng hình, nguồn ghi bên dưới.
  - Trích dẫn, kèm tên người hoặc tổ chức được trích*.
  - Khung ghi chú.
- Nguồn*: từ 3 đến 5 mục. Mỗi mục có tên bài, đơn vị đăng, ngày đăng và link nếu có.
- Bài nên đọc: chọn tay, tối đa 3 bài, hiện ở cột phải mục "Recommended". Ô này thay cho "Đọc nhiều" trong mẫu B2, vì web chưa có số lượt xem để xếp hạng thật.

### Hành vi

- Thời gian đọc tính tự động từ số chữ.
- Mục lục bên trái lấy tự động từ các tiêu đề H2.
- Ô tìm kiếm lọc theo tiêu đề và mô tả ngay trên trang. Nếu trình duyệt tắt JavaScript, trang vẫn hiện đủ danh sách bài.
- Mục "Bài liên quan" hiện 3 bài cùng chủ đề, mới nhất trước.
- Khung "Cần kho hoặc xe cho lô hàng tới?" dẫn tới /quote/.
- SEO: mỗi bài có title, description, canonical và schema Article. Ảnh chia sẻ là ảnh bìa. Mọi bài đều có trong sitemap.xml.
- Đăng bài:
  - Bấm Publish trong Studio thì web tự dựng lại, qua webhook Sanity gọi workflow deploy.
  - Mỗi ngày 6:00 còn có thêm một lần dựng lại dự phòng.

### Quy tắc nội dung

- Mọi số liệu có nguồn trong bài. Không có nguồn thì không đưa số đó vào bài.
- Không nêu tên chủ kho.
- Không nói WingX sở hữu kho.
- Không hứa thời gian phản hồi.
- Không dùng từ "rẻ nhất".
- Ảnh ngoài chỉ dùng loại có giấy phép tự do, ghi tác giả và giấy phép bên dưới ảnh.
- Không dùng ảnh người do AI tạo.
- Giọng văn: thân thiện, nói chuyện với người đọc ("you"), câu ngắn, theo bản T2-v6. Bản Việt theo T2-v5.
- Tên địa danh viết không dấu trong bản tiếng Anh (HCMC, Dong Nai, Tay Ninh), số theo kiểu Anh (99.1%, VND 124,200).

### Nhi đã chốt (18/12/2026)

- 5 sườn bài (Claude Doc "WingX Blog: 5 sườn bài viết"): 1. Tin nhanh (kim tự tháp ngược), 2. Câu chuyện mở đầu (công thức Wall Street Journal), 3. Giải thích (hỏi gì đáp nấy), 4. Bài số liệu (một con số dẫn dắt), 5. Hướng dẫn (vấn đề, các bước, việc cần làm).
- Đăng bài lên web thật: workflow `content-rebuild` nhận webhook Sanity (`repository_dispatch`) và lịch 6:00 giờ Việt Nam, rồi gọi workflow deploy cho tag phát hành mới nhất (nội dung Sanity mới, code không đổi) và cho staging. Không đổi cài đặt bảo mật của environment production. Token GitHub cho webhook do Nhi tạo (chỉ repo wingx-web, Contents đọc và ghi) và dán vào Sanity.
- Nguồn: tên bài và đơn vị đăng bắt buộc; ngày đăng và link điền nếu có (một số nguồn như trang hướng dẫn không ghi ngày).
- Mục "Recommended" ở cột phải /blog/ và trang chủ đề: lấy các bài gợi ý (ô Bài nên đọc) của bài mới nhất, bỏ chính bài đó (cách A). Không có bài gợi ý thì ẩn khối.
- Menu chính: "Blog" đặt sau Tracking, trước About us.
- Phần đầu /blog/: tiêu đề "Real numbers and hands-on tips on warehousing and transport.", ô tìm kiếm "Search posts, e.g. container storage fees".
- Mặc định Claude đề xuất, Nhi không đổi: slug chủ đề market-news, our-warehouses, why-wingx, glossary, by-industry, costs-and-tips; tên tiếng Việt theo mẫu B2; thời gian đọc 200 chữ/phút; chủ đề chưa có bài thì ẩn; mục Blog chỉ hiện khi có ít nhất 1 bài tiếng Anh.

### Xong khi (R9)

- [x] Loại post có kiểm tra ô bắt buộc trong Studio, có test.
- [x] /blog/, trang chủ đề và trang bài khớp mẫu ở cả 1440px và 390px (xem trên web thật 19/12/2026).
- [x] Hàm tính mục lục, thời gian đọc và bài liên quan có test unit.
- [x] Playwright + axe cho trang danh sách và trang bài, không có lỗi mức serious.
- [x] Sitemap có các bài, có test.
- [x] Publish trong Studio thì trong vòng 5 phút bài lên web thật (19/12/2026: webhook gọi content-rebuild, bài lên sau khoảng 2 phút).
- [x] Bài đầu tiên đã lên web (bản Anh), bản Việt đã lưu trong Studio.

## R9b: đăng bài tự động sau khi Nhi duyệt (Nhi duyệt 18/12/2026)

### Mục tiêu

Nhi duyệt bài ngay trong phiên nội dung (Claude Code, thư mục WINGX). Phiên đó chạy một lệnh, bài lên web thật trong vòng 5 phút. Nhi không phải mở Studio để chép bài. Studio vẫn là nơi sửa bài sau khi đã đăng.

### Luồng

1. Phiên nội dung soạn bài vào một thư mục riêng cho mỗi bài, **nằm ngoài repo** (repo công khai, chỉ chứa code và 1 bài mẫu cho test). Thư mục đề xuất: `WINGX/blog/<slug>/`.
2. Phiên nội dung chạy `npm run post:check -- <thư mục>`. Lệnh chỉ kiểm tra, không ghi gì lên Sanity. Có lỗi thì sửa bài rồi chạy lại.
3. Phiên nội dung cho Nhi xem bài và kết quả kiểm tra. Nhi trả lời "Duyệt" trong chat.
4. Chỉ sau câu "Duyệt" đó, phiên nội dung chạy `npm run post:publish -- <thư mục>`:
   - Kiểm tra lại toàn bộ như bước 2. Có lỗi thì dừng, không ghi gì.
   - Tải ảnh lên Sanity.
   - Ghi cả bài tiếng Anh và bài tiếng Việt ở trạng thái đã Publish, hai bài liên kết bản dịch với nhau.
   - Webhook Sanity đã cài tự dựng lại web thật và staging.
5. Lệnh in ra link bài trên web thật. Khoảng 2 phút sau, phiên nội dung mở link kiểm tra bài đã lên rồi báo Nhi.

### Thư mục một bài

- `post.md`: phần đầu (front matter) chứa các ô của bài, phần thân là nội dung bài tiếng Anh.
- `post.vi.md`: tương tự cho bản tiếng Việt. Slug, chủ đề, sườn bài và ngày đăng lấy từ bản Anh.
- Ảnh: file .jpg, .png hoặc .webp nằm trong cùng thư mục, gọi bằng tên file.

Phần đầu dùng đúng tên ô trong schema post: `title`, `slug`, `description`, `publishedAt`, `topic`, `outline`, `coverImage` (file, `alt`, `credit`), `sources` (mỗi mục `title`, `publisher`, `date`, `url`), `recommended` (danh sách slug bài đã đăng).

Phần thân là Markdown giới hạn: đoạn văn, `##` (H2), `###` (H3), danh sách gạch đầu dòng hoặc đánh số, **đậm**, *nghiêng*, link. Ba khối riêng viết theo cú pháp `:::`:

```text
::: figure file=chart.png
alt: ...
caption: ...
credit: ...
:::

::: quote
text: ...
attribution: ...
:::

::: callout
title: ... (không bắt buộc)
text: ...
:::
```

Cú pháp nào ngoài danh sách trên (bảng, ảnh Markdown, HTML, H1, H4) thì lệnh báo lỗi, không tự bỏ qua.

### Lệnh kiểm tra những gì

Mọi luật trong schema post (Studio chỉ kiểm tra khi bấm Publish trong Studio, còn ghi qua API thì Sanity nhận cả bài thiếu ô). Luật lấy từ một chỗ duy nhất trong `packages/blog`, Studio và lệnh dùng chung:

- Đủ ô bắt buộc ở cả hai bản. Mô tả tối đa 160 ký tự. 3 đến 5 nguồn, mỗi nguồn có tên bài và đơn vị đăng.
- Chủ đề và sườn bài nằm trong danh sách đã chốt. Slug đúng dạng chữ thường và gạch nối.
- Ảnh bìa và mọi hình có alt, nguồn ảnh. Hình có chú thích. File ảnh tồn tại, tối đa 5 MB; ảnh bìa rộng ít nhất 1200 px.
- Bài nên đọc: tối đa 3, là slug bài tiếng Anh đã có trên Sanity, không trỏ về chính bài.
- Quy tắc nội dung tự kiểm tra được: không có "cheapest"/"rẻ nhất"; không có tên chủ kho (danh sách đọc từ `WINGX/.blog-banned-names.txt`, ngoài repo).
- Slug chưa dùng cho bài khác. Nếu slug đã có thì chỉ ghi đè khi chạy kèm `--update` (sửa bài đã đăng).

Luật không tự kiểm tra được (số liệu có nguồn, giọng văn, ảnh không phải người do AI tạo) vẫn do phiên nội dung tự rà và Nhi duyệt.

### Cách ghi lên Sanity

- Theo cách nhập dữ liệu đang dùng trong RUNBOOK: lệnh tạo file NDJSON tạm rồi chạy `sanity dataset import`, dùng phiên đăng nhập Sanity CLI sẵn có trên máy. Không tạo khóa API mới, không lưu khóa vào repo hay vào thư mục bài.
- `_id` cố định theo slug (`post-<slug>-en`, `post-<slug>-vi`), nên chạy lại không tạo bài trùng.
- Lệnh không xóa bài và không gỡ bài. Việc đó làm trong Studio.

### Test (viết trước)

- Đọc Markdown giới hạn thành khối Portable Text: từng loại khối, đậm/nghiêng/link, khối `:::`, báo lỗi cú pháp không hỗ trợ.
- Kiểm tra bài: mỗi luật ở trên có ít nhất một ca đạt và một ca lỗi.
- Tạo NDJSON: `_id`, liên kết bản dịch, ảnh, trạng thái bản Anh và bản Việt.
- Bài mẫu trong `tests/fixtures/` đi qua lệnh `post:check` không lỗi.
- Studio schema dùng chung luật vẫn qua các test hiện có (21 test).

### Nhi đã chốt (18/12/2026)

1. Bản tiếng Việt Publish luôn cùng bản Anh. Web chưa đọc bài tiếng Việt và webhook chỉ chạy với bài tiếng Anh, nên chưa ai thấy bản Việt.
2. Thư mục bài: `WINGX/blog/<slug>/`, cạnh repo, không đưa lên GitHub. Bản chính thức nằm trong Sanity sau khi đăng.
3. Tên chủ kho: Nhi chép danh sách từ Bitwarden vào `WINGX/.blog-banned-names.txt` (ngoài repo, mỗi dòng một tên). Không có file thì lệnh bỏ qua bước này và in cảnh báo.

### Xong khi (R9b)

- [x] `post:check` và `post:publish` có test unit cho phần đọc bài, kiểm tra luật và tạo NDJSON.
- [x] Studio và lệnh dùng chung một bộ luật trong `packages/blog`.
- [x] RUNBOOK có mục "Đăng bài blog" cho phiên nội dung.
- [x] Bài đầu tiên đăng bằng `post:publish` lên web thật trong vòng 5 phút (đồng thời đánh dấu 2 mục còn lại của R9).
  - 19/12/2026: hcmc-warehouses-99-1-percent-full-tet-2027, bản Anh và bản Việt. Chưa rà tên chủ kho bằng lệnh vì chưa có `WINGX/.blog-banned-names.txt`; phiên nội dung đã rà bằng mắt.

## R10: SEO và AI Search, 30 ngày đầu (Nhi duyệt 19/12/2026)

Nguồn: Claude Doc "Workshop Google x SEONGON: Search và AI 2027", mục 5.2 đến 5.6 (làm SEO làm nền trước, đo mốc rồi mới đặt KPI, gỡ chặn bot trước tiên). Hiện trạng kiểm tra trên web thật ngày 19/12/2026. R10 chỉ gồm việc ít công sức, tác động cao. Việc của ngày 31 đến 90 ghi ở cuối mục, viết SPEC riêng sau khi có mốc đo.

### Hiện trạng (19/12/2026)

- Máy chủ LiteSpeed của hosting trả mã 406 cho PerplexityBot, Applebot, CCBot và Bytespider. Googlebot, bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, Perplexity-User vào được. `robots.txt` cho phép tất cả (trừ /studio/, /api/), và `.htaccess` trong repo không chặn theo User-Agent, nên việc chặn nằm ở tầng máy chủ.
- Search Console: đã có file xác minh `web/public/google….html`, chưa gửi sitemap (R7 bước 4, chờ Nhi). Chưa có Bing Webmaster Tools.
- Web không có công cụ phân tích; Privacy ghi rõ điều này. Không biết khách đến từ Google, từ AI hay từ mạng xã hội.
- Chưa có Google Business Profile.
- Chưa đo WingX có được ChatGPT, Gemini, Perplexity, AI Mode nhắc tên hay không.

### 1. Cho bot tìm kiếm và bot AI vào web

- Claude soạn yêu cầu gửi Mắt Bão (ghi vào RUNBOOK): cho phép PerplexityBot, Applebot (Apple dùng cho Siri, Spotlight và Apple Intelligence), kèm dòng User-Agent đầy đủ, URL bị chặn và mã 406. Nhi gửi qua kênh hỗ trợ của hosting.
- Yêu cầu gửi Mắt Bão mở thêm CCBot (Common Crawl). Bytespider giữ bị chặn.
- Lệnh kiểm tra `scripts/check-bots.mjs`: gửi yêu cầu tới trang chủ, 1 trang kho và /blog/ với User-Agent của từng bot trong danh sách, in mã trả về; mã khác 200 thì thoát lỗi. Danh sách bot ở một chỗ: `api/bots.json` (báo cáo log mục 5 dùng lại). Chạy tay, và chạy hằng tuần trong workflow mới `bot-check.yml` (thứ Hai 7:00 giờ Việt Nam) để biết khi hosting đổi luật; lỗi thì GitHub gửi email báo như các workflow khác. Không chạy trong CI của PR (không phụ thuộc web thật).
- Không thêm `llms.txt` ở đợt này (các công cụ AI chưa dùng thống nhất).

### 2. Search Console và Bing Webmaster Tools (Nhi làm, Claude hướng dẫn)

- Search Console (tài khoản info@): gửi `https://wingx-logistics.vn/sitemap.xml`, kiểm tra 15 link được nhận. Bật bộ lọc truy vấn thương hiệu để tách lượt tìm "WingX".
- Bing Webmaster Tools: thêm web bằng cách nhập từ Search Console (không cần file xác minh mới), gửi cùng sitemap. Bing là nguồn tìm kiếm của Copilot và một phần của ChatGPT.
- Ghi lại mốc ngày gửi và số trang đã được lập chỉ mục sau 2 tuần vào RUNBOOK.

### 3. Đo mốc AI Search bằng bộ câu hỏi cố định

- Bộ 40 câu hỏi (prompt), 20 tiếng Việt và 20 tiếng Anh, chia theo ý định: thuê kho theo khu vực (TP.HCM, Bình Dương, Đồng Nai, Long An), kho nhỏ và thuê ngắn, hàng nguy hiểm, vận tải container và xe tải, chi phí và cách tính giá, mùa cao điểm Tết, so sánh nhà cung cấp cho SME. Câu hỏi viết như khách thật hỏi, dài trên 10 từ, ví dụ "thuê kho nhỏ khoảng 200 m2 theo tháng ở Bình Dương cho shop online, giá bao nhiêu".
- Chạy trên ChatGPT, Gemini, Perplexity và Google AI Mode, ở chế độ chưa đăng nhập nếu công cụ cho phép (tránh kết quả cá nhân hóa). Công cụ cần đăng nhập thì Nhi đăng nhập trong trình duyệt, Claude không nhập mật khẩu.
- Mỗi câu ghi: WingX có được nhắc tên không, ở vị trí thứ mấy, web nào được trích làm nguồn, đối thủ nào được nhắc, thông tin về WingX đúng hay sai.
- Bộ câu hỏi và kết quả lưu ngoài repo, trong `WINGX/seo/` (có tên đối thủ). Không chép tên chủ kho vào file kết quả; AI có nhắc thì ghi "chủ kho đối tác".
- Đo lại mỗi tháng với đúng bộ câu hỏi đó. KPI đặt sau lần đo đầu tiên.
- Từ kết quả, lập danh sách 3 đến 5 nguồn bên ngoài AI hay trích nhất cho ngành kho vận. Đây là đầu vào cho việc của ngày 61 đến 90.

### 4. Google Business Profile (Nhi làm, Claude hướng dẫn)

- Một hồ sơ cho WingX Logistics, không tạo hồ sơ cho kho đối tác. Danh mục chính "Logistics service", phụ "Warehouse".
- Tên, địa chỉ, hotline, email, web khớp đúng chữ với "Thông tin chung" trong Sanity và chân trang. Mô tả 2 đến 3 câu có số: số kho, khu vực, dịch vụ.
- Địa chỉ văn phòng có người làm việc thì hiện địa chỉ; không thì chọn kiểu doanh nghiệp có vùng phục vụ (ẩn địa chỉ, ghi TP.HCM, Bình Dương, Đồng Nai, Long An). Nhi xác nhận khi tạo hồ sơ (mục "Nhi đã chốt", ý 2).
- Không mua review, không đổi quà lấy review 5 sao.

### 5. Biết khách tìm tới WingX bằng cách nào, không thêm công cụ theo dõi

Giữ cam kết trong Privacy: không cookie theo dõi, không công cụ phân tích.

- Form báo giá thêm 1 ô không bắt buộc "How did you find WingX?" với các lựa chọn: Google search, ChatGPT or another AI assistant, LinkedIn, Facebook, Zalo, Someone recommended us, Other. Có ở cả 3 chế độ form, chạy được khi tắt JavaScript.
- Tên ô `found_via` (khóa `source` của lead đã dùng cho "website /quote/"). Giá trị đi theo lead vào cột JSON `payload` của bảng `leads` (không cần migration), sheet Leads (cột "Biết WingX qua"; sheet đã có dữ liệu thì cột thêm vào cuối, Apps Script ghi theo tên cột) và dashboard R5b. `lead.php` chỉ nhận đúng các giá trị trong danh sách; giá trị khác thì lưu rỗng, không báo lỗi. Danh sách ở một chỗ: `packages/quote/options.json`, dùng chung cho web và PHP; bộ ca chung có ca giá trị lạ.
- Privacy: thêm "how you found WingX (optional)" vào mục "Thu gì". Trang Privacy chưa duyệt, nên chỉ sửa bản nháp.
- Báo cáo hằng tháng từ log máy chủ (không gửi dữ liệu ra ngoài): cron trên hosting chạy `api/cron/traffic-report.php` ngày 1 hằng tháng, đọc log truy cập tháng trước và gửi email cho info@ gồm:
  - số lượt mỗi bot (danh sách bot dùng chung với mục 1) và 10 trang bot AI đọc nhiều nhất;
  - số lượt đến từ chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, claude.ai, google., bing.com, và từ mạng xã hội;
  - số lead theo ô "How did you find WingX?".
  Chỉ đếm, không lưu và không gửi IP hay User-Agent đầy đủ. Có PHPUnit với file log mẫu.
- Điều kiện trước khi code phần báo cáo: kiểm tra hosting có giữ log truy cập theo tháng (cPanel thường xoay log hằng ngày; có thể cần bật lưu trữ log). Không có log thì bỏ phần báo cáo, giữ ô trong form.

### Cách làm

- 3 PR, test viết trước, cập nhật CHANGELOG:
  - (a) `scripts/check-bots.mjs` + chạy hằng tuần + yêu cầu gửi Mắt Bão và hướng dẫn mục 2, 4 trong RUNBOOK.
  - (b) ô "How did you find WingX?" từ form tới MySQL, sheet, dashboard + bản nháp Privacy.
  - (c) báo cáo log hằng tháng (sau khi kiểm tra có log).
- Mục 3 không đụng code: Claude soạn bộ câu hỏi để Nhi duyệt, rồi chạy trong trình duyệt và ghi kết quả.
- Sau khi gộp (a) và (b): tag phát hành mới đưa lên web thật.

### Xong khi (R10)

- [ ] `scripts/check-bots.mjs` báo 200 cho mọi bot được mở (sau khi Mắt Bão gỡ chặn); workflow hằng tuần chạy.
- [ ] Sitemap đã gửi ở Search Console và Bing; RUNBOOK ghi ngày gửi và số trang được lập chỉ mục.
- [ ] Có kết quả đo mốc cho 40 câu hỏi trên 4 công cụ trong `WINGX/seo/`, kèm danh sách 3 đến 5 nguồn AI hay trích.
- [ ] Google Business Profile đã xác minh, thông tin khớp chân trang.
- [ ] Test: ô "How did you find WingX?" đi đủ đường form → MySQL → sheet → dashboard; giá trị lạ lưu rỗng; form gửi được khi bỏ trống và khi tắt JavaScript.
- [ ] Email báo cáo tháng đầu tiên về info@ (nếu hosting có log).

### Nhi đã chốt (19/12/2026)

Nhi duyệt theo đề xuất:

1. Mở cho CCBot, giữ chặn Bytespider.
2. Google Business Profile: hiện địa chỉ văn phòng nếu văn phòng có người làm việc, không thì kiểu vùng phục vụ.
3. Thêm ô "How did you find WingX?" vào form và Privacy như mục 5.
4. Claude chạy bộ câu hỏi hằng tháng trong trình duyệt.

### Ngoài R10 (ngày 31 đến 90, SPEC riêng sau khi có mốc đo)

- Mở đầu các trang kho, /warehouse/, Transport, All in one bằng 2 đến 3 câu có số (vị trí, diện tích trống và ngày kiểm tra, giá từ, khoảng cách tới cảng hoặc khu công nghiệp); viết lại mô tả trang của /warehouse/ và /about/.
- Dữ liệu có cấu trúc: Organization và LocalBusiness ở trang chủ, BreadcrumbList, Service cho trang dịch vụ; mục hỏi đáp trên trang kho lấy từ câu hỏi thật trong sheet Leads.
- Blog theo cụm chủ đề từ câu hỏi thật của khách; biểu đồ trong bài có số liệu bằng chữ bên cạnh.
- Bản tiếng Việt `/vi/` (Round tiếng Việt).
- Có mặt ở 3 đến 5 nguồn bên ngoài tìm được ở mục 3; LinkedIn, Facebook khớp số liệu với web.
- Quảng cáo (nút chat Zalo OA trên quảng cáo tìm kiếm) chỉ cân nhắc sau khi đo được lead theo nguồn.

## R11: Gỡ nhầm tên WingX trên công cụ AI (Nhi duyệt 19/12/2026)

Mốc đo AI Search ngày 19/12/2026 (`WINGX/seo/ket-qua-2026-12.md`):
- Hỏi thẳng "WingX Logistics là gì": ChatGPT 2/2 lần nêu đúng pháp nhân và mã số thuế của WingX nhưng gắn sai web (một tên miền khác) và một email gmail, không nhắc wingx-logistics.vn.
- AI Mode gắn WingX với web cũ.
- Gemini thêm một pháp nhân nước ngoài trùng tên; Nhi xác nhận pháp nhân đó không phải WingX. Lý do: web chưa khai báo WingX là ai ở dạng máy đọc được. Trang chủ chưa có Organization; trang bài blog chỉ có tên "WingX Logistics".

### Phạm vi

1. **Organization JSON-LD ở trang chủ.** Lấy từ `siteSettings` trong Sanity, mỗi thông tin chỉ một chỗ:
   - `name`, `url`, `logo`, `email`, `telephone` (hotline);
   - `legalName`, `taxID`, `address` (văn phòng);
   - `sameAs`: LinkedIn, Facebook, Google Business Profile.
   Ô trống trong Sanity thì bỏ khỏi JSON-LD, không để chữ giữ chỗ.
2. **Trang bài blog** dùng cùng khối Organization đó (một `@id`) cho `author` và `publisher`, không viết riêng.
3. **Thêm ô `gbpUrl`** ("Google Business Profile link") vào `siteSettings`. Chỉ nhận link https.
4. **Không nêu tên công ty khác ở đâu.** Không thêm `alternateName`. Nhi bỏ "Wing Xpress" (19/12/2026).

### Cách làm

- 1 PR, test viết trước trong `web/src/lib/seo.test.ts`:
  - đủ ô;
  - bỏ ô trống;
  - `sameAs` chỉ có link https;
  - chặn `</script>`.
- Cập nhật CHANGELOG. Tag phát hành mới đưa lên web thật.

### Xong khi (R11)

- [ ] Trang chủ và trang bài trên web thật có Organization với tên pháp nhân, mã số thuế, địa chỉ, `sameAs`; Rich Results Test không báo lỗi.
- [ ] Ô `gbpUrl` có trong Studio; điền link thì `sameAs` có thêm link đó sau lần build kế tiếp.
- [ ] Chạy lại câu 20 và 40 sau 4 đến 6 tuần, ghi vào `WINGX/seo/`.

## R12: Đo lường lead và hành vi trên web (Nhi duyệt 19/12/2026)

Kế hoạch: `WINGX/seo/ke-hoach-do-luong-2026-12.md`.

Ngày 19/12/2026 Nhi chọn phương án B: công cụ phân tích không cookie **Umami Cloud, gói Hobby miễn phí**. Gói này cho:
- tối đa 100.000 lượt ghi nhận mỗi tháng;
- 1 website;
- giữ số liệu 6 tháng;
- sự kiện, mục tiêu, phễu, UTM.

Không dùng GA4, không có banner cookie. Khi bắt đầu chạy quảng cáo sẽ xem lại.

Mục tiêu: biết mỗi lead đến từ đâu và khách làm gì trước khi gửi form, mà vẫn không đặt cookie theo dõi.

### Đợt 1: ghi nguồn vào lead (không cần công cụ ngoài)

1. **Form báo giá gửi kèm 4 ô ẩn:**
   - `utm_source`, `utm_medium`, `utm_campaign`: lấy từ link khách bấm vào web;
   - `landing_page`: chỉ đường dẫn của trang khách vào đầu tiên, bỏ phần sau `?`;
   - `referrer_host`: chỉ tên miền của trang dẫn khách tới, ví dụ `chatgpt.com`.
2. **Cách lấy:**
   - Lưu ở trang khách vào đầu tiên, trong `sessionStorage` của tab. Đóng tab là mất. Không dùng cookie, không dùng localStorage.
   - Tắt JavaScript thì các ô để trống, form vẫn gửi được.
   - Khách đi từ trang này sang trang khác của WingX thì không ghi đè.
3. **Máy chủ (`lead.php`):**
   - Nhận các ô này và cắt tối đa 100 ký tự mỗi ô.
   - `utm_*` chỉ giữ chữ, số, `-`, `_`, `.`. `referrer_host` chỉ giữ tên miền hợp lệ. `landing_page` chỉ giữ đường dẫn bắt đầu bằng `/`.
   - Ô không hợp lệ thì lưu rỗng, không báo lỗi.
   - Lưu trong cột JSON `payload`, không cần migration.
   - Danh sách ô và luật lọc nằm một chỗ (`packages/quote`), dùng chung cho web và PHP, có bộ ca chung.
4. **Sheet Leads:**
   - Thêm cột "Nguồn (UTM)" (gộp source / medium / campaign), "Trang vào đầu tiên", "Đến từ" (tên miền).
   - Thêm cột **"Kết quả"** để Nhi hoặc sale chọn: `Đang trao đổi`, `Đã ký`, `Không chốt`. Đây là cột riêng, khác cột "Trạng thái" hiện có (trạng thái báo giá).
   - Cột thêm vào cuối, Apps Script ghi theo tên cột như R10.
5. **Dashboard:** hiện 3 ô nguồn trong chi tiết lead. Thêm bảng đếm lead theo nguồn (gộp "Biết WingX qua", UTM và "Đến từ") và theo "Kết quả".
6. **Bảng UTM mẫu** trong RUNBOOK. Quy ước:
   - `utm_source`: linkedin, facebook, zalo, email, gbp…
   - `utm_medium`: social, message, email, profile…
   - `utm_campaign`: tên ngắn, viết thường, nối bằng `-`.
   Kèm 5 link mẫu cho các kênh WingX đang dùng.
7. **Privacy (bản nháp):** mục "Thu gì" thêm "trang bạn vào đầu tiên, trang dẫn bạn tới và mã chiến dịch trong link (nếu có), chỉ khi bạn gửi form".

### Đợt 2: Umami Cloud

1. **Script Umami** (`https://cloud.umami.is/script.js`):
   - Thêm một chỗ trong `layout.tsx`, tải sau trang (`defer`).
   - Chỉ có khi `SITE_ENV=production` và có biến `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, ghi trong `.env.example`.
   - Đặt `data-domains="wingx-logistics.vn"`. Staging và máy local không gửi gì.
2. **Sự kiện:** gửi qua một hàm duy nhất `track(name, props)` trong `web/src/lib/`. Hàm không làm gì nếu chưa có Umami.

| Sự kiện | Khi nào | Thông tin kèm |
|---|---|---|
| `lead_submitted` | Máy chủ trả `ok` sau khi lưu lead (form có JavaScript). Không JavaScript thì đếm lượt xem `/quote/sent/`. | `service` |
| `quote_start` | Lần đầu khách chạm vào một ô của form | `service` |
| `form_error` | Form báo lỗi khi bấm gửi | `fields`: tên ô lỗi, không kèm giá trị |
| `contact_click` | Bấm hotline, email, Zalo, LinkedIn, Facebook ở chân trang, nút liên hệ nổi hoặc trang khác | `channel` (hotline, email, zalo, linkedin, facebook), `place` (float, footer, contact); trước R18 mục 4 là `type` |
| `estimate_used` | Khách đổi số trong bảng giá ước tính ở trang chủ (mỗi lần tải trang tính 1 lần) | không |
| `blog_read` | Đọc tới 75% bài | `slug` |
| `blog_share` | Bấm nút chia sẻ trong bài (SPEC R16 mục 5) | `network` (facebook, linkedin, zalo, copy), `place` (top, bottom), `slug` |

3. **Không gửi dữ liệu cá nhân.** Không có tên, công ty, điện thoại, email, nội dung ô ghi chú. Test kiểm tra mọi lần gọi `track` chỉ có các khóa trong bảng trên.
4. **Mục tiêu trong Umami** (Nhi bấm tạo, mình hướng dẫn):
   - `lead_submitted` và lượt xem `/quote/sent/` là chuyển đổi chính;
   - phễu: trang bất kỳ → `/quote/` → `quote_start` → `lead_submitted`.
5. **Privacy (bản nháp):**
   - Thay câu "không có công cụ phân tích" bằng: web dùng Umami để đếm lượt xem và lượt bấm; không cookie, không lưu IP, không nhận diện từng người.
   - Ghi nơi Umami xử lý dữ liệu theo vùng chọn khi tạo tài khoản.
   - Người tư vấn của Nhi đọc trước khi Privacy lên web thật.
6. **Tốc độ:** chạy Lighthouse trước và sau khi thêm Umami, Performance không giảm quá 2 điểm.

### Việc Nhi làm

- Tạo tài khoản Umami Cloud (gói Hobby) và đồng ý điều khoản. Thêm website `wingx-logistics.vn`. Nếu có chọn vùng máy chủ thì chọn EU. Gửi mình Website ID (mã này không phải bí mật).
- Duyệt bản nháp Privacy (gộp với việc duyệt Privacy đang chờ).
- Gắn UTM khi đăng link lên LinkedIn, Facebook, Zalo, email theo bảng mẫu.
- Điền cột "Kết quả" trong sheet Leads khi lead có tiến triển.

### Cách làm

- Đợt 1: 2 PR, test viết trước.
  - (a) `packages/quote` + `lead.php` + PHPUnit + form + Playwright, kiểm tra cả khi tắt JavaScript.
  - (b) Apps Script (sheet, dashboard) + RUNBOOK (bảng UTM) + Privacy.
- Đợt 2: 1 PR sau khi Nhi gửi Website ID. Có unit test cho `track` và Playwright (sự kiện gọi đúng tên, đúng khóa; staging không tải script).
- Cập nhật CHANGELOG. Tag phát hành sau mỗi đợt.

### Xong khi (R12)

- [ ] Lead mới trên web thật có "Nguồn (UTM)", "Trang vào đầu tiên", "Đến từ" trong sheet và dashboard; giá trị lạ lưu rỗng; form gửi được khi tắt JavaScript.
- [ ] Cột "Kết quả" có danh sách chọn; dashboard đếm lead theo nguồn và theo kết quả.
- [ ] Umami trên web thật ghi lượt xem và 6 sự kiện; staging không gửi gì; Lighthouse không giảm quá 2 điểm.
- [ ] Privacy bản nháp mô tả đúng Umami và các ô nguồn.

## R13: SEO trên trang: dữ liệu có cấu trúc và đầu trang có số (Nhi duyệt 19/12/2026)

Đây là Đợt 3 trong kế hoạch đo lường (`WINGX/seo/ke-hoach-do-luong-2026-12.md`), lấy từ mục "Ngoài R10" và tiếp R11.

Mục tiêu: Google và công cụ AI đọc được WingX làm gì, ở đâu, giá từ bao nhiêu, kho nào còn chỗ. Mọi con số lấy từ Sanity, một chỗ, không viết cứng.

### Phạm vi

1. **BreadcrumbList JSON-LD** trên mọi trang trừ trang chủ. Mỗi trang có đường dẫn khớp với vị trí trên web:
   - `/warehouse/song-than-3/`: Home → Warehouses → Song Than 3.
   - `/blog/<bài>/`: Home → Blog → chủ đề → bài.
   Tên các bậc lấy từ một chỗ (`content/home.ts` routes và nhãn menu).
   Breadcrumb đang hiện trên trang kho giữ nguyên.
2. **Service JSON-LD** cho `/warehouse/`, `/transport/`, `/all-in-one/`:
   - `serviceType`;
   - `provider` trỏ `@id` Organization (R11);
   - `areaServed`: Ho Chi Minh City, Binh Duong, Dong Nai;
   - với `/warehouse/`: thêm `offers` có giá thấp nhất trong bảng giá (VND/m²/tháng, chưa VAT), lấy từ `priceTable`.
3. **Trang chủ: Organization thêm kiểu LocalBusiness** (`"@type": ["Organization", "LocalBusiness"]`), cùng `@id`, địa chỉ, hotline. Không thêm giờ mở cửa khi Nhi chưa cấp.
4. **Đầu trang có số**: 1 câu ngay dưới tiêu đề, dựng từ dữ liệu.
   - **Trang kho:** diện tích trống, ngày kiểm tra, giá từ, khu vực. Ví dụ: "1,000 m² free as of 17 Dec 2026. From 150,000 VND/m² a month. Song Than 3 Industrial Park, Di An."
   - **`/warehouse/`:** số kho, khu vực, giá từ, tổng diện tích trống, ngày kiểm tra mới nhất.
   - Kho chưa có diện tích trống, hoặc ngày kiểm tra quá 30 ngày, thì bỏ phần đó (theo luật đang dùng ở `free-space.ts`).
5. **Ô "Khoảng cách" cho kho trong Studio** (mới, không bắt buộc): danh sách câu ngắn, ví dụ "25 km to Cat Lai port". Có thì thêm vào câu đầu trang và mô tả trang kho; trống thì bỏ qua. Nhi hoặc team điền số thật.
6. **Mô tả trang (meta description) có số:**
   - **`/warehouse/`** dựng từ dữ liệu: "6 warehouses in Ho Chi Minh City, Binh Duong and Dong Nai. From 150,000 VND/m² a month, free space checked 17 Dec 2026."
   - **Trang kho:** câu ở mục 4.
   - **`/about/`, `/transport/`, `/all-in-one/`:** câu viết tay, Nhi duyệt:
     - about: "WingX Logistics gives SMEs in Ho Chi Minh City and Dong Nai one contact for warehousing, transport and customs, with prices shown before you book."
     - transport: "FCL, LCL, FTL and LTL transport on North–South routes and across southern Vietnam. Send your route and get a price by email."
     - all-in-one: "Storage, transport and customs clearance from one team, on one monthly invoice, for SMEs in southern Vietnam."
   - Mô tả dài 70 đến 160 ký tự (có test).
7. **Chưa làm trong R13: mục hỏi đáp (FAQ).** Làm khi sheet Leads có ít nhất 10 lead thật có ghi chú, để lấy câu hỏi thật. Không bịa câu hỏi.

### Cách làm

- 2 PR, test viết trước:
  - **(a)** JSON-LD: Breadcrumb, Service, LocalBusiness. Unit test cho `lib/seo.ts`; Playwright đọc mọi khối ld+json trên từng trang.
  - **(b)** Câu đầu trang, mô tả trang, ô Khoảng cách trong Studio. Unit test hàm dựng câu từ dữ liệu: đủ số, thiếu số, ngày cũ.
- Sau khi lên web thật: kiểm tra trang chủ, `/warehouse/`, một trang kho, một bài blog bằng validator.schema.org và Rich Results Test, không có lỗi.
- CHANGELOG, tag phát hành sau mỗi PR hoặc gộp một lần.

### Việc Nhi làm

- Duyệt 3 câu mô tả viết tay ở mục 6.
- Điền ô "Khoảng cách" cho từng kho khi có số thật (không bắt buộc để phát hành).
- Kiểm tra lại "diện tích trống" và "ngày kiểm tra" của 6 kho. Hiện kho nào cũng ghi 1,000 m², ngày 17/12/2026. Con số này sẽ hiện ngay đầu trang.

### Xong khi (R13)

- [ ] Trang chủ, `/warehouse/`, trang kho, bài blog qua validator.schema.org không lỗi; Rich Results Test nhận Breadcrumb.
- [ ] Trang kho và `/warehouse/` có câu đầu trang và mô tả trang có số, lấy từ Sanity.
- [ ] `/about/`, `/transport/`, `/all-in-one/` có mô tả mới, dài 70 đến 160 ký tự.

## R14: Bản tiếng Việt cho toàn bộ web (Nhi duyệt 20/12/2026)

### Mục tiêu

- Khách trong nước tìm bằng tiếng Việt ("cho thuê kho TP.HCM", "vận chuyển hàng lẻ", "phí lưu container") thì Google có trang tiếng Việt của WingX để hiện ra. Hiện web chỉ có tiếng Anh.
- Hai ngôn ngữ dùng **chung một khung**: bố cục, khối, nút, form chỉ có một bản. Đổi cấu trúc một lần, cả hai ngôn ngữ đổi theo. Chỉ phần chữ tách theo ngôn ngữ.
- Không làm lệch hai bản: thiếu chữ ở một ngôn ngữ thì kiểm tra tự động báo lỗi, không phát hành được.

### Hiện trạng (20/12/2026)

- Chữ cố định của các trang đã nằm riêng trong `web/src/content/*.ts` (khoảng 750 dòng). Component gần như không có chữ viết cứng.
- Blog đã có ô "Ngôn ngữ" (en/vi) và ô "Bản dịch" từ R9. Cả 7 bài đều có sẵn bản tiếng Việt (`post.vi.md`, hình `-vi`) trong thư mục `WINGX/blog/`.
- Dữ liệu trong Sanity (kho, dịch vụ vận tải, số liệu, Privacy) mỗi ô chỉ có một bản tiếng Anh.
- Số và ngày đang định dạng kiểu Mỹ (`toLocaleString('en-US')`) rải ở 6 chỗ.
- Thẻ `<html lang="en">` và `og:locale en_US` viết cứng trong layout gốc.

### 1. Địa chỉ trang

- **Địa chỉ tiếng Anh giữ nguyên** (Google đã lập chỉ mục trang chủ và /about/). Không chuyển hướng, không đổi slug.
- Bản tiếng Việt nằm dưới `/vi/`, slug tiếng Việt không dấu:

| Tiếng Anh | Tiếng Việt |
|---|---|
| `/` | `/vi/` |
| `/warehouse/` | `/vi/kho-bai/` |
| `/warehouse/<kho>/` | `/vi/kho-bai/<kho>/` (slug kho giữ nguyên, ví dụ `song-than-3`) |
| `/transport/` | `/vi/van-tai/` |
| `/all-in-one/` | `/vi/tron-goi/` |
| `/about/` | `/vi/gioi-thieu/` |
| `/quote/`, `/quote/sent/`, `/quote/error/` | `/vi/bao-gia/`, `/vi/bao-gia/da-gui/`, `/vi/bao-gia/loi/` |
| `/tracking/` | `/vi/tra-cuu/` |
| `/privacy/` | `/vi/chinh-sach-bao-mat/` |
| `/blog/`, `/blog/topic/<chủ đề>/`, `/blog/<bài>/` | `/vi/blog/`, `/vi/blog/chu-de/<chủ đề>/`, `/vi/blog/<slug bài tiếng Việt>/` |

- Bảng đối chiếu này nằm **một chỗ** (`web/src/lib/i18n/routes.ts`). Menu, nút chuyển ngôn ngữ, breadcrumb, sitemap, hreflang đều lấy từ đây.
- Trang 404 có bản tiếng Việt cho địa chỉ bắt đầu bằng `/vi/` (`.htaccess` trỏ đúng file).

### 2. Nút chuyển ngôn ngữ

- Đầu trang có nút **EN | VI**. Desktop nằm cạnh menu, mobile nằm trong menu mở ra.
- Bấm là sang **đúng trang tương ứng** ở ngôn ngữ kia, không nhảy về trang chủ.
  - Trang kho sang đúng kho đó.
  - Bài blog sang bài ở ô "Bản dịch". Bài chưa có bản dịch thì sang trang blog của ngôn ngữ kia.
  - Trang báo giá giữ nguyên tham số trên địa chỉ (dịch vụ, kho đã chọn).
- **Không tự chuyển theo ngôn ngữ trình duyệt.** Lý do: Google đọc web từ Mỹ, tự chuyển dễ làm Google không thấy bản tiếng Việt; người dùng cũng khó chịu khi bị đổi trang.
- Nút là link thường (`<a hreflang>`), chạy cả khi không có JavaScript.

### 3. Chữ cố định trên trang

- Mỗi file `content/*.ts` xuất `{ en, vi }`. Bản `vi` khai kiểu theo bản `en`, nên **thiếu hoặc thừa một đoạn là TypeScript báo lỗi**, CI đỏ.
- Hàm dựng câu từ dữ liệu (câu đầu trang R13, diện tích trống, giá từ, ước tính giá) nhận thêm ngôn ngữ.
- Định dạng số, tiền, ngày gom về **một chỗ** (`lib/i18n/format.ts`):

| | Tiếng Anh | Tiếng Việt |
|---|---|---|
| Số | 1,000 m² | 1.000 m² |
| Giá | 150,000 VND/m² a month | 150.000 đồng/m²/tháng |
| Ngày | 17 Dec 2026 | 17/12/2026 |

- Chữ cho trình đọc màn hình (`aria-label`, "Skip to content", alt ảnh cố định) cũng có bản tiếng Việt.

### 4. Dữ liệu trong Sanity

- Ô chữ đổi thành ô hai ngôn ngữ `{ en, vi }`, hiện **cạnh nhau** trong Studio. Ô tiếng Việt để trống thì Studio cảnh báo (không chặn Publish).
  - **Kho:** khu vực, mô tả ngắn, khoảng cách, PCCC, an ninh, bốc xếp, loại hàng, hệ thống, tên dịch vụ, ghi chú, alt ảnh.
  - **Dịch vụ vận tải:** tên, mô tả 1 dòng, phạm vi, phương tiện, cách tính giá, phù hợp cho.
  - **Số liệu (stat):** nhãn, đơn vị.
  - **Thông tin chung:** địa chỉ hiện trên web.
  - **Privacy:** tiêu đề và nội dung từng mục.
- **Dùng chung, không tách:** số (diện tích, giá, ngày kiểm tra, thứ tự), ảnh, link bản đồ, mã kho, email, hotline, mã số thuế.
- Script chuyển dữ liệu (`scripts/i18n-migrate.mjs`, có test): chép giá trị hiện có sang ô `en`, điền ô `vi` theo bản Claude viết. Chạy thử trên bản sao dataset trước, không mất dữ liệu cũ.
- Web thiếu chữ `vi` của một ô thì dùng tạm chữ `en`. Lúc build có danh sách các ô còn thiếu để bổ sung.

### 5. SEO

- Mỗi trang có `hreflang` trỏ cả hai bản, cộng `x-default` là bản tiếng Anh. Google hiểu đây là hai bản dịch, **không phải nội dung trùng lặp**.
- Mỗi bản có canonical riêng (trỏ về chính nó), không trỏ chéo.
- `<html lang="vi">` và `og:locale vi_VN` cho trang tiếng Việt. Layout gốc tách theo ngôn ngữ (nhóm route `(en)` và `vi`); địa chỉ tiếng Anh không đổi.
- Tiêu đề và mô tả trang tiếng Việt viết riêng theo cách khách Việt tìm, không dịch từng chữ. Mô tả dài 70 đến 160 ký tự (test như R13).
- JSON-LD (R11, R13) có `inLanguage`, tên breadcrumb tiếng Việt. Organization giữ một `@id` cho cả hai bản.
- Sitemap có cả hai bản, mỗi URL kèm `xhtml:link` trỏ bản kia.
- Ảnh chia sẻ (OG) bản tiếng Việt: `og-vi.png`, sinh bằng `scripts/og-image.mjs`.

### 6. Form báo giá và email

- Form, thông báo lỗi, trang "đã gửi" có bản tiếng Việt.
- Lead ghi thêm `lang` (en/vi) trong `payload`. Bảng `leads` lưu JSON nên **không cần migration**. Sheet Leads thêm cột "Ngôn ngữ".
- Email báo giá gửi khách (Apps Script) dùng **ngôn ngữ của trang khách đã gửi form**. Email báo cho team giữ như cũ.

### 7. Blog tiếng Việt

- Đăng 7 bài tiếng Việt có sẵn bằng `post:publish`: `language: vi`, ô "Bản dịch" nối hai chiều với bài tiếng Anh, hình `-vi`.
- Trước khi đăng, rà lại 7 bài theo quy tắc viết ở mục 8, nhất là mục thuật ngữ viết tắt.
- `post:check` thêm kiểm tra cho bài tiếng Việt: thuật ngữ viết tắt trong bảng ở mục 8 có giải thích ở lần đầu xuất hiện.
- `/vi/blog/` chỉ hiện bài tiếng Việt, `/blog/` chỉ hiện bài tiếng Anh. Bỏ dòng "R9 chỉ hiện bài English" trong mô tả ô Ngôn ngữ.

### 8. Quy tắc viết tiếng Việt (Nhi chốt 20/12/2026)

- **Tự nhiên, gần gũi, viết như người Việt nói với khách,** không dịch từng câu từ tiếng Anh. Câu ngắn, xưng "WingX" và "bạn" hoặc "doanh nghiệp", tránh văn hành chính.
- **Tham khảo cách dùng từ của báo chính thống về logistics và kinh tế:** VnExpress, VnEconomy, Báo Đầu tư, Thời báo Kinh tế Sài Gòn, Báo Hải quan. Mục đích là chọn đúng từ ngành mà doanh nghiệp quen đọc. Chỉ học cách dùng từ, không chép câu.
- **Thuật ngữ viết tắt: lần đầu xuất hiện trên mỗi trang hoặc bài, viết theo mẫu `Viết tắt (Tên tiếng Anh đầy đủ, nghĩa tiếng Việt)`.** Từ lần sau chỉ viết tắt. Bảng thuật ngữ nằm một chỗ (`packages/blog` hoặc `lib/i18n/glossary.ts`), dùng chung cho web và `post:check`:

| Viết tắt | Lần đầu viết |
|---|---|
| FCL | FCL (Full Container Load, hàng nguyên container) |
| LCL | LCL (Less than Container Load, hàng lẻ ghép container) |
| FTL | FTL (Full Truckload, thuê nguyên xe) |
| LTL | LTL (Less than Truckload, hàng lẻ ghép xe) |
| DEM | DEM (Demurrage, phí lưu container tại bãi cảng) |
| DET | DET (Detention, phí lưu giữ container ngoài cảng) |
| CFS | CFS (Container Freight Station, kho gom và tách hàng lẻ) |
| ICD | ICD (Inland Container Depot, cảng cạn) |
| 3PL | 3PL (Third-Party Logistics, dịch vụ logistics thuê ngoài) |
| C/O | C/O (Certificate of Origin, giấy chứng nhận xuất xứ) |
| B/L | B/L (Bill of Lading, vận đơn đường biển) |
| HS | mã HS (Harmonized System, mã phân loại hàng hóa) |
| VAT | VAT (Value Added Tax, thuế giá trị gia tăng) |
| DC | DC (Distribution Center, kho phân phối) |
| FFM | FFM (Fulfillment, xử lý đơn hàng) |
| DG | DG (Dangerous Goods, hàng nguy hiểm) |
| OMS | OMS (Order Management System, hệ thống quản lý đơn hàng) |
| WMS | WMS (Warehouse Management System, hệ thống quản lý kho) |
| TMS | TMS (Transportation Management System, hệ thống quản lý vận tải) |
| IBC | IBC (Intermediate Bulk Container, bồn nhựa có khung thép) |
| SPCT | SPCT (Saigon Premier Container Terminal, cảng container trung tâm Sài Gòn) |

  - Từ viết tắt tiếng Việt cũng giải thích lần đầu: PCCC (phòng cháy chữa cháy), KCN (khu công nghiệp).
  - Gặp thuật ngữ mới chưa có trong bảng thì thêm vào bảng trước khi dùng.
  - **Ngoại lệ cho chữ ngắn trong thẻ hoặc danh sách (Nhi chốt 20/12/2026):** viết `Viết tắt – nghĩa tiếng Việt` là đủ, không cần tên tiếng Anh, khi viết đủ làm thẻ dài và lệch so với các thẻ bên cạnh. Chỉ dùng ở chỗ Nhi duyệt từng chỗ, có tên trong danh sách ngoại lệ ở `lib/i18n/glossary.ts`; test chỉ chấp nhận đúng các chỗ đó. Chỗ đầu tiên: thẻ "Công nghệ" của khối "WingX khác biệt thế nào" ở trang chủ (R18 mục 15).
  - **Rà sau phát hành (20/12/2026):** chữ lấy từ Sanity cũng tính lần đầu. Trang chủ: tên bài ở khối "Bài mới" có CFS, nên dưới tiêu đề khối có dòng viết đủ các từ viết tắt trong tên bài (cách làm như dòng ở bộ lọc trang Kho). Trang Trọn gói: tab LCL, LTL ở khối Vận tải lấy tên dịch vụ từ Sanity, nên dưới tiêu đề khối có dòng viết đủ những từ chưa viết đủ ở phía trên (FCL, FTL đã viết đủ ở hóa đơn mẫu). Playwright kiểm tra `/` và `/tron-goi/`.
  - Áp dụng thêm ngoại lệ trên cho danh sách ngắn (Nhi duyệt 20/12/2026): trong danh sách gạch đầu dòng ngắn đã ghi trong SPEC, lần đầu được viết `Viết tắt – nghĩa tiếng Việt` (không có tên tiếng Anh), ví dụ "FCL – hàng nguyên container". Nghĩa lấy từ bảng trên (hàm `shortForm` trong `glossary.ts`). Chỉ áp dụng ở: danh sách dịch vụ đầu trang Vận tải (R18 mục 26). Test `firstUseIssues` chỉ chấp nhận dạng này khi được truyền danh sách từ cho phép, không nới quy tắc cho trang khác.
  - Từ tiếng Anh không viết tắt mà người Việt chưa quen thì viết tiếng Việt trước, tiếng Anh trong ngoặc ở lần đầu. Ví dụ: "giao hàng chặng cuối (last-mile)", "kho ngoại quan (bonded warehouse)".
- **Quy tắc thương hiệu giữ nguyên ở bản tiếng Việt:**
  - không cam kết thời gian phản hồi, dùng "sớm nhất có thể";
  - không nhắc tên chủ kho, viết "chủ kho đối tác";
  - không hứa tra cứu trực tuyến;
  - tên thương hiệu luôn là **WingX Logistics**, không dịch;
  - số liệu có nguồn và ngày.
  Thêm các quy tắc này vào CLAUDE.md, mục "Quy tắc nội dung".
- Địa danh viết có dấu theo cách gọi hiện hành: TP.HCM, Bình Dương, Đồng Nai, cảng Cát Lái, sân bay Tân Sơn Nhất. Tên KCN viết đầy đủ ở lần đầu.

### Cách làm

6 PR, test viết trước, mỗi PR dưới khoảng 400 dòng (không tính chữ nội dung):

- **(a) Khung hai ngôn ngữ.**
  - Gồm:
    - kiểu `Locale`;
    - bảng địa chỉ `routes.ts`;
    - `format.ts`;
    - tách layout gốc theo ngôn ngữ;
    - `pageMeta` có hreflang;
    - sitemap có `xhtml:link`;
    - nút EN | VI;
    - quy tắc viết tiếng Việt vào CLAUDE.md.
  - Trang `/vi/` chưa có trong bản build cho tới PR (b), nên nút chuyển chưa hiện.
  - Test: unit cho `routes`, `format`, `pageMeta`, sitemap. Playwright: địa chỉ tiếng Anh không đổi.
- **(b) Chữ tiếng Việt cho trang chủ, kho, vận tải, trọn gói** và các trang `/vi/` tương ứng. Bật nút chuyển. Playwright: mọi trang `/vi/` có `lang="vi"`, hreflang hai chiều, nút chuyển dẫn đúng trang.
- **(c) Chữ tiếng Việt cho giới thiệu, báo giá, tra cứu, 404, Privacy (phần khung)**, cùng form báo giá ghi `lang` (PHP và Apps Script, có test).
- **(d) Sanity hai ngôn ngữ:** schema, script chuyển dữ liệu, web đọc theo ngôn ngữ, cảnh báo ô thiếu. Chạy script trên dataset production sau khi PR gộp.
- **(e) Blog tiếng Việt:** route `/vi/blog/`, `post:check` kiểm thuật ngữ, đăng 7 bài tiếng Việt.
- **(f) Email báo giá tiếng Việt** (Apps Script), đẩy bằng clasp.
- CHANGELOG mỗi PR. Phát hành một lần khi xong cả 6 PR **và hosting đã vào được từ nước ngoài** (lỗi AZDIGI từ 19/12). Phát hành xong thì gửi sitemap lại và yêu cầu lập chỉ mục các trang `/vi/` chính.

### Ngoài R14

- Tự chuyển ngôn ngữ theo trình duyệt (xem mục 2).
- Ngôn ngữ thứ ba.
- Dịch tên thương hiệu, logo, hình đồ họa trong `design/`.
- Email báo cho team (giữ nguyên).

### Nhi đã chốt (20/12/2026)

- Làm bản tiếng Việt cho toàn bộ web.
- **Không duyệt từng trang.** Claude viết theo quy tắc ở mục 8 và đưa lên. Nhi xem trên web, thấy chỗ nào chưa ổn thì báo sửa.
- Thuật ngữ viết tắt mở ngoặc ghi tên tiếng Anh và nghĩa tiếng Việt theo cách viết chuẩn, vì không phải ai cũng hiểu thuật ngữ tiếng Anh.
- Privacy tiếng Việt dịch sát bản tiếng Anh đã duyệt, đưa lên luôn, ghi Nhi là người duyệt, ngày 20/12/2026.

### Xong khi (R14)

- [ ] Mọi trang tiếng Anh có bản `/vi/` tương ứng. Địa chỉ tiếng Anh không đổi.
- [ ] Nút EN | VI dẫn đúng trang tương ứng trên mọi trang, kể cả trang kho và bài blog.
- [ ] Trang `/vi/` có `lang="vi"`, hreflang hai chiều và `x-default`, canonical riêng, mô tả 70 đến 160 ký tự.
- [ ] Sitemap có cả hai bản. Rich Results Test và validator.schema.org không lỗi trên `/vi/`, `/vi/kho-bai/`, một trang kho, một bài blog tiếng Việt.
- [ ] Bỏ một đoạn chữ tiếng Việt trong `content/*.ts` thì CI đỏ.
- [ ] Studio hiện ô en và vi cạnh nhau. Số liệu sửa một lần, cả hai bản đổi theo.
- [ ] 7 bài blog tiếng Việt lên web, nối hai chiều với bản tiếng Anh, thuật ngữ viết tắt có giải thích ở lần đầu.
- [ ] Gửi form từ trang tiếng Việt: lead có `lang: vi`, khách nhận email báo giá tiếng Việt.
- [ ] Search Console có các trang `/vi/` trong danh sách đã lập chỉ mục (kiểm tra sau phát hành khoảng 2 tuần).

## R15: Trang tuyển dụng (Careers) (Nhi duyệt 20/12/2026)

Demo đã chốt: canvas "WingX Careers: demo layout", **phương án B** (Nhi chọn 20/12/2026), kèm trang chi tiết vị trí, trang ứng tuyển và 2 email. Web đang toàn tiếng Anh, nên R15 làm tiếng Anh trước. Bản tiếng Việt dùng khung R14 khi R14 xong, không làm riêng.

### Mục tiêu

- Ứng viên xem vị trí đang tuyển, đọc mô tả đầy đủ và nộp CV ngay trên web, không phải tự gửi email.
- Ứng viên nhận email xác nhận ngay, có mã hồ sơ. Người tuyển nhận email báo ứng viên mới.
- Nhi tự thêm, sửa, đóng vị trí trong Studio, không cần sửa code. Có thêm vị trí mới thì trang tự có.
- Tin tuyển dụng có thể hiện trong mục việc làm của Google (dữ liệu `JobPosting`).

### 1. Địa chỉ trang

| Trang | Địa chỉ |
|---|---|
| Danh sách vị trí | `/careers/` |
| Chi tiết một vị trí | `/careers/<slug>/`, ví dụ `/careers/senior-marketing-executive/`, `/careers/marketing-intern/` |
| Ứng tuyển | Form mở trong cửa sổ popup trên trang chi tiết (`#apply`), không có trang riêng. Không có JavaScript thì form nằm cuối trang |
| Đã gửi, lỗi | `/careers/sent/`, `/careers/error/` (như `/quote/sent/`, `/quote/error/`) |

- Địa chỉ thêm vào bảng đối chiếu `web/src/lib/i18n/routes.ts` (R14), để sau này có bản `/vi/tuyen-dung/`.
- Có trong sitemap. Vị trí đã đóng thì trang chi tiết gỡ khỏi web và sitemap ở lần build sau.

### 2. Nội dung trong Sanity

Document mới **"Job opening"**:

| Ô | Ghi chú |
|---|---|
| `title` | Ví dụ "Senior Marketing Executive / Marketing Team Lead" |
| `subtitle` | Một dòng dưới tên, ví dụ "Title depends on experience" |
| `slug` | Dùng làm địa chỉ |
| `team` | Ví dụ "Marketing" (breadcrumb) |
| `employmentType` | Full-time, Part-time, Internship |
| `experience` | Chữ ngắn, ví dụ "3+ years" |
| `pay` | Chữ, ví dụ "Negotiable". Không bắt buộc có số |
| `hours` | Ví dụ "Monday to Saturday, 9:00 to 18:00" |
| `workMode` | Hình thức làm việc, hiện ở thẻ thông tin, ví dụ "Hybrid, 2 days a week from home" (Nhi thêm 20/12/2026) |
| `summary` | 1 câu, hiện trên thẻ ở trang danh sách |
| `about` | Đoạn "About the role" |
| `duties`, `requirements`, `niceToHave`, `benefits` | Danh sách dòng ngắn. Thẻ ở trang danh sách lấy 3 dòng đầu của `duties` và `requirements` |
| `postedAt` | Ngày đăng |
| `status` | Open hoặc Closed. Chỉ "Open" hiện trên web |

- Không có ô hạn nộp: hiện "Open until filled". Nhi đóng vị trí bằng cách đổi `status` thành Closed.
- Văn phòng và email lấy từ "Thông tin chung", không nhập lại ở từng vị trí.
- Đổi nội dung trong Studio thì web build lại như blog (webhook R9b có sẵn; từ R19 webhook gồm cả vị trí tuyển dụng).

### 3. Trang danh sách `/careers/` (phương án B)

1. Đầu trang nền gradient: "Join WingX and help shape the future of logistics for SMEs.", câu giới thiệu chung (không nhắc số vị trí), nút "See open roles". Bên phải một thẻ kính "Working at WingX": văn phòng, giờ làm, đi kho đối tác (có hỗ trợ xăng xe).
2. "Open roles": thẻ trắng, 2 cột desktop, 1 cột mobile. Mỗi thẻ: một icon chung cho mọi vị trí, tên, dòng phụ, 3 nhãn (hình thức, kinh nghiệm, lương), "What you will do" và "What you bring" (3 dòng đầu), nút "Apply" và link "Read the full description".
3. Dải 5 bước nền sáng (Nhi đổi 20/12/2026: nền tối dính vào chân trang tối, chân trang phải tách riêng): Apply, Get a confirmation, Phone screen, Interview (online hoặc tại văn phòng 22C Đồng Xoài, tùy vị trí), Hear back (Nhi đổi 20/12/2026, trước là Online interview rồi In-person interview). Email xác nhận cho ứng viên nói cùng các bước.
- Khung "Working at WingX" ở đầu trang: Office, Hours, Work mode ("Hybrid, 2 days a week from home, flexible hours"), Site visits.
- Khối "Why WingX" sau Open roles, trước dải 5 bước (Nhi chọn phương án B, nền sáng, 20/12/2026; thay cho 5 điểm nổi bật trong khung đầu trang): bên trái tiêu đề và 4 ô quyền lợi (hybrid, 12 ngày phép năm, bảo hiểm trên lương đầy đủ sau thử việc, không áp dụng cho thực tập; phụ cấp xăng xe khi đi kho); bên phải 5 điểm mạnh đánh số 01 đến 05 (làm nhanh, làm chủ từ ngày đầu, làm với CEO, học công nghệ mới, lớn cùng công ty).
- Icon thẻ vị trí: một icon cặp chung cho mọi vị trí (`wingx-job-light.svg`). Bộ icon brand không có icon này; Nhi duyệt ngoại lệ 20/12/2026, vẽ theo kiểu feature-light, thay khi designer có icon chính thức.
- Không có vị trí nào mở: thay mục 2 bằng câu "No open roles right now" và email info@ để gửi CV chung.

### 4. Trang chi tiết `/careers/<slug>/`

- Đầu trang: breadcrumb, tên vị trí, dòng phụ, nút "Apply for this role" (mở popup form ứng tuyển; Nhi đổi 20/12/2026, trước đó là cuộn xuống form), dòng "Posted <ngày> · Open until filled".
- Thân trang: About the role, What you will do, What you bring, Nice to have, What you get. Cột phải: thẻ thông tin (hình thức, kinh nghiệm, lương, giờ làm, văn phòng) có nút Apply, dính khi cuộn trên desktop.
- Form ứng tuyển (mục 5) nằm trong popup (`<dialog>`), mở bằng mọi nút Apply trên trang hoặc địa chỉ có `#apply`. Đóng bằng nút Close, phím Esc hoặc bấm ra ngoài. Gửi xong, khung "We have your application" hiện ngay trong popup. Không có JavaScript thì form nằm cuối trang như cũ.
- Dữ liệu `JobPosting` (JSON-LD): title, description, datePosted, employmentType, hiringOrganization (pháp nhân WingX), jobLocation (văn phòng). Không ghi `validThrough` vì không có hạn. Không ghi `baseSalary` vì lương thỏa thuận.

### 5. Form ứng tuyển

- Ô: Full name, Phone, Email, CV (PDF, tối đa 5 MB, bắt buộc), Portfolio or LinkedIn link (không bắt buộc), Why are you a good fit (không bắt buộc, tối đa 500 ký tự), Where did you hear about this role (chọn), ô đồng ý lưu hồ sơ 12 tháng theo Privacy policy.
- Chống spam như form báo giá: ô bẫy ẩn, giới hạn số lần gửi theo IP băm.
- Kiểm tra ở trình duyệt và lại ở máy chủ: đúng PDF (đọc phần đầu file, không tin đuôi file), không quá 5 MB.
- Gửi xong sang `/careers/sent/?id=<mã>`: "We have your application", mã hồ sơ, nhắc xem mục spam. Lỗi sang `/careers/error/`: thử lại hoặc gửi CV tới info@.

### 6. Dữ liệu ứng tuyển đi đâu

Làm theo đường đi của lead báo giá (R5a), không thêm dịch vụ mới:

1. Form gửi tới `/api/apply.php`.
2. PHP kiểm tra, cấp mã `UV-<yymm>-<số>`, lưu 1 dòng vào MySQL (bảng mới `applications`: mã, vị trí, dữ liệu form, thời điểm đồng ý, thời điểm đã chuyển). File CV lưu ngoài `public_html`, tên file là mã hồ sơ.
3. PHP chuyển hồ sơ và CV sang Apps Script (webhook có mã bí mật như lead). Apps Script ghi 1 dòng vào sheet **"Applicants"** và cất CV vào thư mục Drive của vị trí đó. Apps Script lỗi thì hồ sơ vẫn nằm trong MySQL để gửi lại.
4. PHP gửi 2 email từ info@ qua SMTP có sẵn (R5b):
   - **Cho ứng viên** (tiếng Anh): "We received your application for <vị trí>", mã hồ sơ, các bước tiếp theo, trả lời email này nếu cần.
   - **Cho người tuyển** tới **info@wingx-logistics.vn** (Nhi chốt 20/12/2026): tiêu đề "[New applicant] <vị trí> · <tên>", thông tin ứng viên, nút mở CV trên Drive và mở sheet. CV **không** đính kèm email.
5. Staging: sheet và thư mục Drive thử, email người tuyển có tiêu đề "[STAGING]", không gửi email cho địa chỉ ứng viên thật (chỉ gửi về info@).

### 7. Lưu và xóa

- Hồ sơ lưu 12 tháng từ ngày nộp rồi xóa: lệnh hằng ngày (`purge.php`, R8) xóa dòng `applications` và file CV quá hạn; Apps Script xóa dòng sheet và file Drive quá hạn hằng tuần.
- Trang Privacy policy thêm một mục "Job applicants": thu gì (thông tin form, CV), để làm gì (tuyển dụng), lưu ở đâu (máy chủ web, Google Sheet và Drive của WingX), lưu 12 tháng, quyền xem, sửa, xóa qua info@. Claude soạn, Nhi duyệt trên staging trước khi lên web thật (như R8 mục 3).

### 8. Menu và liên kết

- Chân trang: thêm "Careers" vào hàng link (lấy từ `routes`).
- Menu chính: thêm "Careers" (Nhi chốt 20/12/2026). Thứ tự: Tracking, Careers, About us (Nhi đổi 20/12/2026: Careers trước About us). Desktop nằm trước nút "Get a quote", mobile nằm trong menu mở ra. Nút báo giá vẫn là nút nổi bật duy nhất.
- Trang About có một dòng "We are hiring" trỏ tới `/careers/` khi có vị trí mở.

### 9. Chia PR

- (a) Sanity "Job opening" + trang `/careers/` và `/careers/<slug>/` + JobPosting + sitemap + link chân trang.
- (b) Form ứng tuyển + `/api/apply.php` + bảng `applications` + lưu CV + trang sent/error.
- (c) Apps Script: sheet Applicants, thư mục Drive, email cho ứng viên và người tuyển.
- (d) Xóa quá hạn + mục Privacy "Job applicants".
- Mỗi PR có test trước (Vitest, PHPUnit, Playwright), cập nhật CHANGELOG. Lên web thật khi hosting AZDIGI truy cập được từ nước ngoài.

### 10. Bản tiếng Việt (Nhi duyệt chia việc 20/12/2026)

Lỗi Nhi gặp: ở bản tiếng Việt, bấm "Tuyển dụng" thì ra `/careers/` tiếng Anh và trang đó không có nút đổi ngôn ngữ. Làm theo khung R14:

- Trang: `/vi/tuyen-dung/`, `/vi/tuyen-dung/<slug>/` (cùng slug với bản tiếng Anh), `/vi/tuyen-dung/da-gui/`, `/vi/tuyen-dung/loi/`. Thêm `careers`, `careersSent`, `careersError` vào `VI_PAGES`: menu, chân trang, nút đổi ngôn ngữ, sitemap và hreflang tự có các trang này.
- Sanity "Job opening": ô chữ hiện trên trang thành ô hai ngôn ngữ (`localeString`, `localeText`; các dòng việc, yêu cầu, quyền lợi dùng kiểu mới `localeLines`, không giới hạn số dòng). Slug, ngày đăng, hình thức, trạng thái giữ một bản. Thiếu bản tiếng Việt thì Studio cảnh báo, web dùng tạm bản tiếng Anh và in tên ô lúc build.
- Chữ của 2 vị trí đang mở chuyển sang dạng hai ngôn ngữ ngay trong Sanity (có bản lưu trước khi sửa). Bản tiếng Việt do Claude dịch, Nhi đọc lại trong Studio. Từ viết tắt (SEO, KPI, CRM, B2B) viết đủ ở lần đầu.
- Form ứng tuyển, trang đã gửi và lỗi, dải 5 bước bằng tiếng Việt. Form gửi kèm `lang`; email xác nhận cho ứng viên viết theo ngôn ngữ đó (như email báo giá R14). Email báo ứng viên mới cho người tuyển giữ tiếng Anh, có ghi ngôn ngữ ứng viên dùng.
- Chia PR: (vi-a) dữ liệu hai ngôn ngữ; (vi-b) trang dùng chung cho hai ngôn ngữ; (vi-c) trang tiếng Việt và `VI_PAGES`; (vi-d) email theo ngôn ngữ.

### Nhi đã chốt (20/12/2026)

- "Careers" có ở cả menu chính và chân trang.
- Nội dung 2 JD đưa vào Studio theo bản trên canvas. Đã sửa so với file gốc trên Drive: "WingX Express" thành "WingX Logistics"; bỏ email nhận CV ở tên miền cũ (ứng viên nộp qua form); bỏ "Long An" và "Express" vì chưa đúng với dịch vụ đang chạy.
- Việc của Nhi: tạo thư mục Drive "Applicants" (mỗi vị trí một thư mục con), chia sẻ cho người tuyển; tạo trigger hằng tuần cho sheet Applicants theo RUNBOOK.

### Kiểm tra khi xong

- [ ] `/careers/` hiện đúng các vị trí "Open"; đổi một vị trí sang Closed trong Studio thì sau lần build sau trang đó biến mất khỏi web và sitemap.
- [ ] Google Rich Results Test nhận `JobPosting` trên trang chi tiết, không lỗi.
- [ ] Gửi form trên staging với CV PDF 1 MB: MySQL có dòng, sheet Applicants có dòng, CV nằm trong thư mục Drive đúng vị trí, info@ nhận email "[STAGING] [New applicant] …".
- [ ] File không phải PDF hoặc trên 5 MB bị từ chối ở cả trình duyệt và máy chủ.
- [ ] Playwright 390px và 1280px: thẻ vị trí, thẻ thông tin dính, form, trang sent và error.
- [ ] Hồ sơ thử quá 12 tháng (đổi ngày trong test) bị xóa ở MySQL, file CV, sheet và Drive.

## R16: Nâng cấp trang blog (Nhi duyệt 20/12/2026)

Yêu cầu do phiên nội dung blog gửi, Nhi đồng ý chuyển cả hai nhóm ngày 20/12/2026.

### Mục tiêu

- Blog đã có 12 bài và mỗi ngày thêm 1 bài. Danh sách dài ra, nên khách cần **xem nhanh bài hay nhất** và **không phải cuộn qua cả chục bài** mới tới cuối trang.
- Trang chủ dẫn khách vào blog bằng 4 bài mới nhất.
- Người đọc xong một bài có đường đi tiếp: bài trước, bài sau, bài cùng loạt, chia sẻ cho đồng nghiệp, theo dõi WingX Logistics.
- Mọi thứ mới chạy được cả ở `/blog/` và `/vi/blog/`, dùng chung một khung như R14.

### Hiện trạng (20/12/2026)

- `/blog/` và trang chủ đề dùng chung `BlogPage` → `BlogBrowser` (component chạy trên trình duyệt). Toàn bộ bài nằm sẵn trong HTML, mới nhất trước (`sortPosts`). Bài đầu là thẻ lớn khi ô tìm kiếm trống. Ô tìm kiếm lọc theo tiêu đề và mô tả ngay trên trang.
- Cột phải (`BlogSidebar`): Topics, khung "Need a warehouse or truck…", Recommended. Màn hình hẹp hơn 900 px thì cột phải xuống dưới danh sách, nên trên điện thoại phải cuộn hết bài mới thấy chủ đề.
- 6 chủ đề cố định trong `packages/blog/src/taxonomy.ts`, dùng chung cho Studio, `post:check` và web. 12 bài hiện chỉ dùng 2 chủ đề: Costs and tips (7) và Market news (5).
- Trang bài: mục lục bên trái, khung báo giá bên phải, Nguồn, Related posts (3 bài cùng chủ đề). Chưa có chia sẻ, bài trước/bài sau, ngày cập nhật, loạt bài.
- `ReadTracker` gửi sự kiện `blog_read` khi khách đọc tới 75% trang (R12). Umami chỉ ghi số, web chưa đọc lại số đó.
- Workflow `content-rebuild` đã dựng lại web thật **mỗi ngày lúc 6:00** (R9). Không cần thêm lịch mới để làm tươi số lượt đọc.
- 7 bài có mục cuối "Stay in the loop" mời theo dõi Facebook và LinkedIn. Mục này là H2 nên còn hiện trong mục lục.
- Trang cài đặt chung trong Sanity đã có link LinkedIn và Facebook (chân trang dùng). Chưa có link Zalo.

### 1. Sắp xếp "Mới nhất / Đọc nhiều"

- Ngay trên danh sách bài có 2 nút chọn: **Newest | Most read** (bản Việt: **Mới nhất | Đọc nhiều**). Có ở `/blog/`, trang chủ đề và bản `/vi/` tương ứng.
- **Mặc định là Mới nhất.** HTML luôn xếp theo Mới nhất, nên Google và khách tắt JavaScript thấy đúng thứ tự cũ. Bấm "Đọc nhiều" thì trang xếp lại ngay, không tải lại.
- **Số lượt đọc lấy lúc build** (dựng web), không lấy khi khách mở trang:
  - Gọi API (Application Programming Interface, giao diện lập trình) của Umami Cloud, đọc **lượt xem từng đường dẫn bài** `/blog/<slug>/` và `/vi/blog/<slug>/` trong **90 ngày gần nhất**. Mỗi ngôn ngữ xếp riêng.
  - Chọn lượt xem thay vì sự kiện `blog_read`: lượt xem có nhiều số hơn, nhất là lúc blog còn mới. Khi `blog_read` đủ lớn có thể đổi sang, chỉ sửa một hàm.
  - Bài bằng lượt thì bài mới hơn đứng trước.
  - Hàm xếp hạng là hàm thuần trong `web/src/lib/blog.ts`, có unit test. Phần gọi API nằm riêng một file chỉ chạy lúc build.
- **Không lộ số:** HTML chỉ chứa thứ tự xếp hạng, không chứa số lượt xem. Trang không hiện số lượt đọc.
- **Khóa API Umami:**
  - Nhi tự tạo khóa trong Umami Cloud và dán vào GitHub Secret tên `UMAMI_API_KEY`, đặt ở mức repo để cả web thật và staging cùng đọc được. Claude không xem, không chép khóa.
  - Khóa chỉ truyền vào bước build trong `deploy.yml`, tên biến không có tiền tố `NEXT_PUBLIC_`, nên không bao giờ nằm trong file gửi cho trình duyệt. `.env.example` thêm dòng `UMAMI_API_KEY=` kèm ghi chú.
  - Khóa chỉ cần quyền đọc số liệu.
- **Khi nào quay về Mới nhất:**
  - Không có khóa, API lỗi hoặc quá 10 giây: build vẫn chạy tiếp, ghi một dòng cảnh báo, không có nút "Đọc nhiều".
  - Chưa đủ dữ liệu: dưới 100 lượt xem bài trong 90 ngày, hoặc dưới 5 bài có lượt xem (tính riêng mỗi ngôn ngữ). Khi đó cũng ẩn nút, không hiện nút bấm mà không có tác dụng.
- **Làm tươi số:** dùng lần dựng lại 6:00 mỗi ngày đã có. Mỗi lần Publish bài cũng dựng lại nên số cũng mới theo.
- **Thẻ lớn:** luôn là bài đứng đầu theo cách đang xếp. Đang xem "Đọc nhiều" thì thẻ lớn là bài đọc nhiều nhất.
- Phần này chỉ đọc lại số Umami đã ghi, không thu thêm gì từ khách, nên không phải sửa Privacy.

### 2. Hiện 5 bài, nút "Xem thêm"

- Danh sách hiện **5 bài đầu**, kể cả thẻ lớn. Dưới cùng có nút **"Load more"** (bản Việt: **"Xem thêm"**), mỗi lần bấm hiện thêm 5. Hết bài thì ẩn nút. Không có trang 1, 2, 3.
- **Mọi bài vẫn nằm trong HTML.** Trang dựng đủ bài, JavaScript chạy xong mới ẩn bài thứ 6 trở đi. Google và khách tắt JavaScript thấy đủ danh sách, không có nút.
- Ô tìm kiếm và trang chủ đề tìm trong **toàn bộ bài**, không chỉ 5 bài đang hiện. Kết quả tìm kiếm cũng hiện 5 đầu và có nút "Xem thêm".
- Đổi ô tìm kiếm hoặc đổi cách xếp thì quay về 5 bài đầu.
- Trợ năng: bấm "Xem thêm" thì con trỏ bàn phím nhảy tới bài đầu tiên vừa hiện. Nút không ghi số bài còn lại (Nhi, 23/12/2026).
- Đếm "5 bài" để một chỗ (hằng số `PAGE_SIZE` trong `lib/blog.ts`), có unit test cho hàm cắt danh sách.

### 3. Thêm 3 chủ đề

| Slug | Tiếng Anh | Tiếng Việt |
|---|---|---|
| `e-commerce` | E-commerce | Thương mại điện tử |
| `customs-and-regulations` | Customs and regulations | Hải quan và quy định |
| `warehousing` | Warehousing | Kho bãi |

- Thêm vào `TOPICS` trong `packages/blog/src/taxonomy.ts`. Studio, `post:check` và web tự nhận, không viết lại ở đâu khác.
- Phân biệt với chủ đề cũ: **Our warehouses** là bài giới thiệu từng kho WingX Logistics đang có. **Warehousing** là kiến thức kho bãi chung (chọn kho, thông số kho, vận hành kho).
- Thứ tự trong cột Topics: Market news, E-commerce, Customs and regulations, Warehousing, Costs and tips, By industry, Our warehouses, Why WingX, Glossary. Chủ đề chưa có bài vẫn ẩn như R9.
- Đường dẫn trang chủ đề giữ slug tiếng Anh ở cả hai bản (`/blog/topic/e-commerce/`, `/vi/blog/chu-de/e-commerce/`), theo bảng địa chỉ R14.
- Chủ đề cũ mất hết bài sau khi gắn lại thì trang đó biến mất khỏi web và sitemap. Sau khi phát hành, kiểm tra Search Console không báo lỗi 404 cho trang chủ đề cũ.
- Gộp xong PR có 3 chủ đề này thì báo phiên nội dung blog để gắn lại chủ đề cho bài 08 đến 12 bằng `post:publish --update`.

### 4. Chủ đề dạng nút ngay dưới ô tìm kiếm (điện thoại)

- Màn hình hẹp hơn 900 px: một hàng nút chủ đề ngay dưới ô tìm kiếm, vuốt ngang nếu dài: **All posts** (Tất cả bài), rồi các chủ đề có bài.
- Mỗi nút là link thường tới trang chủ đề, giống cột Topics. Chủ đề đang xem có `aria-current="page"` và nổi bật. Chạy được khi tắt JavaScript.
- Màn hình rộng giữ nguyên cột Topics bên phải, không hiện hàng nút để khỏi lặp.
- Danh sách chủ đề và số bài lấy từ cùng hàm `topicCounts` như cột phải.

### 5. Nút chia sẻ trong bài

> **Đổi 20/12/2026 (Nhi duyệt):** câu mời "Share this article" / "Chia sẻ bài viết này", bên dưới là icon Facebook, LinkedIn, Zalo, sao chép link (thay 4 nút chữ; ngoại lệ icon ghi trong CLAUDE.md). Bấm icon mở popup xem trước: ảnh og:image của bài, tiêu đề, mô tả, link bài và nút sao chép link, rồi nút "Share on <kênh>" / "Chia sẻ lên <kênh>" mới mở trang chia sẻ. Popup đóng bằng Esc hoặc nút Close / Đóng, Tab chỉ đi trong popup. Tắt JavaScript: icon Facebook, LinkedIn mở thẳng trang chia sẻ. Giữ UTM, `ZALO_OA_ID` và sự kiện `blog_share` (gửi khi bấm nút chia sẻ hoặc sao chép trong popup). Các dòng dưới đây về "chỉ có chữ" không còn áp dụng.

- Có **ở hai chỗ** (Nhi chốt 20/12/2026):
  - **Đầu bài:** một hàng nút ngay dưới dòng thông tin (ngày, thời gian đọc), trước khung loạt bài nếu có.
  - **Cuối bài:** ngay sau mục Nguồn, có tiêu đề "Share this post" (bản Việt "Chia sẻ bài này").
  - Hai chỗ dùng chung một component, cùng 4 nút chữ: **Facebook**, **LinkedIn**, **Zalo**, **Copy link** (bản Việt "Sao chép link"). Hàng đầu bài có nhãn ẩn cho trình đọc màn hình "Share this post" để hai nhóm nút không trùng tên vùng (`aria-label` riêng: "Share this post (top)" / "Chia sẻ bài này (đầu bài)").
- **Chỉ có chữ, không logo, không icon của bên thứ ba** (quy tắc brand; ngoại lệ logo chỉ áp dụng ở chân trang).
- **Không tải script của Facebook, LinkedIn hay Zalo.** Không thêm cookie, không làm chậm trang.
  - Facebook, LinkedIn: link mở trang chia sẻ của mạng đó trong tab mới. Chạy cả khi tắt JavaScript.
  - Zalo: Zalo không có link chia sẻ thường như Facebook; nút chia sẻ chính thức của Zalo cần tải script của họ và cần tài khoản Zalo Official Account (OA). WingX Logistics đang xin OA, chưa có (20/12/2026). Trước mắt:
    - Điện thoại có bảng chia sẻ của máy (Web Share): bấm "Zalo" mở bảng đó, khách chọn Zalo.
    - Máy không có: sao chép link và hiện dòng "Link copied. Paste it into Zalo." (bản Việt "Đã sao chép link. Dán vào Zalo để gửi.").
    - Tắt JavaScript thì ẩn nút Zalo và Copy link.
    - **Khi có OA, đổi bằng một dòng cấu hình.** Cách Zalo chia sẻ nằm một chỗ trong `web/src/lib/share.ts`: `ZALO_OA_ID` (để trống là dùng bảng chia sẻ của máy hoặc sao chép link). Điền mã OA thì nút Zalo chuyển sang nút chia sẻ chính thức của Zalo và chỉ lúc đó mới tải script Zalo, chỉ trên trang bài. Mã OA không phải bí mật. Unit test có cả hai trường hợp. Khi bật, chạy lại Lighthouse và xem Privacy có cần thêm Zalo không.
  - Copy link: sao chép địa chỉ bài, báo "Link copied" (bản Việt "Đã sao chép link") trong 3 giây, có `aria-live` cho trình đọc màn hình.
- Link chia sẻ gắn UTM (Urchin Tracking Module, mã nguồn trên link) theo bảng mẫu R12: `utm_source=facebook|linkedin|zalo`, `utm_medium=social`, `utm_campaign=blog-share`. Lead đến từ bài được chia sẻ sẽ hiện nguồn trong sheet Leads. Copy link giữ địa chỉ gọn, không UTM.
- Sự kiện mới `blog_share`, kèm `network` (facebook, linkedin, zalo, copy), `place` (top, bottom) và `slug`. Thêm vào bảng sự kiện R12 và test "chỉ có khóa trong bảng".

### 6. Bài trước, bài sau

- Cuối bài, sau phần chia sẻ, trước Related posts: hai link **"Previous post"** (bài cũ hơn liền trước) và **"Next post"** (bài mới hơn liền sau), mỗi link hiện tiêu đề bài. Bản Việt: "Bài trước", "Bài tiếp theo".
- Xếp theo ngày đăng, trong **toàn bộ bài cùng ngôn ngữ**, không theo chủ đề. Bài mới nhất không có "Bài tiếp theo", bài cũ nhất không có "Bài trước".
- Là link thường, có `rel="prev"` / `rel="next"`. Hàm tìm bài trước và sau có unit test.

### 7. Ngày cập nhật (`updatedAt`)

- Ô mới **không bắt buộc** trong loại Bài viết: **Ngày cập nhật**, tên ô `updatedAt`, dạng ngày `YYYY-MM-DD`. Trong `post.md` và `post.vi.md` cũng viết `updatedAt: 2026-12-22`.
- Mỗi bản ngôn ngữ có ngày cập nhật riêng (sửa bản Anh chưa chắc đã sửa bản Việt).
- `post:check` báo lỗi nếu ngày cập nhật sớm hơn ngày đăng hoặc sau hôm nay. Studio dùng cùng luật trong `packages/blog`.
- Khi có và khác ngày đăng: dòng thông tin đầu bài thêm **"Updated 22 Dec 2026"** (bản Việt **"Cập nhật 22/12/2026"**), định dạng ngày lấy từ `lib/i18n/format.ts`.
- SEO (Search Engine Optimization, tối ưu cho công cụ tìm kiếm): `dateModified` trong JSON-LD Article và `lastmod` trong sitemap dùng ngày cập nhật, không có thì dùng ngày đăng.
- Sắp xếp "Mới nhất" vẫn theo **ngày đăng**, cập nhật bài cũ không đẩy bài lên đầu.
- Báo phiên nội dung blog tên ô `updatedAt` sau khi PR gộp.

### 8. Khung "Follow WingX" ở cột phải

- Khung cố định trong cột phải của `/blog/`, trang chủ đề và trang bài (dưới khung báo giá). Trên điện thoại khung nằm cuối trang như cột phải hiện nay.
- Nội dung (bản Anh và Việt):
  - Tiêu đề: "Follow WingX Logistics" / "Theo dõi WingX Logistics".
  - Một câu: "Get new posts and market updates on LinkedIn and Facebook." / "Nhận bài mới và tin thị trường trên LinkedIn và Facebook."
  - Hai link chữ **LinkedIn**, **Facebook**, lấy địa chỉ từ cài đặt chung trong Sanity (chỗ chân trang đang dùng). Ô nào trống thì ẩn link đó; cả hai trống thì ẩn khung.
  - Không logo, không nói "mỗi ngày" hay hứa tần suất đăng.
- Bấm link gửi sự kiện `contact_click` sẵn có (`type`: linkedin, facebook), không thêm sự kiện mới.
- Khi khung đã lên web thật, phiên nội dung blog bỏ mục "Stay in the loop" khỏi 7 bài (cả bản Việt nếu có) bằng `post:publish --update`.

### 9. Thanh tiến độ đọc

- Thanh mảnh (3 px) nằm sát mép dưới đầu trang (header đang dính trên cùng khi cuộn), chỉ ở trang bài. Chạy từ 0 đến 100% theo **phần thân bài** (từ đầu bài tới hết mục Nguồn), không tính Related posts và chân trang.
- Màu cam #F24405 làm điểm nhấn, đúng quy tắc màu.
- Chỉ là hình trang trí: `aria-hidden="true"`. Tắt JavaScript thì không có thanh.
- Khách bật "giảm chuyển động" (`prefers-reduced-motion`) thì thanh vẫn hiện nhưng không có hiệu ứng trượt.
- Dùng chung một lần lắng nghe cuộn với `ReadTracker`. Hàm tính phần trăm là hàm thuần, có unit test. Mốc 75% của `blog_read` giữ nguyên cách tính cũ để số liệu R12 không bị gãy.

### 10. Loạt bài (series)

- Danh sách loạt bài để **một chỗ trong `packages/blog`**, giống danh sách chủ đề: slug, tên tiếng Anh, tên tiếng Việt. Ví dụ đầu tiên:

| Slug | Tiếng Anh | Tiếng Việt |
|---|---|---|
| `customs-rules-2027` | Customs rules 2027 | Quy định hải quan 2027 |

- Bài viết thêm 2 ô không bắt buộc: `series` (chọn trong danh sách) và `seriesPart` (thứ tự trong loạt, số nguyên từ 1). Trong `post.md`: `series: customs-rules-2027`, `seriesPart: 1`. Bản Việt lấy theo bản Anh, như chủ đề.
- `post:check` báo lỗi khi: loạt không có trong danh sách; có `series` mà thiếu `seriesPart` hoặc ngược lại; hai bài cùng loạt trùng số thứ tự.
- Trên trang bài có loạt: khung ngay dưới dòng thông tin đầu bài, "Part 1 of 2 · Customs rules 2027" (bản Việt "Phần 1/2 · Quy định hải quan 2027"), kèm danh sách các phần theo thứ tự, bài đang đọc được đánh dấu, không phải link. Loạt chỉ có 1 bài đã đăng thì không hiện khung.
- Loạt đầu tiên: phần 1 `cross-border-ecommerce-customs-rules-march-2027`, phần 2 `bonded-warehouse-cfs-new-time-limits`. Phiên nội dung blog gắn bằng `post:publish --update` sau khi PR gộp.
- Thêm loạt mới là sửa một dòng trong `packages/blog`, Claude làm bằng một PR nhỏ khi phiên nội dung cần.

### 11. Trang chủ: khối "Latest insights" (Nhi yêu cầu 20/12/2026)

- Khối mới trên trang chủ, tiêu đề **"Latest insights"** (bản Việt **"Bài viết mới"**), hiện **4 bài mới nhất** theo ngày đăng.
- Mỗi thẻ: **ảnh bìa ở trên, chữ ở dưới** (ảnh bìa đã có chữ nên không đặt chữ đè lên ảnh), chủ đề, ngày đăng, tiêu đề bài. Cả thẻ dẫn tới bài.
- Ảnh bìa giữ nguyên tỉ lệ 1200×630 của bìa, không cắt mất chữ trên bìa. Dùng hàm `coverImage` sẵn có trong `lib/blog.ts`, ảnh tải trễ (`loading="lazy"`).
- Cuối khối có link **"All posts"** (bản Việt **"Xem tất cả bài"**) tới `/blog/` (bản Việt `/vi/blog/`).
- **Đổi 20/12/2026 (Nhi duyệt):** khối là dải thẻ cuộn ngang 8 bài mới nhất (dùng chung component với dải ảnh trang kho, SPEC R8 Đợt 4 mục 3): desktop thấy 4 thẻ, có chuột thì 2 nút mũi tên trước/sau, điện thoại vuốt. Nút "All posts" chuyển lên góc trên bên phải, ngang tiêu đề.
- Desktop 4 thẻ một hàng; tablet 2 cột; điện thoại 1 cột (hoặc vuốt ngang, chọn khi dựng theo mẫu B2).
- Vị trí: gần cuối trang chủ, trước khối kêu gọi báo giá cuối trang.
- `/` lấy bài tiếng Anh, `/vi/` lấy bài tiếng Việt. Ngôn ngữ đó chưa có bài nào thì ẩn khối (trước khi R14 (e) đăng bài tiếng Việt, `/vi/` chưa có khối này). Ít hơn 4 bài thì hiện số bài đang có.
- Chữ mới nằm trong `content/home.ts` dạng `{ en, vi }`. Hàm chọn 4 bài là hàm thuần trong `lib/blog.ts`, có unit test.
- Web chỉ dựng lại khi Publish hoặc lúc 6:00, nên khối tự cập nhật theo bài mới như trang blog.

### Chữ mới (bản Anh và bản Việt)

Mọi chữ mới nằm trong `web/src/content/blog.ts` dạng `{ en, vi }` theo khung R14. Thiếu bản nào thì TypeScript báo lỗi, CI (Continuous Integration, kiểm tra tự động khi mở PR) đỏ.

| Chỗ | Tiếng Anh | Tiếng Việt |
|---|---|---|
| Nút xếp | Newest / Most read | Mới nhất / Đọc nhiều |
| Nhãn nhóm nút xếp (trình đọc màn hình) | Sort posts | Sắp xếp bài |
| Xem thêm | Load more | Xem thêm |
| Chủ đề, nút đầu | All posts | Tất cả bài |
| Chia sẻ | Share this post | Chia sẻ bài này |
| Sao chép | Copy link / Link copied | Sao chép link / Đã sao chép link |
| Zalo không có bảng chia sẻ | Link copied. Paste it into Zalo. | Đã sao chép link. Dán vào Zalo để gửi. |
| Bài trước, sau | Previous post / Next post | Bài trước / Bài tiếp theo |
| Cập nhật | Updated 22 Dec 2026 | Cập nhật 22/12/2026 |
| Loạt bài | Part 1 of 2 | Phần 1/2 |
| Trang chủ | Latest insights / All posts | Bài viết mới / Xem tất cả bài |
| Theo dõi | Follow WingX Logistics / Get new posts and market updates on LinkedIn and Facebook. | Theo dõi WingX Logistics / Nhận bài mới và tin thị trường trên LinkedIn và Facebook. |

Tên chủ đề và tên loạt bài tiếng Việt nằm trong `packages/blog`, không lặp trong `content/blog.ts`.

### Chồng lấn với R14 và thứ tự làm

R14 đang làm (đã gộp a, b1, b2; c1 đang mở PR). Phần blog tiếng Việt là **R14 (e)**: route `/vi/blog/`, chữ blog hai ngôn ngữ, `post:check` kiểm thuật ngữ. R16 chạm đúng các file đó:

| File | R14 | R16 |
|---|---|---|
| `components/blog/BlogBrowser.tsx`, `BlogSidebar.tsx`, `BlogPage.tsx` | (e) nhận ngôn ngữ | (c) xếp, xem thêm, nút chủ đề, khung theo dõi |
| `app/(en)/blog/[slug]/page.tsx` và bản `/vi/` | (e) tạo bản `/vi/` | (d) chia sẻ, bài trước/sau, cập nhật, loạt bài, thanh tiến độ |
| `content/blog.ts` | (e) đổi sang `{ en, vi }` | (c), (d) thêm chữ |
| `packages/blog/src/validate.ts`, đọc `post.md` | (e) kiểm thuật ngữ | (a) `updatedAt`, `series` |
| `lib/sanity.ts` (truy vấn theo ngôn ngữ) | (d) Sanity hai ngôn ngữ | (a) đọc thêm ô mới |
| `lib/analytics.ts` (bảng sự kiện) | không | (d) `blog_share` |

Vì vậy:

- **R16 (b)** không chạm file của R14, làm được ngay sau khi Nhi duyệt và đã có khóa Umami.
- **R16 (e)** (khối trang chủ) chạm `content/home.ts` và component trang chủ. Phần trang chủ tiếng Việt của R14 (b1, b2) đã gộp, nên làm được ngay sau khi Nhi duyệt. Trên `/vi/` khối tự ẩn cho tới khi R14 (e) đăng bài tiếng Việt.
- **R16 (a), (c), (d)** chỉ bắt đầu **sau khi R14 (e) gộp** vào `main` (R14 (d) gộp trước (e) theo thứ tự R14). Làm trước thì hai bên sửa cùng chỗ, dễ ghi đè nhau.
- Mọi phần R16 làm cho cả `/blog/` và `/vi/blog/` cùng lúc, không làm bản Anh trước rồi để bản Việt sau.

### Cách làm

5 PR, test viết trước, mỗi PR dưới khoảng 400 dòng:

- **(a) Dữ liệu bài:** 3 chủ đề mới, ô `updatedAt`, danh sách loạt bài và ô `series`/`seriesPart` (`packages/blog`, Studio, `post:check`, `post:publish`, truy vấn Sanity), `dateModified` và `lastmod`. Test: luật mới trong `validate.ts` có ca đạt và ca lỗi; đọc front matter; sitemap. Gộp xong: báo phiên nội dung blog tên ô và để gắn lại chủ đề bài 08 đến 12 cùng loạt bài đầu tiên.
- **(b) Lượt đọc từ Umami lúc build:** file gọi API chỉ chạy lúc build, hàm xếp hạng, ngưỡng đủ dữ liệu, `deploy.yml` truyền `UMAMI_API_KEY`, `.env.example`. Chưa có giao diện. Test: xếp hạng, bằng lượt, ngưỡng, không có khóa, API lỗi hoặc chậm thì quay về Mới nhất; build không có khóa vẫn xanh.
- **(c) Trang danh sách:** nút Mới nhất / Đọc nhiều, 5 bài và "Xem thêm", nút chủ đề trên điện thoại, khung "Follow WingX". Playwright: tắt JavaScript thấy đủ bài; bật JavaScript thấy 5, bấm thêm thấy 10; tìm kiếm ra bài thứ 12; đổi cách xếp; nút chủ đề ở 390 px; axe không lỗi mức serious.
- **(d) Trang bài:** chia sẻ, bài trước/sau, dòng "Cập nhật", khung loạt bài, thanh tiến độ, khung "Follow WingX", sự kiện `blog_share`. Playwright: hàng chia sẻ có ở cả đầu bài và cuối bài, link chia sẻ có UTM đúng ở cả hai chỗ, Copy link báo đã sao chép, `ZALO_OA_ID` trống thì không tải script Zalo, bài trước/sau đúng thứ tự, không tải script của bên thứ ba, axe không lỗi mức serious.
- **(e) Trang chủ "Latest insights":** khối 4 bài mới nhất ở `/` và `/vi/`. Test: unit cho hàm chọn bài (đủ 4, ít hơn 4, không có bài); Playwright ở 1440 px và 390 px, ảnh bìa ở trên chữ, link "All posts" đúng ngôn ngữ, axe không lỗi mức serious.
- CHANGELOG mỗi PR. Phát hành khi hosting vào được từ nước ngoài (lỗi AZDIGI từ 19/12/2026). Trước đó gộp vào `main` và xem trên staging khi staging chạy được.

### Ngoài R16

- Hiện số lượt đọc trên trang.
- Trang riêng cho từng loạt bài (`/blog/series/<slug>/`).
- Đăng ký nhận bài qua email (cần form mới và sửa Privacy).
- Bật nút chia sẻ chính thức của Zalo và link Zalo trong khung "Follow WingX": làm khi WingX Logistics có OA (chỉ điền `ZALO_OA_ID` và thêm ô link Zalo trong cài đặt chung).
- Đổi cách tính 75% của `blog_read`.

### Việc Nhi làm

- Tạo khóa API trong Umami Cloud (chỉ đọc nếu Umami cho chọn) và tự dán vào GitHub Secret `UMAMI_API_KEY` ở mức repo. Báo Claude "đã dán", không gửi khóa qua chat.
- Duyệt chữ mới trong bảng "Chữ mới" (hoặc để Claude dùng như trên, theo cách R14 "không duyệt từng trang").

### Nhi đã chốt (20/12/2026, qua phiên nội dung blog)

1. Thẻ lớn tính là 1 trong 5 bài đầu (thẻ lớn và 4 thẻ nhỏ).
2. Mặc định xếp theo "Mới nhất". Nút "Đọc nhiều" chỉ xuất hiện khi đã có khóa API Umami.
3. "Đọc nhiều" tính theo **lượt xem trang bài trong 90 ngày**, không dùng `blog_read`.
4. Đã có khóa nhưng chưa đủ dữ liệu (dưới 100 lượt xem hoặc dưới 5 bài có lượt xem): **ẩn nút "Đọc nhiều"**. Nhi không trả lời câu này nên dùng mặc định Claude đề xuất.
5. Zalo OA đang xin, chưa có. Trước mắt nút Zalo mở bảng chia sẻ của điện thoại hoặc sao chép link. Có OA thì đổi bằng một dòng cấu hình `ZALO_OA_ID` (mục 5).
6. Nút chia sẻ có **ở cả đầu bài và cuối bài** (mục 5).
7. Danh sách loạt bài nằm **trong code** (`packages/blog`), như chủ đề, để Nhi không phải quản lý gì thêm.

Không còn câu hỏi mở.

Mặc định Claude đề xuất, Nhi không cần chốt nếu đồng ý: tên và slug 3 chủ đề mới, thứ tự chủ đề ở mục 3, 5 bài mỗi lần "Xem thêm", UTM `blog-share`, thanh tiến độ 3 px màu cam, "Mới nhất" xếp theo ngày đăng.

### Xong khi (R16)

- [ ] `/blog/`, trang chủ đề và bản `/vi/` hiện 5 bài, "Xem thêm" thêm 5; tắt JavaScript vẫn đủ bài trong HTML; tìm kiếm ra được cả bài chưa hiện.
- [ ] Có khóa Umami và đủ dữ liệu thì có nút "Đọc nhiều" xếp đúng; không có khóa thì build vẫn xanh và trang xếp Mới nhất. HTML không chứa số lượt xem, file gửi cho trình duyệt không chứa khóa.
- [ ] 3 chủ đề mới có trong Studio và trên web; bài 08 đến 12 đã được gắn lại chủ đề.
- [ ] Ở 390 px có hàng nút chủ đề ngay dưới ô tìm kiếm.
- [ ] Trang bài có hàng chia sẻ ở đầu bài và cuối bài: Facebook, LinkedIn, Zalo, Copy link bằng chữ, không tải script bên thứ ba khi chưa có `ZALO_OA_ID`; sự kiện `blog_share` ghi trong Umami.
- [ ] Trang bài có bài trước/bài sau, dòng "Cập nhật" khi có `updatedAt`, khung loạt bài cho 2 bài "Customs rules 2027", thanh tiến độ đọc.
- [ ] Khung "Follow WingX" có ở cột phải; mục "Stay in the loop" đã bỏ khỏi các bài.
- [ ] Trang chủ có khối "Latest insights" với 4 bài mới nhất, ảnh bìa ở trên, chữ ở dưới, link tới `/blog/`; `/vi/` hiện bài tiếng Việt khi đã có.
- [ ] Playwright + axe cho trang danh sách và trang bài, cả bản Anh và bản Việt, không lỗi mức serious.

## R17: Biểu đồ và thẻ số liệu dạng chữ trong blog (Nhi duyệt 20/12/2026)

Nhi hỏi ngày 20/12/2026: các biểu đồ trong blog có đổi sang dạng chữ, giữ nguyên kiểu dáng được không, vì hình làm mất SEO (Search Engine Optimization, tối ưu cho công cụ tìm kiếm).

### Mục tiêu

- Con số, mốc thời gian, checklist trong bài nằm trong **HTML dạng chữ thật** thay vì chữ vẽ trong ảnh PNG. Google đọc được và xếp hạng theo chữ đó. Công cụ AI (ChatGPT, Perplexity, AI Overviews của Google) trích được số kèm link về WingX Logistics.
- **Giữ kiểu dáng** của các hình hiện nay: thẻ trắng, tiêu đề, số lớn kiểu chữ đơn cách (mono), nhãn cam nhỏ, đường kẻ chia dòng.
- Bản tiếng Việt chỉ cần viết lại chữ trong `post.vi.md`, không phải làm thêm một bộ hình `-vi`.
- Chữ nét trên điện thoại, phóng to không vỡ, trang nhẹ hơn.

### Hình làm SEO yếu đi ở đâu

- Google không dùng chữ nằm trong ảnh để xếp hạng trang. Con số trong hình không giúp bài lên khi khách tìm đúng con số đó.
- Công cụ AI hiếm khi trích số từ ảnh.
- Hình hiện nay đã có `alt` và chú thích chi tiết, nên Google vẫn hiểu hình nói gì. Vì vậy hình không làm "mất" SEO, chỉ yếu hơn chữ thật. Đổi sang chữ là nâng cấp, không phải sửa lỗi gấp.

### Hiện trạng (20/12/2026)

- 12 bài đã đăng có **57 hình đồ họa** (không tính ảnh bìa và 12 ảnh chụp). Mỗi hình có 2 file, `-en.png` và `-vi.png`.
- Nội dung bài chỉ có 4 loại khối: đoạn văn và tiêu đề, `figure` (ảnh), `pullQuote`, `callout`. `post:check` cấm bảng Markdown và yêu cầu đưa bảng vào dạng hình.
- Hình được đánh số tự động ("Figure 1.") và có dòng "Source:" bên dưới (`PostBody.tsx`).
- Font đơn cách JetBrains Mono trong `packages/ui/tokens.css` mới khai báo phần chữ Latin, nên chữ có dấu tiếng Việt sẽ hiện bằng font khác. Gói hand-off đã có file `jetbrains-mono-vietnamese-500-normal.woff2`.

Phân loại 57 hình:

| Loại | Số hình | Ví dụ | Làm gì |
|---|---|---|---|
| Thẻ số liệu | 10 | 3 dự án của trung tâm logistics, tỉ lệ lấp đầy 99,1%, khảo sát chi phí, quy định hàng giá trị thấp | Đổi sang khối `stats` |
| Checklist, danh sách việc | 12 | checklist trước Tết, câu hỏi trước khi ký hợp đồng kho, bộ hồ sơ hải quan | Đổi sang khối `checklist` |
| Mốc thời gian | 11 | luật mới hiệu lực 1/3/2027, lịch nghỉ Tết, các bước sau khi mở tờ khai | Đổi sang khối `timeline` |
| Biểu đồ thanh | 11 | phí DEM/DET (Demurrage/Detention, phí lưu container tại cảng/ngoài cảng) theo ngày, giá thuê theo tỉnh, phân luồng xanh/vàng/đỏ, giá dầu | Đổi sang khối `bars` |
| Thẻ dịch vụ có ảnh chụp | 8 | FTL (Full Truckload, thuê nguyên xe), LTL (Less than Truckload, hàng lẻ ghép xe), kho lạnh, kho ngoại quan | Đổi sang khối `card`, giữ ảnh chụp |
| Bảng so sánh | 2 | kho ngoại quan và CFS (Container Freight Station, kho gom và tách hàng lẻ), chọn FTL/LTL/chặng cuối | Đổi sang khối `table` |
| Sơ đồ khó vẽ lại | 3 | đồng hồ phí DEM/DET, mặt cắt kho hiện đại, bản đồ loại hàng và loại kho | **Giữ là hình** |

### 1. Sáu khối mới

Mỗi khối là một **hình có số thứ tự** như `figure` hiện nay: đánh số chung với hình ảnh ("Figure 3."), bắt buộc có `caption` (chú thích) và `credit` (nguồn), hiện "Source: …" bên dưới. Toàn bộ chữ là chữ HTML, không có ảnh, trừ ảnh chụp trong `card`.

| Khối | Gồm | HTML |
|---|---|---|
| `stats` | tiêu đề, dòng phụ (không bắt buộc), 1 đến 6 mục; mỗi mục có tên, số lớn, ghi chú (không bắt buộc), nhãn ngày (không bắt buộc) | danh sách định nghĩa `<dl>` |
| `checklist` | tiêu đề, 2 đến 10 việc | danh sách đánh số `<ol>`, số kiểu "01" như cột Recommended |
| `timeline` | tiêu đề, 2 đến 10 mốc; mỗi mốc có ngày hoặc nhãn và nội dung | `<ol>`, ngày đúng chuẩn thì dùng `<time datetime>` |
| `bars` | tiêu đề, đơn vị, kiểu (`single`, `grouped`, `stacked`, `range`), tên các nhóm nếu có, 2 đến 12 dòng số | `<table>`; thanh vẽ bằng CSS trong ô, số là chữ thật |
| `card` | ảnh chụp (file, alt, nguồn ảnh), tiêu đề, 2 đến 6 dòng "nhãn: nội dung" | `<figure>` có ảnh và `<dl>` |
| `table` | dòng tiêu đề cột, 2 đến 8 dòng, 2 đến 4 cột | `<table>` có `<th scope>` |

Ghi chú về `bars`:
- Độ dài thanh tính từ số, lớn nhất là 100%. Chữ hiện trên thanh là chữ tác giả viết ("VND 0.45 million"), không tự định dạng lại, để giữ đúng cách viết trong bài.
- Kiểu `range` vẽ thanh từ số nhỏ tới số lớn (ví dụ giá thuê USD 3 đến 4.5/m²).
- Có `<caption>` cho trình đọc màn hình. Trình đọc màn hình đọc được cả bảng số mà không cần nhìn thanh.

### 2. Viết trong `post.md`

Thêm vào cú pháp `:::` của R9b. Mỗi dòng mục dùng dấu `|` để ngăn các phần. Ví dụ hình 2 bài "HCMC logistics hub":

```text
::: stats
title: Three big projects behind the hub plan
subtitle: Investment and size as reported
item: Can Gio International Transshipment Port | about VND 128,873 billion (about USD 4.99 billion) | 571 ha, 7.5 km of main quay. Design capacity about 4.8 million TEU by 2030 and 16.9 million TEU by 2047. | Investors approved 29 Apr 2026
item: Cai Mep Ha general and container terminal | nearly USD 2 billion | About 351 ha, one of the sub-zones inside the new Free Trade Zone. | Named at the 16 Dec 2026 forum
item: Ho Chi Minh City Free Trade Zone | 4,174 ha | Ports, a logistics centre, rail terminals and industrial land around Cai Mep Ha. | Set up 23 Jul 2026
caption: Three big projects behind the hub plan
credit: WingX Logistics, from reports listed in sources 1 to 3.
:::

::: bars
title: Asking rent, ready-built warehouses, Q3 2026
unit: VND per m² per month
type: single
row: Ho Chi Minh City | 150000 | VND 150,000
row: Dong Nai | 110000 | VND 110,000
caption: ...
credit: ...
:::
```

(Số trong ví dụ `bars` chỉ minh họa cú pháp, không phải số thật.)

- `post:check` kiểm tra:
  - đủ ô bắt buộc và số mục nằm trong giới hạn ở bảng mục 1;
  - mỗi dòng có đúng số phần; ô số của `bars` là số;
  - `range` có số nhỏ không lớn hơn số lớn;
  - bản Việt có đủ các khối như bản Anh, cùng loại và cùng thứ tự.
- Bảng Markdown (`|` đầu dòng) vẫn bị cấm ngoài khối `::: table`. Thông báo lỗi đổi thành "dùng khối ::: table".
- Các quy tắc nội dung áp dụng cho chữ trong khối như cho đoạn văn: không có "cheapest" hay "rẻ nhất", không tên chủ kho, thuật ngữ viết tắt trong bản Việt giải thích ở lần đầu (R14 mục 8).
- Studio có 6 loại khối tương ứng để sửa sau khi đăng. Luật kiểm tra dùng chung một chỗ trong `packages/blog`, như R9b.

### 3. Giao diện

- Dựng theo kiểu các hình PNG hiện nay (ảnh Nhi gửi ngày 20/12/2026):
  - thẻ nền trắng bo góc;
  - tiêu đề đậm, dòng phụ màu nhạt;
  - số lớn dùng font đơn cách, màu Midnight;
  - nhãn ngày dùng font đơn cách cỡ nhỏ, màu cam #F24405 (điểm nhấn, đúng quy tắc màu);
  - các mục cách nhau bằng đường kẻ mảnh.
  Chỉ dùng token trong `packages/ui/tokens.css`. Không dùng thẻ glass, để không vượt giới hạn 1 thẻ glass mỗi màn hình.
- Thêm phần chữ tiếng Việt của JetBrains Mono: chép file `jetbrains-mono-vietnamese-500-normal.woff2` từ gói hand-off sang `packages/ui`, thêm `@font-face` đúng cách token đang khai báo. Số và nhãn có dấu trong bản Việt hiện đúng font.
- Ở 390 px:
  - số lớn tự xuống dòng;
  - nhãn ngày chuyển xuống dưới tên mục;
  - `bars` giữ thanh trong khung;
  - `table` cuộn ngang trong khung riêng, không làm cả trang cuộn ngang.
- Không cần JavaScript. In trang ra giấy vẫn đủ số.

### 4. Chuyển bài cũ

- Phiên nội dung blog làm, bằng `post:publish --update`. Mỗi bài đổi cả `post.md` và `post.vi.md`.
- **Bài đầu tiên làm mẫu:** "HCMC logistics hub: what changes and when" (4 hình: dự án, mốc thời gian, hai con số hôm nay, việc nên làm). Nhi xem trên staging, đồng ý kiểu dáng thì chuyển 11 bài còn lại.
- 3 sơ đồ ở bảng phân loại giữ là hình.
- File PNG cũ giữ trong thư mục `WINGX/blog/<slug>/`, không xóa. Ảnh trong Sanity không còn dùng thì để nguyên, không xóa.
- Bài mới từ khi R17 lên web dùng khối chữ cho mọi loại trên. Chỉ sơ đồ mới vẽ thành hình.
- Chỉ đổi cách trình bày. Số liệu, câu chữ và nguồn giữ đúng như bài đã duyệt. Phát hiện số sai thì báo Nhi, không tự sửa trong lúc chuyển.

### Chồng lấn và thứ tự làm

R17 sửa cùng chỗ với hai việc đang chờ:

| File | Việc khác | R17 |
|---|---|---|
| `packages/blog/src/markdown.ts`, `validate.ts` | R14 (e) kiểm thuật ngữ; R16 (a) `updatedAt`, `series` | 6 khối mới, luật kiểm tra |
| `studio/schemaTypes/post.ts` | R16 (a) ô mới | 6 loại khối |
| `components/blog/PostBody.tsx`, `post.module.css`, `lib/post-body.ts` | R14 (e) trang bài tiếng Việt | hiện 6 khối, đánh số hình |

Vì vậy R17 bắt đầu **sau khi R14 (e) và R16 (a) gộp**. Làm cùng lúc thì ba bên sửa chung một file, dễ ghi đè nhau.

### Cách làm

3 PR code và việc chuyển bài. Test viết trước, mỗi PR dưới khoảng 400 dòng:

- **(a) Dữ liệu:** 6 khối trong schema Studio, đọc cú pháp `:::` mới, luật `post:check`, tạo NDJSON (bản dữ liệu nhập vào Sanity). Test: mỗi khối có ca đạt, ca thiếu ô, ca sai số phần, ca vượt giới hạn; bản Việt khác loại hoặc khác thứ tự khối thì báo lỗi.
- **(b1) Giao diện `stats`, `checklist`, `timeline`, `table`** và font tiếng Việt. Playwright trên bài mẫu trong `tests/fixtures`: chữ có trong HTML, hình đánh số liên tục, ở 390 px không cuộn ngang cả trang; axe không lỗi mức serious.
- **(b2) Giao diện `bars` và `card`.** Unit test hàm tính độ dài thanh (single, grouped, stacked, range, số 0). Playwright và axe như trên.
- **(c) Chuyển bài:** phiên nội dung blog, theo mục 4. Không phải PR vào repo.
- CHANGELOG mỗi PR. Lên staging tự động khi gộp. Web thật chỉ đổi khi Nhi đồng ý phát hành tag mới.

### Ngoài R17

- Biểu đồ đường, biểu đồ tròn, bản đồ.
- Vẽ lại 3 sơ đồ còn giữ là hình.
- Dữ liệu có cấu trúc riêng cho bảng số (Dataset).
- Cho khách tải số liệu về (CSV).

### Nhi đã chốt (20/12/2026, "Duyệt, theo mặc định")

1. Chuyển cả 12 bài cũ, làm bài mẫu "HCMC logistics hub" trước.
2. Giữ 3 sơ đồ là hình: đồng hồ phí DEM/DET, mặt cắt kho, bản đồ loại hàng và loại kho.
3. Dựng khối chữ theo kiểu các hình PNG hiện nay.

### Xong khi (R17)

- [ ] Studio và `post:check` nhận 6 khối mới, có test cho từng luật.
- [ ] Bài mẫu "HCMC logistics hub" trên staging: con số, mốc và việc nên làm là chữ HTML, kiểu dáng giống hình cũ ở 1440 px và 390 px; Nhi xem và đồng ý.
- [ ] 12 bài, cả bản Anh và bản Việt, đã chuyển. Chỉ còn ảnh chụp và 3 sơ đồ là hình.
- [ ] Chữ tiếng Việt trong số và nhãn dùng đúng font đơn cách.
- [ ] Playwright và axe cho trang bài có đủ 6 khối, không lỗi mức serious.

## R18: Sửa theo góp ý của Nhi (Nhi duyệt 20/12/2026)

Nguồn: Google Doc "WingX - Feedback website wingx-logistics.vn (18/12/2026)" và Google Sheet "WingX Logistics – Danh sách 8 kho" (dòng 1–6; kho 7 Thủ Đức và kho 8 Quận 10 chưa triển khai, không đưa lên web). Nhi đã chốt phạm vi và các mặc định ngày 20/12/2026 ở phiên chính. Mọi mục làm cho cả bản Anh và bản Việt.

### Mục tiêu

- Khách Việt vào web thấy tiếng Việt trước.
- Khách gửi được yêu cầu ngay trên trang đang xem: báo giá mở trong cửa sổ popup, có trang Liên hệ và nút liên hệ luôn ở cạnh phải.
- Thông tin 6 kho đúng theo sheet ở mọi chỗ trên web.
- Giọng văn tích cực, khẳng định; bỏ mọi chỗ hứa giá tức thì.

### 1. Chung

1. **Logo WingX Logistics to hơn** ở đầu trang và chân trang (desktop cao khoảng 40 px thay 32 px, mobile khoảng 34 px; số cuối chốt khi xem ảnh chụp). Đầu trang không cao thêm quá 8 px.
2. **Tiếng Việt là ngôn ngữ mặc định.**
   - Bản Việt chuyển từ `/vi/...` lên gốc: `/kho-bai/`, `/van-tai/`, `/tron-goi/`, `/gioi-thieu/`, `/bao-gia/`, `/tra-cuu/`, `/tuyen-dung/`, `/blog/`, `/chinh-sach-bao-mat/`... Bản Anh chuyển xuống `/en/`: `/en/warehouse/`, `/en/about/`... Đổi một chỗ là bảng `web/src/lib/i18n/routes.ts`; menu, nút đổi ngôn ngữ, breadcrumb, sitemap, hreflang, canonical đều lấy từ đó.
   - `hreflang`: `vi` → bản ở gốc, `en` → bản `/en/`, `x-default` → bản Việt. `<html lang>`, `og:locale`, trang 404 theo đúng thư mục.
   - **Chuyển hướng 301** trong `hosting/common.htaccess`: `/vi/x/` → `/x/`; địa chỉ tiếng Anh cũ `/warehouse/...`, `/transport/`, `/all-in-one/`, `/about/`, `/quote/...`, `/tracking/`, `/privacy/`, `/careers/...`, `/blog/topic/...` → `/en/...`. Giữ query (`?service=...`, UTM).
   - **Không chuyển hướng được 2 nhóm** vì địa chỉ cũ của bản Anh nay là địa chỉ của bản Việt: trang chủ `/` và blog `/blog/`, `/blog/<slug>/` (cả 12 bài đang dùng chung slug cho hai bản). Các địa chỉ này hiện bản Việt, có `hreflang` chỉ sang bản Anh và nút đổi ngôn ngữ. Google sẽ tự cập nhật sau vài tuần. *(Nhi đã chốt.)*
   - Nút đổi ngôn ngữ dùng **cờ** Việt Nam và Vương quốc Anh (SVG nhỏ, có chữ ẩn "Tiếng Việt" / "English" cho trình đọc màn hình), thay chữ EN | VI.
   - **Điện thoại và mọi khổ có nút ba gạch (đến 1080 px)** *(Nhi thêm 20/12/2026)*: một nút đổi ngôn ngữ nằm ở đầu trang, ngay cạnh nút ba gạch, ngoài menu. Một chạm: đang ở bản Việt thì sang đúng trang bản Anh, đang ở bản Anh thì sang bản Việt. Nút hiện cờ và mã của ngôn ngữ **sẽ chuyển sang** ("EN" trên trang Việt, "VI" trên trang Anh) để đọc thành hành động. Tên cho trình đọc màn hình "EN: Switch to English" / "VI: Chuyển sang tiếng Việt" (bắt đầu bằng chữ đang hiện, WCAG 2.5.3); vùng bấm 44×44 px. Bỏ nút đổi ngôn ngữ trong menu. Từ 1081 px giữ hai cờ cạnh nút báo giá như trên.
   - Script kiểm tra sau build: mọi link nội bộ trong `out/` trỏ tới trang có thật; mọi địa chỉ cũ trong sitemap v1.13.1 trả 301 tới đúng trang mới hoặc thuộc 2 nhóm ở trên.
   - **Rà sau phát hành (20/12/2026):**
     - Địa chỉ `/en/...` không có đang hiện trang 404 tiếng Việt: máy chủ (LiteSpeed) bỏ qua `ErrorDocument` nằm trong `<If>`. Sửa: bỏ khối `<If>`; bản tải lên có thêm `/en/.htaccess` chỉ một dòng `ErrorDocument 404 /en/404/index.html` (nguồn `hosting/en.htaccess`, ghép bởi `scripts/release-files.mjs`). Vẫn trả mã 404. Script dừng nếu bản build thiếu `404.html` hoặc `en/404/index.html`.
     - `/warehouse` (không có `/` cuối) đi 2 lần 301. Sửa: địa chỉ cũ tiếng Anh không có đường dẫn con thì chuyển thẳng tới bản có `/` cuối, một lần.
3. **Trang Liên hệ** `/lien-he/` (EN `/en/contact/`), thêm "Liên hệ" / "Contact" vào menu chính, menu mobile và chân trang.
   - Nội dung: email info@wingx-logistics.vn, hotline, Zalo, LinkedIn, Facebook (icon kèm link), địa chỉ văn phòng Đồng Xoài (22C Đồng Xoài, Phường Tân Bình, TP.HCM, lấy từ Sanity), bản đồ tới văn phòng, form "Cần hỗ trợ?" có captcha (mục 10).
   - Bản đồ: ảnh tĩnh và nút "Mở Google Maps"; chỉ tải khung Google Maps khi khách bấm (giữ tốc độ trang và không tải cookie bên thứ ba trước khi khách chọn).
   - Form: họ tên, công ty (không bắt buộc), email, số điện thoại (không bắt buộc), chủ đề (Báo giá, Hỗ trợ đơn hàng, Hợp tác, Khác), nội dung. Gửi tới `api/contact.php`: kiểm tra captcha, lưu MySQL bảng mới `contact_messages` (migration `005_contact_messages.sql`), gửi email tới info@wingx-logistics.vn (Reply-To là email khách, Nhi chốt 20/12/2026), xóa sau 12 tháng như lead. Email trả lời khách: "WingX sẽ liên hệ lại sớm nhất có thể". Trang Privacy thêm một đoạn về form liên hệ (Claude viết, Nhi duyệt trong Studio).
   - **Trước khi làm, Claude dựng 3 demo bố cục** (ảnh chụp 1440 px và 390 px, cả hai ngôn ngữ), Nhi chọn 1. Ghi lựa chọn vào đây rồi mới làm.
   - **Nhi chọn mẫu A (hai cột: thông tin + bản đồ bên trái, form bên phải), 20/12/2026.** Nhi sửa thêm cùng ngày:
     - Hotline và Zalo gộp một dòng vì dùng chung một số: nhãn "Hotline · Zalo", giá trị là số (lấy từ Sanity như chân trang), hai nút nhỏ "Gọi hotline" / "Call hotline" (`tel:`) và "Nhắn Zalo" / "Chat on Zalo" (link Zalo, kèm icon Zalo).
     - Bố cục đều: desktop hai cột bằng nhau (1fr 1fr); đáy cột trái (thẻ thông tin rồi bản đồ) thẳng hàng với đáy thẻ form, bản đồ giãn ra lấp phần còn lại (có chiều cao tối thiểu). Từ 390 px xếp dọc: thông tin, bản đồ, form.
4. **Nút liên hệ nổi** ở cạnh phải, luôn hiện khi cuộn. Bấm thì xổ dọc 4 nút: Zalo, Email, LinkedIn, Facebook; Esc hoặc bấm ra ngoài thì đóng.
   - Nhi đổi 20/12/2026: nút dùng icon chat (bóng thoại tròn, đuôi ở góc dưới trái, 3 chấm bên trong), vẽ theo kiểu utility (nét 1,75, màu trắng trên nền cam) vì bộ icon thương hiệu chưa có icon chat. File `web/public/icons/wingx-chat-white.svg`. Tên nút giữ "Liên hệ WingX" / "Contact WingX"; các kênh trong menu giữ icon riêng.
   - Zalo mở `https://zalo.me/<hotline>` (số lấy từ Sanity, bỏ khoảng trắng) cho tới khi có OA; `ZALO_OA_ID` trong `web/src/lib/share.ts` giữ nguyên. LinkedIn, Facebook, email lấy từ Sanity như chân trang.
   - Mobile: nút tròn góc dưới phải, không che nút gửi của form và popup báo giá (ẩn khi popup đang mở). Tôn trọng `prefers-reduced-motion`.
   - Tới 1080 px (thêm 20/12/2026, PR R18 (m)): nút gọn 48 × 48 px; chân trang chừa chỗ ở cuối để link cuộn lên khỏi nút. Khi đè lên bảng, ô form, nút, nút chính, nhãn chọn, iframe hoặc phần tử có `data-float-avoid` thì nút mờ đi và không bấm được, hết đè thì hiện lại; không ẩn khi menu của nút đang mở hoặc nút đang có focus.
   - Icon Zalo, LinkedIn, Facebook dùng lại file đã duyệt ở R16 mục 5 và chân trang; icon email kiểu utility (ngoại lệ đã có trong CLAUDE.md).
   - Umami: sự kiện `contact_click` với `channel` (zalo, email, linkedin, facebook) và `place` (float, footer, contact).
5. **Chân trang** thấp hơn rõ rệt (mục tiêu: cao không quá khoảng 60% bản hiện tại ở 1440 px).
   - Dòng thuộc về: "WingX Logistics là thương hiệu thuộc Công ty Cổ phần Đầu tư WingX" / "WingX Logistics is part of WingX Investment Joint Stock Company", kèm logo WingX Holdings. Logo gốc trắng trên nền trong suốt: dùng thẳng trên nền tối của chân trang, xuất bản WebP và PNG nhỏ (cao 32–40 px, 2x). Nếu chân trang đổi nền sáng thì làm bản tối. File để ở `web/public/brand/`, alt "WingX Holdings".
   - Một cụm chữ nhỏ duy nhất: văn phòng Đồng Xoài, mã số thuế, điện thoại, email (giá trị hiện có trong Sanity).
   - **Bỏ** số giấy phép vận tải 792665629/GPKDVT và dòng trụ sở chính khỏi chân trang (ô trong Sanity giữ nguyên, chỉ không hiện; dữ liệu có cấu trúc của trang dùng địa chỉ văn phòng).
   - Tên công ty tiếng Việt: ô mới `legalNameVi` trong "Thông tin chung" ("Công ty Cổ phần Đầu tư WingX"). Ô cũ `legalName` giữ cho bản Anh.
   - **Nhi chọn mẫu 1 (4 cột), 20/12/2026.** Thay bố cục một hàng ở trên; dữ liệu, sự kiện Umami (`place=footer`), chỗ chừa cho nút liên hệ nổi và cách ẩn ô trống giữ nguyên. Chân trang cao hơn bản một hàng (không quá bản trước R18, 379 px ở 1440 px); mục tiêu 60% ở trên không áp dụng cho mẫu 1.
     - Cột 1: logo, ngay dưới là nút LinkedIn, Facebook. Không có dòng giới thiệu dưới logo (Nhi bỏ, 20/12/2026).
     - Cột "Dịch vụ" / "Services": Kho bãi, Vận tải, Trọn gói, Tra cứu đơn hàng, Nhận báo giá.
     - Cột "Công ty" / "Company": Giới thiệu, Tuyển dụng, Blog (khi có bài), Liên hệ.
     - Cột "Liên hệ" / "Contact": hotline (`tel:`), email (`mailto:`), văn phòng, mã số thuế (lấy từ Sanity, ô trống thì bỏ).
     - Hàng dưới, sau đường kẻ mảnh: logo WingX Holdings và dòng thuộc công ty mẹ bên trái, "Chính sách bảo mật" bên phải (khi trang Privacy có).
     - Đến 800 px: cột 1 và cột Liên hệ trải hết chiều ngang, Dịch vụ và Công ty cạnh nhau; hàng dưới xếp dọc. 801–1080 px: lưới 2×2. Link trắng, gạch chân khi hover hoặc focus. Link liên hệ cao ít nhất 24 px, vùng bấm không chồng nhau; logo WingX Holdings giữ tỉ lệ.
6. **Giọng văn tích cực, khẳng định** trên toàn web, ví dụ "Chúng tôi cam kết những gì chúng tôi làm tốt nhất" thay cho "chúng tôi nói thật những gì chưa làm được". Không đổi sự thật: vẫn không hứa thời gian phản hồi, không hứa tracking.
   - **Rà sau phát hành (20/12/2026):**
     - "được trả lời nhanh như nhau" (trang chủ, thẻ "Tận tâm" ở About) nghe như hứa trả lời nhanh, còn "the same reply time" vẫn nói về thời gian. Cả hai bản viết lại thành "được chăm sóc như nhau" / "the same care", không nhắc tốc độ hay thời gian.
     - Mô tả trang Kho bỏ vế "diện tích trống cập nhật <ngày>" / "free space checked <date>". Câu "ảnh thật, diện tích trống thật" ở About và trang chủ bỏ phần diện tích trống (mục 17: không hiện số diện tích trống nữa).
     - Mô tả About "có giá trước khi đặt" / "prices shown before you book" giữ nguyên. Câu này đúng: trang kho hiện giá thuê từ (bảng giá trong Sanity), và báo giá qua email ghi đủ phí trước khi khách đặt. Đây không phải giá tức thì.
     - Trang chủ, khối 4 thẻ giá trị (Nhi sửa 20/12/2026, chữ của Nhi): tiêu đề "Mỗi lời hứa đều có bằng chứng ở mặt sau." đổi thành "Đặt chữ tín lên hàng đầu."; bản Anh "Every promise has proof on the back." đổi thành "Trust comes first.". Đoạn dẫn và 4 thẻ giữ nguyên, chỉ sửa nhẹ cho tự nhiên. Bản Việt trang About rà lại cho tự nhiên; Nhi không cần duyệt trước, danh sách trước → sau ghi trong PR.
     - About, khối giá trị (4 thẻ): trên điện thoại lưới 2 cột làm tiêu đề "Accountable", "Transparent" tràn ra ngoài thẻ (Nhi báo 20/12/2026, iPhone 390 px). Dưới 600 px lưới còn 1 cột; thẻ có `min-width: 0`, tiêu đề được ngắt dòng ở bất kỳ đâu nếu vẫn quá dài. Playwright kiểm tra ở 390 và 360 px rằng nội dung không rộng hơn thẻ, trên các lưới thẻ ở trang chính.
7. **Bỏ mọi khung ước tính giá** ở Home và trang kho, bỏ câu "See warehouse prices instantly" / "Xem giá ngay trên web" và mọi câu hứa giá tức thì (cả ở Tracking, menu, mô tả trang, dữ liệu có cấu trúc). Gỡ code khung ước tính và test của nó; `packages/pricing` và bảng giá trong Sanity giữ nguyên cho báo giá qua email. Blog: đã rà 24 bài trên Sanity production ngày 20/12/2026, không bài nào nhắc khung ước tính, nên phiên nội dung blog không phải sửa.

### 2. Báo giá

8. **Mọi nút báo giá mở popup ngay trên trang đang xem**, chỉ có form đúng ngữ cảnh:
   - Trang kho và trang từng kho: form Kho (chọn sẵn kho đang xem).
   - Trang Vận tải: form Vận tải (chọn sẵn dịch vụ của tab đang xem).
   - Trang Trọn gói: form theo gói khách bấm (mục 11).
   - Home, About, Blog và đầu trang: popup mở bước chọn dịch vụ.
   - Popup: Esc và nút Đóng, Tab chỉ đi trong popup, trả focus về nút đã bấm, cuộn trang khóa khi mở, mobile chiếm toàn màn hình. Gửi xong hiện lời cảm ơn trong popup (sự kiện `lead_submitted` giữ nguyên). Tắt JavaScript: nút vẫn là link tới `/bao-gia/?service=...` như hiện nay.
   - `/bao-gia/` (`/en/quote/`) giữ làm trang dự phòng, dùng chung một form.
9. **Trang `/bao-gia/`:** chọn dịch vụ xong thì ẩn khối 3 lựa chọn, chỉ còn form của dịch vụ đó và link nhỏ "Đổi dịch vụ". Vào bằng link có `?service=` thì vào thẳng form.
   - **9a. Thẻ chọn dịch vụ dạng danh sách (Nhi thêm 20/12/2026).** Khối "Bạn cần dịch vụ nào?" / "What do you need?" ở trang báo giá và popup: mỗi thẻ có danh sách `<ul>`, 3 thẻ cao bằng nhau, danh sách bám mép trên.
     - Chỉ thuê kho / Warehouse only: "Thuê theo m²", "Thuê theo pallet" / "Rent by m²", "Rent by pallet".
     - Chỉ vận tải / Transport only, viết tắt đứng đầu: "FCL – Hàng nguyên container", "LCL – Hàng lẻ ghép container", "FTL – Thuê nguyên xe tải", "LTL – Hàng lẻ ghép xe" / "FCL – Full container load", "LCL – Less than container load", "FTL – Full truckload", "LTL – Less than truckload". Viết tắt nằm trong `<abbr>` có tên tiếng Anh đầy đủ lấy từ bảng thuật ngữ (R14 mục 8).
     - Trọn gói / All in one: "Kho + vận tải", "Thủ tục hải quan", "Kéo container từ cảng về kho", "Một hợp đồng, một hóa đơn" / "Warehouse + transport", "Customs clearance", "Container haulage from port to warehouse", "One contract, one invoice".
   - **9b. Form trọn gói: hải quan và kéo container từ cảng (Nhi thêm 20/12/2026, "Thêm vào form").** Chỉ dịch vụ All in one / Trọn gói, ở trang báo giá và popup, hai ngôn ngữ. Một bước mới sau phần vận tải:
     - Ô tick "Cần làm thủ tục hải quan" / "Need customs clearance" và "Cần kéo container từ cảng về kho" / "Need container haulage from port to warehouse". Cả hai không bắt buộc.
     - Tick kéo container thì hiện ô chọn "Cảng" / "Port", không bắt buộc: Cát Lái, Cái Mép – Thị Vải, Hiệp Phước, Khác / Other (mặc định "Chưa rõ" / "Not sure yet"). Danh sách nằm trong `packages/quote/options.json` (`aio_port`, `service_aio`).
     - Dữ liệu tương thích ngược: lead cũ và client cũ không gửi các ô này vẫn hợp lệ, mặc định rỗng. PHP kiểm tra (ô tick chỉ nhận "yes" hoặc rỗng, cảng phải trong danh sách); bỏ tick kéo container thì không lưu cảng; dịch vụ khác không lưu các ô này. MySQL: migration `004_lead_aio.sql` thêm cột có giá trị mặc định.
     - Apps Script nhận các ô: sheet Leads ghi "Cần thêm: …" trong cột Vận tải; dashboard ghi dòng "Cần thêm" trong phần khách điền; email báo giá gửi khách ghi dòng "Also needed" / "Cần thêm" trong phần yêu cầu. Chưa thêm dòng giá riêng cho hải quan và kéo container (chưa có giá, Nhi chốt sau).
     - Nhi chốt 20/12/2026, "giữ nguyên cả 3 điểm": (1) R18 không thêm email báo lead mới cho WingX hay email xác nhận cho khách; hải quan và kéo container hiện ở sheet Leads, dashboard và dòng "Cần thêm" trong email báo giá. (2) Không có dòng giá hải quan, kéo container; Nhi báo giá tay. (3) Form tiếng Anh giữ tên riêng của cảng (Cát Lái, Cái Mép – Thị Vải, Hiệp Phước), chỉ "Khác" thành "Other".
10. **Captcha Cloudflare Turnstile** cho form báo giá và form liên hệ.
    - Khóa site (công khai) trong biến `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (ghi vào `.env.example`, GitHub variable theo môi trường). Khóa bí mật chỉ nằm trong `wingx-config.php` trên hosting, **Nhi tự tạo và tự dán**; Claude không đọc file này.
    - `api/lead.php` và `api/contact.php` gọi `siteverify` của Cloudflare; sai hoặc thiếu mã thì từ chối (400) và trang báo lỗi kèm email. Cloudflare không trả lời được thì vẫn nhận lead và ghi log, để không mất khách (Nhi chốt 20/12/2026). Chưa cấu hình khóa (máy dev, test) thì bỏ qua bước này, có PHPUnit cho cả hai trường hợp. Giữ bẫy honeypot và thời gian điền tối thiểu đang có.
    - Script Turnstile chỉ tải khi popup hoặc form hiện ra, chế độ "managed" (thường không cần khách bấm). Trang Privacy thêm Cloudflare vào danh sách bên xử lý.
11. **Sửa lỗi gói "Kho + vận tải"** ở trang Trọn gói và trang Kho: nút của gói này luôn mở form Kho + vận tải. Thêm giá trị dịch vụ mới `warehouse-transport` vào `packages/quote/options.json` (một nguồn cho web, PHP, Apps Script): form gồm phần kho và phần vận tải, không có phần thông quan. Gói "Trọn gói" mở form Trọn gói; "Chỉ thuê kho" mở form Kho. Dashboard và email báo giá hiện tên "Kho + vận tải" / "Warehouse + transport". Test: unit cho `quoteHref` và validate, Playwright bấm mỗi gói 5 lần liên tiếp đều ra đúng form (lỗi cũ xảy ra "có khi").
    - Nhi sửa 20/12/2026 (sau v1.14.0): 3 gói ở trang Kho và trang Trọn gói là **Chỉ thuê kho | Chỉ vận tải | Trọn gói** / **Warehouse only | Transport only | All in one**, giống 3 lựa chọn của form báo giá. Gói giữa mở form Vận tải (`transport`), nội dung chỉ nói vận tải. Gói Trọn gói ghi "Kho và vận tải, một hợp đồng, một hóa đơn" thay "Mọi thứ trong gói Kho + vận tải". Dịch vụ `warehouse-transport` giữ trên form, PHP và Apps Script cho link cũ, không còn gói nào mở nó.

### 3. Home

12. **Hero mới.**
    - VI: tiêu đề "Giao hàng đa kênh – Thiết kế riêng cho bạn, quản lý trên một nền tảng"; dòng dưới "Một kho, một tồn kho, giao cho mọi kênh bán".
    - EN: "Omni-channel Delivery – Tailored for you, run on one platform"; "One warehouse. One inventory. Every sales channel."
13. **"Why one partner" viết lại quanh "All services – One invoice" / "Mọi dịch vụ – Một hóa đơn"**: kho, vận tải, thông quan, kéo container và giao hàng gom về một đầu mối, một hóa đơn. Không giới hạn "3 dịch vụ" hay "3 nhà cung cấp".
14. **"Move" đổi thành "deliver"** ở Services, "What you can hold us to", How it works và các chỗ khác (bản Việt: "chở/chuyển" → "giao"). Bước 3 How it works: "We store and deliver" / "Chúng tôi lưu kho và giao hàng". Giữ "move-in date" (ngày nhập kho) vì là nghĩa khác.
15. **Khối ước tính giá đổi thành "WingX khác biệt thế nào" / "How WingX is different"**, 3 ý:
    - **Công nghệ:** WingX có đội công nghệ riêng, tự phát triển phần mềm phục vụ khách (OMS, WMS, TMS).
    - **Giải pháp trọn gói:** nhiều dịch vụ trên một nền tảng.
    - **Kết nối:** mạng lưới kho và vận tải rộng khắp cả nước.
    Icon lấy trong bộ icon thương hiệu, không vẽ mới.
    - **Thẻ minh họa trên điện thoại (Nhi yêu cầu 20/12/2026):** thẻ minh họa (mock card) chỉ có nghĩa khi đứng cạnh chữ trên màn hình rộng. Từ 767 px trở xuống ẩn hẳn (`display: none`): không chiếm chỗ, trình đọc màn hình không đọc. Máy tính bảng (768 px) và máy tính giữ nguyên. Dùng một lớp chung `.mock-card` trong `globals.css`, không viết CSS riêng cho từng trang. Không dùng cho thứ có thông tin hay hành động thật: nút, form, bảng khoảng cách, bản đồ, bảng giá, số liệu có nguồn, dòng viết đủ thuật ngữ. Hiện áp dụng cho hình "một hóa đơn" (`InvoiceStage`) ở khối "Mọi dịch vụ – Một hóa đơn" trang chủ và hero trang Trọn gói.
    - **Nhi sửa 20/12/2026:** thẻ "Công nghệ" dài hơn hẳn hai thẻ kia. Chữ mới dùng danh sách gạch đầu dòng (`<ul>`); bản Việt không giải nghĩa tiếng Anh (ngoại lệ ở R14 mục 8):
      - VI: "WingX có đội công nghệ riêng, tự phát triển phần mềm cho khách hàng:" • "OMS – quản lý đơn hàng" • "WMS – quản lý kho" • "TMS – quản lý vận tải".
      - EN: "WingX has its own tech team building software for customers:" • "OMS – order management" • "WMS – warehouse management" • "TMS – transport management".
      - Playwright: ở 1440 px, 3 thẻ cao chênh nhau không quá khoảng 15%.
16. **Bản đồ mạng lưới kho:** sửa ghim theo vị trí mới (Bình Chánh ở KCN Lê Minh Xuân 3; Sóng Thần 3 ở KCN VSIP 2, Tân Phước Khánh, Tân Uyên; **R23 đổi lại: KCN Sóng Thần 3, Thủ Dầu Một**). Thêm khoảng cách ước tính từ mỗi kho tới 4 điểm:
    - cảng Cát Lái;
    - sân bay Tân Sơn Nhất;
    - sân bay Long Thành;
    - cụm cảng Cái Mép – Thị Vải (ghi thuộc TP.HCM, **không** ghi Đồng Nai).
    Số đo theo đường bộ trên Google Maps, làm tròn tới 5 km, ghi "khoảng"; nguồn và ngày đo lưu trong Sanity và hiện chú thích nhỏ "Khoảng cách đường bộ ước tính, Google Maps, <ngày>". Nhi xem bảng số trước khi đưa lên.

### 4. Kho

17. **Tên và thông tin 6 kho theo sheet (cột C)**, kiểu "Kho + địa danh", ở mọi chỗ: Home, trang Kho, trang từng kho, "Kho khác", ô chọn kho trong form, tên tiếng Việt, dữ liệu có cấu trúc (schema.org).

    | Mã | Tên VI | Tên EN | Khu vực (VI) | Dịch vụ |
    |---|---|---|---|---|
    | AS | Kho An Sương | An Suong Warehouse | An Sương, QL1A (Quận 12 cũ), TP.HCM | eCom FFM, Retail FFM, DC |
    | DG → BC | Kho Bình Chánh | Binh Chanh Warehouse | KCN Lê Minh Xuân 3, Bình Chánh, TP.HCM | Hóa chất nguy hiểm (DG) |
    | HP | Kho Hiệp Phước | Hiep Phuoc Warehouse | KCN Hiệp Phước, Nhà Bè, TP.HCM | eCom FFM, Retail FFM, DC; có dock |
    | ST1 | Kho Sóng Thần 1 | Song Than 1 Warehouse | KCN Sóng Thần 1, Dĩ An (Bình Dương cũ) | eCom FFM, DC |
    | ST3 | Kho Sóng Thần 3 | Song Than 3 Warehouse | KCN VSIP 2, Tân Phước Khánh, Tân Uyên (Bình Dương cũ); R23 đổi thành KCN Sóng Thần 3, Thủ Dầu Một (Bình Dương cũ) | eCom FFM, Retail FFM, DC; có dock |
    | LD | Kho Long Đức | Long Duc Warehouse | KCN Long Đức, Long Thành, Đồng Nai | eCom FFM, Retail FFM, DC, Ngoại quan/CFS, TMĐT xuyên biên giới; có dock |

    - Diện tích: "Linh hoạt theo nhu cầu" / "Flexible to your needs" cho cả 6 kho; không hiện số diện tích trống nữa.
    - PCCC: "Tự động"; riêng Bình Chánh "Hệ thống chữa cháy nước và foam chuyên dụng". An ninh: "CCTV, bảo vệ 24/7". Phần mềm: OMS, WMS, TMS (viết đủ lần đầu theo bảng thuật ngữ).
    - Kho hóa chất: slug đổi `dangerous-goods` → `binh-chanh`, 301 từ `/en/warehouse/dangerous-goods/`, `/warehouse/dangerous-goods/` và `/vi/kho-bai/dangerous-goods/`. Mã kho giữ `DG` trong dữ liệu để lead cũ và dashboard không lệch.
    - Thuật ngữ mới thêm vào bảng R14 mục 8 trước khi dùng: DC (Distribution Center, kho phân phối), FFM (Fulfillment, xử lý đơn hàng), CFS (Container Freight Station, kho gom hàng lẻ), DG (Dangerous Goods, hàng nguy hiểm), OMS, WMS, TMS nếu chưa có.
    - **Dữ liệu Sanity dùng chung với web thật**, nên làm theo 2 bước để bản v1.13.1 không hỏng khi `content-rebuild` chạy:
      - *Bước A (trước phát hành, chỉ thêm):* ô mới không bắt buộc `serviceTags` (danh sách mã: `ecom-ffm`, `retail-ffm`, `dc`, `bonded-cfs`, `dg-chemical`, `cross-border`, `docking`), `hubDistances` (mỗi dòng: điểm đến, số km; kèm `distancesSource`, `distancesAsOf`), `minLeaseMonths`, `areaNote`. Bản cũ bỏ qua ô lạ nên không hỏng. Điền giá trị cho 6 kho.
      - *Bước B (ngay sau khi tag phát hành lên web thật):* chạy script đổi tên, khu vực, slug `binh-chanh`, mô tả dịch vụ. Script có chế độ chạy thử, lưu bản sao trước khi ghi, chạy lại không đổi gì thêm. Trước bước B, code mới đọc ô mới và vẫn chạy với dữ liệu cũ (test cả hai).
18. **Trang Kho (tổng):**
    - "Bonded or cross-border" → "Bonded or CFS" / "Ngoại quan hoặc CFS".
    - Bộ lọc theo dịch vụ (chọn nhiều): DC, Retail FFM, eCom FFM, Hóa chất nguy hiểm (DG), Ngoại quan/CFS, TMĐT xuyên biên giới. **Không có** mục "Hóa chất" thường. Lọc không tải lại trang, địa chỉ ghi `?dv=dc,ecom-ffm` để chia sẻ được; tắt JavaScript thì hiện đủ 6 kho.
    - Thẻ kho chỉ hiện các dịch vụ kho đó làm (nhãn), không hiện thông số.
    - Bấm cả thẻ (ảnh, tên) đều vào trang kho, không chỉ nút "Xem kho". Một link bao trùm thẻ, không lồng link.
    - **Rà sau phát hành (20/12/2026):** bộ lọc ẩn trong HTML tĩnh rồi hiện khi JavaScript chạy xong, đẩy thẻ kho xuống (CLS khoảng 0,25 trên điện thoại). Sửa: bộ lọc có sẵn trong HTML tĩnh, chỉ ẩn khi trình duyệt tắt JavaScript (lớp `.js` trên `<html>` gắn từ `<head>`). Playwright: thẻ đầu không dịch chuyển, CLS dưới 0,1.
19. **Kho Bình Chánh:** thêm "Thời gian thuê tối thiểu 3 tháng" / "Minimum lease: 3 months" ở phần thông tin chính (từ ô `minLeaseMonths`).
    - **Bố cục "Thông tin chính" trang từng kho: mẫu A (Nhi chọn 20/12/2026).**
      - Hàng 4 ô số liệu (dl/dt/dd): Diện tích, Thuê tối thiểu (không có thì "Thuê tối thiểu" theo bảng giá như cũ), Loại hàng, Bốc xếp; mỗi ô có icon utility (storage, schedule, pallet, trucking), nhãn mờ ở trên, giá trị chữ thường (không mono). Desktop 4 cột, ≤768 px 2 cột. Ô trống không hiện; diện tích số quá hạn vẫn ẩn như R8.
      - Dưới là 2 thẻ trắng cạnh nhau (khoảng 1fr / 1.15fr, điện thoại xếp dọc), không thêm bóng, không glass.
      - Thẻ trái "Dịch vụ tại kho" / "What this warehouse does": dịch vụ là nhãn tròn (nền orange-5, viền orange-20, chữ orange-150); dòng viết đủ thuật ngữ nằm ngay dưới các nhãn; ghi chú kho giữ nguyên; tiêu đề nhỏ "An toàn và hệ thống" / "Safety and systems" với danh sách ✓ (màu CTA) gồm PCCC, An ninh, Hệ thống, lấy nguyên chữ từ Sanity, mỗi dòng có nhãn nhỏ. Dòng trống bỏ; trống hết thì bỏ cả khối.
      - Thẻ phải "Khoảng cách tới cảng và sân bay": mỗi dòng có nhãn, thanh ngang dài theo km / km lớn nhất (trang trí, aria-hidden) và chữ "khoảng … km"; điện thoại thì thanh xuống dòng riêng. Chú thích nguồn giữ dưới danh sách; không có dữ liệu thì ẩn thẻ.
20. Giữ ảnh kho hiện tại; ảnh mới thay sau, không thuộc R18.

### 5. Trang khác

21. **Trọn gói:** hero "Mọi dịch vụ – Một hóa đơn" / "All services – One invoice". Thêm 2 dịch vụ **thủ tục hải quan** và **kéo container từ cảng về kho** vào trang Trọn gói và khối Trọn gói trên trang Kho. Không viết lại thành "3 dịch vụ".
22. **About:** tiêu đề "How WingX works" nói về **đối tác chiến lược** (WingX hợp tác với các chủ kho đối tác và nhà xe để vận hành trọn gói cho khách), bỏ câu "We do not own warehouses". Khối cam kết viết khẳng định, tích cực.
23. **Tracking:** đổi thành tra cứu theo **số vận đơn (bill number)**, vẫn "Sắp ra mắt". Không gọi API của TMS (có nhưng chưa mở). Ô nhập kiểm tra định dạng số vận đơn như hiện nay kiểm tra mã: đúng định dạng thì báo chưa mở và mời email; sai thì nhắc kiểm tra. Không gửi mã đi đâu. Bỏ khối "Ước tính giá" trên trang này.
    - Định dạng số vận đơn (Nhi chốt 20/12/2026, "làm theo mặc định"): chữ, số và dấu gạch ngang, 6–20 ký tự, không phân biệt hoa thường; bỏ khoảng trắng hai đầu và viết hoa trước khi kiểm. Số container cũng khớp. Sai định dạng thì báo lỗi ngay dưới ô (hai ngôn ngữ). Khi API của TMS mở thì siết lại theo định dạng thật.
    - **Rà sau phát hành (20/12/2026):** lỗi định dạng gắn với ô nhập: ô có `aria-invalid="true"` và `aria-describedby` trỏ cả gợi ý lẫn câu báo lỗi, để trình đọc màn hình đọc lỗi khi focus vào ô.
24. **Careers:** thẻ vị trí có hiệu ứng như thẻ bài blog: nổi lên khi rê chuột, ảnh phóng nhẹ, tên chuyển màu #C43A0E. Có cả khi focus bằng bàn phím. `prefers-reduced-motion` thì không chuyển động, chỉ đổi màu.
25. Đầu trang tiếng Việt xuống dòng ở 901–1050 px: đã có PR R14 [#173](https://github.com/WINGXLOGISTICS/wingx-web/pull/173) đang mở; R18 không làm lại. Nếu #173 chưa gộp khi R18 sẵn sàng phát hành thì báo phiên chính.
27. **Khối chọn dịch vụ vận tải trên điện thoại** (trang Vận tải và phần vận tải của trang Trọn gói, cả hai ngôn ngữ). Nhi góp ý 20/12/2026: "giao diện điện thoại khi chọn dịch vụ đó thì info phải hiện ra liền … list service chiếm full độ dài màn hình r thì info phía dưới change đâu thấy, suggest trên điện thoại bấm cái nào là info xổ xuống luôn"; "Cái điểm thứ 2 cũng bị ở trang all in one phần vận tải nhé".
    - Tới 900 px (khổ khối xếp dọc): dạng xổ xuống. Chi tiết mở ngay dưới dòng vừa bấm; mỗi lúc chỉ mở một mục, mục đầu mở sẵn, bấm lại mục đang mở thì đóng. Nút thật (`<button>`, `aria-expanded`, `aria-controls`), khung chi tiết là vùng (`region`) đặt tên theo nút; Enter và Space đóng mở. Sau khi mở chỉ cuộn khi dòng vừa bấm ra khỏi màn hình (`scrollIntoView`, `block: 'nearest'`). Nhãn "Đang chạy" / "Sắp có" giữ trên từng dòng; nút báo giá trong khung vẫn chọn sẵn dịch vụ đó (`?tr=`).
    - Trên 900 px giữ tab như cũ. Một component (`ServicePicker`), một nguồn dữ liệu, mỗi lúc chỉ một cây DOM. Không có JavaScript: hiện đủ các khung như cũ. Khối này chưa có link sâu chọn sẵn dịch vụ (hash hay tham số), nên không có gì phải giữ.
26. **Trang Vận tải, đầu trang** (Nhi góp ý 20/12/2026: "Page vận tải phần giới thiệu trên cùng nên có bullet point các dịch vụ"). Câu giới thiệu dài một dòng với 4 thuật ngữ viết đủ đổi thành một câu ngắn, danh sách gạch đầu dòng (`<ul>`) rồi câu mời báo giá. Nút báo giá và link "Xem tất cả dịch vụ" giữ nguyên.
    - Bản Việt: "Một đội vận tải lo cả tuyến Bắc – Nam lẫn khu vực phía Nam:" / FCL – hàng nguyên container / LCL – hàng lẻ ghép container / FTL – thuê nguyên xe / LTL – hàng lẻ ghép xe / "Gửi tuyến đường, WingX báo giá qua email." Dùng ngoại lệ danh sách ngắn ở R14 mục 8.
    - Bản Anh: "One transport team for North–South routes and across southern Vietnam:" / FCL – full container / LCL – shared container / FTL – full truck / LTL – shared truck / "Send your route and get a price by email."

### Nhi đã chốt (20/12/2026, "Duyệt, theo mặc định")

1. Trang chủ `/` và 12 bài blog không thể chuyển hướng 301 sang `/en/` vì cùng địa chỉ với bản Việt (mục 1.2). **Chấp nhận: các địa chỉ này hiện bản Việt, có hreflang và nút sang bản Anh.**
2. Gói "Kho + vận tải" dùng giá trị dịch vụ mới `warehouse-transport` (mục 11), dashboard và email có thêm loại này. **Đồng ý.**
3. Khoảng cách: Claude đo trên Google Maps, làm tròn 5 km, ghi "khoảng"; Nhi xem bảng trước khi lên web (mục 16). **Đồng ý.**
4. Form liên hệ lưu MySQL 12 tháng và gửi email về info@ (mục 3); trang Privacy thêm form liên hệ và Cloudflare. **Đồng ý.**

### Việc của Nhi

- Tạo tài khoản Cloudflare và widget Turnstile (tên miền wingx-logistics.vn, staging.wingx-logistics.vn, localhost), gửi Claude **khóa site** (công khai). Tự dán **khóa bí mật** vào `wingx-config.php` của web thật và staging. Claude gửi các bước cụ thể khi tới PR (f).
- Chọn 1 trong 3 demo trang Liên hệ.
- Xem bảng khoảng cách và bản Việt của các câu mới.

### Cách làm

PR nhỏ, test viết trước, mỗi PR dưới khoảng 400 dòng (không tính file đổi tên, ảnh). Thứ tự:

- **(a) SPEC R18** (PR này).
- **(b) Dữ liệu kho bước A:** schema Studio, script điền ô mới, bảng thuật ngữ. Unit test script (chạy thử, chạy lại).
- **(c) Đổi địa chỉ ngôn ngữ:** chuyển thư mục route, `routes.ts`, hreflang, sitemap, `html-lang`, 404, chuyển hướng 301, cờ ở nút đổi ngôn ngữ. Playwright: mỗi trang có hreflang đúng; script kiểm 301 và link nội bộ.
- **(d) Bỏ khung ước tính giá** và chữ hứa giá tức thì; khối "WingX khác biệt thế nào".
- **(e) Nội dung:** hero, "Mọi dịch vụ – Một hóa đơn", "deliver", About, Trọn gói (hải quan, kéo container), Tracking.
- **(f) Turnstile** trong PHP và form báo giá (PHPUnit trước).
- **(g) Popup báo giá**, trang `/bao-gia/` ẩn 3 lựa chọn, sửa gói Kho + vận tải (`warehouse-transport`).
- **(h) Trang Kho:** bộ lọc dịch vụ, thẻ chỉ có dịch vụ, cả thẻ là link; trang kho: dịch vụ mới, thuê tối thiểu, khoảng cách; ghim bản đồ.
- **(i) Chân trang, logo, nút liên hệ nổi.**
- **(j) Trang Liên hệ** (sau khi Nhi chọn demo) và `api/contact.php`.
- **(k) Careers hover.**
- Sau khi các PR gộp và staging xanh: báo phiên chính để xin Nhi "phát hành". Ngay sau khi tag lên web thật: chạy **bước B** dữ liệu kho, kiểm tra web thật.
- Sau phát hành: rà toàn web ở 390, 768, 1440 px cả hai ngôn ngữ; link, 301, sitemap, hreflang; form chỉ thử trên staging; khả năng tiếp cận (axe), Lighthouse; `scripts/check-bots.mjs`. Sửa rồi báo.

### Xong khi (R18)

- [ ] Vào `wingx-logistics.vn` ra bản Việt; `/en/` ra bản Anh; mọi địa chỉ cũ (trừ 2 nhóm ở mục 1.2) trả 301 đúng trang.
- [ ] Không còn khung ước tính giá hay câu hứa giá tức thì ở bất kỳ trang nào (kiểm bằng tìm chữ trong `out/`).
- [ ] Mọi nút báo giá mở popup đúng form; gói Kho + vận tải luôn ra form Kho + vận tải.
- [ ] Gửi form báo giá và liên hệ trên staging: thiếu hoặc sai captcha thì bị từ chối ở máy chủ; đúng thì lưu và gửi email "[STAGING]".
- [ ] 6 kho đúng tên, khu vực, dịch vụ, PCCC theo sheet ở mọi chỗ; `/en/warehouse/dangerous-goods/` chuyển về `binh-chanh`.
- [ ] Chân trang thấp hơn, có dòng thuộc Công ty Cổ phần Đầu tư WingX và logo WingX Holdings, không còn giấy phép vận tải và trụ sở chính.
- [ ] axe không lỗi mức serious; Lighthouse không thấp hơn v1.13.1 quá 3 điểm ở mục nào.

## Thư báo lead mới cho info@ (Nhi giao 21/12/2026)

Người trực info@ xem dashboard và webmail lúc 9:00, 13:30, 16:30; lead mới chưa có báo hiệu nào. Hướng dẫn nội bộ ghi việc này là đề xuất cần dev.

- Sau khi lead báo giá lưu MySQL thành công (`api/lead.php`), gửi 1 email tới info@: tiêu đề `[New lead] <WX-YYYY-NNNN> · <công ty, không có thì tên>`, Reply-To là email khách nếu có.
- Nội dung (chữ tiếng Anh như thư báo liên hệ, ứng viên): mã, dịch vụ, tóm tắt yêu cầu (kho, vận tải, hàng hóa, cần thêm, ghi chú cắt ở 400 ký tự), ước tính VND/tháng chưa VAT nếu Apps Script tính được (doPost trả về cột "Ước tính"), nút "Mở dashboard duyệt báo giá".
- Địa chỉ dashboard lấy từ ô không bắt buộc `dashboard_url` trong `wingx-config.php`; trống thì thư không có nút.
- Email lỗi chỉ ghi log; lead vẫn lưu và khách vẫn nhận "đã gửi". Ngoài production tiêu đề có `[STAGING]`.
- Không đổi thư gửi khách: báo giá vẫn gửi từ dashboard.

## R19: Web tự dựng lại khi Publish mọi nội dung trong Sanity (Nhi duyệt 21/12/2026)

Trước R19 chỉ bài blog tiếng Anh gọi dựng lại (R9). Kho, vị trí tuyển dụng, "Thông tin chung", bài tiếng Việt, chính sách bảo mật phải chờ lần chạy 6:00 hoặc bấm tay.

1. **Loại gọi dựng lại:** mọi loại tài liệu web đọc: `post` (Anh và Việt), `jobOpening`, `warehouse`, `warehousePriceTable`, `transportService`, `stat`, `privacyPolicy`, `siteSettings`. Gồm Tạo, Sửa, Xóa và Unpublish. Không gồm ảnh tải lên riêng (`sanity.imageAsset`): ảnh chỉ hiện khi tài liệu chứa nó được Publish.
   - Danh sách và chuỗi filter chỉ ở `scripts/sanity-webhook.mjs`. Test so danh sách với loại tài liệu trong `studio/schemaTypes` và kiểm tra RUNBOOK ghi đúng chuỗi filter.
2. **Chỉ bản đã Publish:** webhook bỏ chọn "Trigger webhook when drafts are modified"; filter bỏ `drafts.**` và `versions.**` (bản trong Content Release chưa phát hành).
3. **Gộp lần Publish liền nhau:** khi nhận webhook, `content-rebuild` đợi 60 giây rồi mới gọi dựng; concurrency `content-rebuild` có `cancel-in-progress: true`, nên Publish mới hủy lần đang đợi. Publish liền nhiều lần, mỗi lần cách nhau dưới 1 phút, thì chỉ dựng 1 lần. Lần 6:00 và chạy tay không đợi. Workflow `deploy` giữ như cũ.
4. **Web thật chỉ dựng từ tag:** như R9, web thật dựng từ tag `v*` mới nhất, không bao giờ từ `main`. Staging dựng từ `main`.
5. **Nhi sửa webhook trong Sanity manage** (đổi Name và Filter, giữ token): các bước và chuỗi filter ở docs/RUNBOOK.md, mục "Tự dựng lại khi Publish". Claude không vào Sanity manage, không xem token.

Tiêu chí xong:

- [ ] Publish kho, vị trí tuyển dụng, Thông tin chung, bài tiếng Việt: trong vòng 5 phút web thật đổi theo.
- [ ] Gõ bản nháp không gọi dựng lại.
- [ ] Publish liền nhiều lần trong 1 phút chỉ dựng 1 lần.
- [ ] Web thật luôn dựng từ tag `v*` mới nhất.

## R20: SEO trên trang dịch vụ (Nhi đồng ý 23/12/2026)

Audit 23/12/2026: kỹ thuật và tốc độ tốt, nhưng tiêu đề trang dịch vụ quá chung ("Kho bãi | WingX Logistics"), trang dịch vụ mỏng và chưa có hỏi đáp, schema thiếu trường. R20 thay R13 mục 6 (mô tả trang Vận tải, Trọn gói, trang Kho và từng kho) và R13 mục 7 (hỏi đáp chờ 10 lead).

1. **Tiêu đề và mô tả trang** (chỉ thẻ trên Google, không đổi H1, menu, breadcrumb):
   - Tiêu đề nêu dịch vụ và địa danh. Đuôi "| WingX Logistics" chỉ ghép khi cả câu tối đa 65 ký tự (`brandedTitle`).
   - Trang từng kho dựng từ Sanity (`lib/warehouse-seo.ts`): dịch vụ, tên kho, khu vực, tỉnh thành; bản Việt ghi "Bình Dương cũ". Mô tả: khu vực, giá từ, diện tích, thời gian thuê, điểm gần nhất, tối đa 160 ký tự.
   - Câu dẫn `/kho-bai/` nói rõ "cho thuê kho tại TP.HCM và Đồng Nai".
2. **Hỏi đáp** trên Kho bãi, Vận tải, Trọn gói, hai ngôn ngữ, 4 đến 6 câu mỗi trang (`content/faq.ts`), kiểu gập mở như trang Tra cứu, chữ nằm trong HTML dựng sẵn.
   - Chỉ trả lời điều đã có trên web, SPEC hoặc Sanity. Số kho, giá từ, khoảng cách, tuyến, cách tính giá lấy từ Sanity; thiếu thì bỏ câu đó.
   - Không nói WingX có fulfillment, không hứa thời gian phản hồi, không nêu tên chủ kho.
3. **Schema:**
   - Organization: điện thoại +84, `addressLocality`, `areaServed`, bản Việt dùng `legalNameVi`. Không khai `openingHoursSpecification`: Nhi để nguyên giờ hiện có (hồ sơ Google 8:00–17:00, trang Tuyển dụng 9:00–18:00). Khi cần thì điền `site.officeHours`. Không có `geo` vì chưa kiểm được tọa độ đúng số 22C.
   - Trang từng kho: thêm `Service` có khu vực (dòng đang hiện trên trang) và giá từ. Kho là của chủ kho đối tác nên không khai LocalBusiness hay chi nhánh.
4. **Blog, link, sitemap:**
   - Hai trang Blog và trang tuyển dụng hai ngôn ngữ có tiêu đề khác nhau. Không sửa tiêu đề bài trong Sanity, không đổi schema `post`.
   - Link trong bài viết đủ tên miền của web thành link nội bộ, có `/` cuối, mở cùng tab (`contentHref`).
   - `/contact/` chuyển 301 sang `/en/contact/`.
   - Trang một vị trí tuyển dụng có link tới các vị trí khác đang tuyển. Sitemap có `lastmod` cho từng kho, từng vị trí, chính sách bảo mật theo lần sửa cuối trong Sanity.
5. **Thời gian thuê kho tối thiểu: 3 tháng, cho mọi kho** (Nhi chốt 23/12/2026; trước đó web ghi "từ 1 tháng", chỉ Bình Chánh 3 tháng). Số nằm ở một chỗ, `lib/lease.ts`, dùng cho Trang chủ, bảng gói, trang từng kho, mô tả trang và hỏi đáp. Kho có ô `minLeaseMonths` dài hơn thì theo kho. Cột 1 tháng trong bảng giá Sanity chỉ còn dùng để tính giá. Form báo giá vẫn nhận mọi số tháng để không mất lead.
6. **Nhi trả lời 23/12/2026:** giờ mở cửa và tọa độ để trống, tiêu đề bài blog dài để nguyên, không thêm ô tiêu đề SEO. WingX chưa nhận fulfillment.

Xong khi:

- [ ] Nhi duyệt tiêu đề, mô tả và chữ hỏi đáp.
- [ ] Mọi trang trong sitemap có tiêu đề riêng; trang dịch vụ tối đa 65 ký tự (có test).
- [ ] validator.schema.org không báo lỗi ở trang chủ, `/kho-bai/` và một trang kho sau khi lên web thật.

## R21: Trang pháp lý, giấy phép, sửa trang bảo mật (Nhi duyệt nội dung 23/12/2026)

Luật Thương mại điện tử 122/2025 (Điều 11, 16) và Nghị định 248/2026 (Điều 4, 5, 6, 7, 17) yêu cầu web công khai thông tin công ty, điều khoản sử dụng, cách tiếp nhận khiếu nại kèm thời hạn, giấy phép của ngành nghề có điều kiện, và khách tìm thấy các nội dung này từ trang chủ. Nhi duyệt chữ và số ngày trên bản demo 23/12/2026; đổi chữ hay số phải có Nhi duyệt lại.

Nhi chốt 23/12/2026: "Quản lý vận hành" xem lại khi khách chưa đồng ý; dịch vụ xác nhận qua email được; WingX luôn là bên ký hợp đồng; người đại diện đồng ý để tên và bản chụp giấy phép trên web.

1. **Điều khoản sử dụng:** `/dieu-khoan-su-dung/` và `/en/terms/`. Cuối trang là "Thông tin công ty", neo `#company`.
2. **Phản ánh và khiếu nại:** `/khieu-nai/` và `/en/complaints/`. Bảng thời hạn trên điện thoại xếp mỗi vấn đề thành một khối, không cuộn ngang. Tên form và chủ đề lấy đúng chữ của trang Liên hệ.
   - Chữ hai trang nằm trong code (`web/src/content/legal.ts`) vì ít đổi. Tên công ty, mã số thuế, địa chỉ, số giấy phép, hotline, email lấy từ Sanity "Thông tin chung"; ô nào trống thì bỏ dòng đó.
   - **Ngày đăng:** `LEGAL_UPDATED` trong `content/legal.ts`. Trống thì web thật chưa có hai trang và chân trang chưa trỏ tới; staging và máy hiện bản xem trước, không index, không vào sitemap. Sửa chữ lần nào thì đổi ngày lần đó.
   - Đây là hai chỗ duy nhất, cùng yêu cầu về dữ liệu cá nhân ở mục 5, được ghi thời hạn trả lời. Nơi khác vẫn không hứa.
   - "Giá ghi trên website là giá tham khảo." là câu pháp lý, ngoại lệ của phép kiểm chữ R18 mục 7.
3. **Chân trang:** hàng dưới có 4 đường dẫn theo thứ tự: Thông tin công ty, Điều khoản sử dụng, Phản ánh và khiếu nại, Chính sách bảo mật (Company details, Terms of use, Feedback and complaints, Privacy policy). Đường dẫn bảo mật cũ chuyển vào đây, không lặp. Điện thoại xếp 2 cột.
4. **Giấy phép vận tải** trên `/van-tai/` và `/en/transport/`, ngay trên Hỏi đáp, neo `#licences`. Ảnh nhỏ tải khi cuộn tới, ảnh lớn chỉ tải khi bấm; đóng bằng Esc, nút Đóng hoặc bấm ra ngoài. Chỉ dùng bản đã in chìm "Bản công khai trên wingx-logistics.vn", không đưa bản gốc vào repo. Danh sách trong `content/transport.ts` để sau này thêm giấy tờ hóa chất và hàng nguy hiểm; chưa có file thì web không nhắc tới.
5. **Chính sách bảo mật:**
   - Bản Việt ghi tên công ty bằng tiếng Việt (code).
   - Chữ trong Sanity sửa bằng `scripts/r21-privacy.mjs`, mặc định chạy thử: nói rõ web dùng Umami; bỏ dòng "Tin nhắn liên hệ: 12 tháng" nằm nhầm ở mục nơi lưu dữ liệu; thay "sớm nhất có thể" bằng 2 ngày làm việc để trả lời, 10 ngày để xem hoặc sửa, 15 ngày để rút lại đồng ý, 20 ngày để xóa (Nghị định 356/2025, Điều 5), áp dụng cả mục ứng viên và form liên hệ; địa chỉ trụ sở bản Anh.
   - Nhi duyệt thêm 24/12/2026: phạm vi chính sách gồm form báo giá, form liên hệ, form ứng tuyển và email; form báo giá lưu trang đầu tiên khách xem và nguồn khách đến.
   - Câu về Umami ghi "không lưu địa chỉ IP **trong dữ liệu thống kê**", khác bản demo ("không lưu địa chỉ IP"). Tài liệu của Umami (umami.is/privacy, đọc 23/12/2026) nói dữ liệu thống kê không có địa chỉ IP, nhưng nhật ký vận hành và bảo mật của họ có thể có.
6. **Không công khai:** số căn cước, ngày sinh, địa chỉ nhà, email riêng của người đại diện; tên chủ kho.

Phát hành (khi Nhi nói rõ), theo thứ tự ở docs/RUNBOOK.md, mục "Trang pháp lý".

Còn chờ, không chặn: file giấy tờ hóa chất và hàng nguy hiểm; người tư vấn luật đọc lại.

Xong khi:

- [x] Nhi duyệt nội dung trên bản xem trước (24/12/2026).
- [ ] Web thật có 4 trang mới, chân trang đủ 4 đường dẫn ở mọi trang, sitemap có 4 trang mới.
- [ ] Trang bảo mật hai ngôn ngữ không còn "sớm nhất có thể", không còn câu "không dùng công cụ phân tích".

## R22: Máy của WingX không bị đếm lượt xem (Nhi duyệt 24/12/2026)

Tính đến 24/12/2026, phần lớn lượt xem và lượt bấm trong Umami nhiều khả năng đến từ máy của WingX. Số liệu Umami vì vậy chưa dùng để đánh giá SEO (Search Engine Optimization, tối ưu cho công cụ tìm kiếm) được.

1. **Trang `/khong-dem/`**, chỉ tiếng Việt, dành cho người của WingX.
   - Mở trang thấy ngay một trong hai câu: "Máy này đang được đếm" hoặc "Máy này không bị đếm".
   - Một nút để đổi: "Không đếm máy này" hoặc "Đếm lại máy này". Chỉ mở trang thì không đổi gì.
   - Trình duyệt không cho lưu, hoặc tắt JavaScript: trang nói rõ là chưa đổi được.
2. **Cách làm:** lưu một dấu `umami.disabled` trong localStorage của trình duyệt đó. Đây là cách Umami hướng dẫn (docs.umami.is/docs/exclude-my-own-visits, đọc 24/12/2026). Có dấu thì Umami không gửi lượt xem lẫn sự kiện. Đếm lại thì xóa dấu.
3. **Trang không tự làm sai số liệu:** không tải script Umami, không gửi sự kiện nào. Layout gốc tải Umami ở mọi trang, nên trang này là một file HTML dựng riêng lúc build (`web/src/lib/staff-opt-out.ts`), không đi qua layout đó.
4. **Trang không công khai cho khách:** không có trong menu, chân trang, sitemap; có `noindex`. Không ghi vào `robots.txt`, vì ghi vào là lộ địa chỉ. Người ngoài mở được thì cũng chỉ tắt đếm trên máy của họ.
5. **Chính sách bảo mật giữ nguyên:** Umami vẫn không đặt cookie. Dấu này chỉ có trên máy đã bấm nút, không gửi đi đâu.

Giới hạn, ghi trong RUNBOOK:

- Mỗi trình duyệt trên mỗi máy làm một lần. Cửa sổ ẩn danh và trình duyệt trong Zalo, Facebook tính riêng.
- Safari trên iPhone và Mac tự xóa dấu sau 7 ngày dùng Safari mà không vào web WingX (webkit.org, "Full Third-Party Cookie Blocking and More"). Mở lại trang để kiểm tra.
- Xóa dữ liệu trình duyệt là mất dấu. Số liệu cũ trong Umami không đổi.

Xong khi:

- [x] Test: mặc định là đang đếm, bấm tắt, bấm bật lại, trình duyệt chặn lưu.
- [x] Test: trang có `noindex`, không tải Umami, không có trong sitemap, menu, chân trang.
- [x] RUNBOOK có các bước cho nhân viên.
- [ ] Sau phát hành: tắt đếm trên một máy, mở vài trang, Umami Realtime không có máy đó.

## R23: Nội dung riêng cho 6 trang kho (Nhi giao 25/12/2026)

Sáu trang kho hiện gần giống nhau, chỉ khác vài ô số liệu, nên Google khó phân biệt. Tài liệu "Nội dung riêng cho 6 trang kho" (Claude Docs, Nhi giữ link) đã được duyệt. R23 đưa nội dung đó lên trang, tiếng Việt và tiếng Anh.

1. **Phần giới thiệu riêng**, ngay dưới ảnh, trên "Thông tin chính":
   - tiêu đề lớn (h2), đoạn mở đầu, các mục nhỏ (h3), link sang kho khác khi kho này không hợp, cuối cùng là "Đọc thêm" dẫn tới bài blog;
   - máy tính: hai cột, trái là tiêu đề và "Đọc thêm", phải là chữ. Điện thoại: xếp dọc, "Đọc thêm" ở cuối;
   - kho chưa có nội dung thì không hiện khối này.
2. **Nội dung nằm trong Sanity**, ô mới không bắt buộc ở document `warehouse`: `storyTitle`, `storyIntro`, `storySections`, `readMore`, `seoDescription`, `specs`.
   - Trong ô chữ: xuống dòng là đoạn mới, dòng bắt đầu bằng "- " là gạch đầu dòng, `[chữ](/kho-bai/an-suong/)` là link. Địa chỉ không phải link nội bộ hoặc `https` thì giữ nguyên chữ.
   - "Đọc thêm" chọn một bài, web tự lấy bản đúng ngôn ngữ. Chưa có bản đó thì không hiện.
3. **Mô tả trên Google:** có `seoDescription` thì dùng, không có thì dùng câu dựng tự động như R20. Tối đa 160 ký tự. Tiêu đề trang giữ như R20.
4. **Thông số kho** (chiều cao xếp hàng, tải trọng sàn, số cửa nhập hàng, kệ có sẵn, giờ nhận hàng): một thẻ dưới 4 ô của "Thông tin chính".
   - Phải có nguồn và ngày trong Sanity, thiếu ngày thì ẩn cả thẻ. Ô trống thì bỏ dòng đó.
   - Chưa đưa lên, chờ đội kho xác nhận: số cửa ở An Sương (bảng ghi "nhiều"); kệ có sẵn ở Hiệp Phước và Sóng Thần 3 (bảng ghi "có", phần giới thiệu tả pallet xếp sàn).
5. **Sửa dữ liệu theo tài liệu:**
   - Sóng Thần 3 ở KCN Sóng Thần 3, Thủ Dầu Một, không phải VSIP 2. Ghim trên bản đồ trang chủ dời theo.
   - Bốn khoảng cách theo Google Maps ngày 24/12/2026: An Sương – Tân Sơn Nhất 8 km; Sóng Thần 3 – Cát Lái 40 km, Tân Sơn Nhất 32 km, Long Thành 68 km.
   - Link bản đồ của An Sương, Bình Chánh, Sóng Thần 3, Long Đức đổi sang tọa độ.
   - Gỡ 2 ảnh kho Long Đức không dùng nữa.
6. **Chữ Việt theo tài liệu**, chỉ sửa chỗ vướng quy tắc: viết đủ từ viết tắt ở lần đầu (R14 mục 8); An Sương bỏ "cả ngày" vì kho nhận hàng 8:00–12:00 và 13:00–17:00. Bản Anh viết lại theo ý, không dịch từng câu.

Cách đưa lên: `scripts/r23-warehouses.mjs` ghi vào Sanity, có chạy thử và sao lưu (RUNBOOK). Web cũ bỏ qua ô mới.

Ngoài R23: đổi tiêu đề trang, ảnh kho mới, thêm câu "không vướng giờ cấm tải" cho 5 kho còn lại (chờ xác nhận).

Xong khi:

- [x] Test: đọc chữ (đoạn, gạch đầu dòng, link), "Đọc thêm" đúng ngôn ngữ, thông số thiếu ngày thì ẩn.
- [x] Test nội dung 6 kho: đủ hai ngôn ngữ, viết đủ thuật ngữ, mô tả 70 đến 160 ký tự, link đúng kho; script chạy lại không đổi gì thêm.
- [x] Playwright: vị trí khối, link, thông số, mô tả trang, không tràn ngang ở 390 px, không lỗi axe.
- [x] Đã ghi Sanity và phát hành (v1.18.0): 6 trang kho hai ngôn ngữ có nội dung mới.
- [ ] Đội kho đọc lại phần "Bên trong kho" và bảng thông số. Tải trọng sàn 3 tấn/m² ở cả 6 kho: Nhi xác nhận 25/12/2026.

## R24: Link công ty trỏ đúng chỗ (Nhi giao 01/01/2027)

Google đã duyệt lại hồ sơ doanh nghiệp của WingX. Nhi muốn mọi link liên quan công ty trên web dẫn đúng trang của công ty. Rà 140 trang ngày 01/01/2027 thấy ba chỗ lệch:

- Nút "Mở Google Maps" ở trang Liên hệ mở kết quả tìm theo địa chỉ, không mở hồ sơ WingX.
- Địa chỉ văn phòng ở chân trang không bấm được.
- 78 trang blog dùng link LinkedIn và Facebook dạng số. Link LinkedIn dạng số bắt khách đăng nhập mới xem được; link dạng tên thì không.

1. **Một nguồn:** link LinkedIn, Facebook, hồ sơ Google chỉ nằm trong Sanity, "Thông tin chung" (`linkedinUrl`, `facebookUrl`, `gbpUrl`).
2. **Hồ sơ Google:** ô `gbpUrl` có link Google Maps (`google.com/maps…`, `maps.google.com`, `maps.app.goo.gl`) thì:
   - nút "Mở Google Maps" và "Chỉ đường trên Google Maps" ở trang Liên hệ mở hồ sơ đó;
   - khung bản đồ hiện đúng hồ sơ, khi link có mã `cid`;
   - địa chỉ văn phòng ở chân trang, mọi trang, hai ngôn ngữ, là link tới hồ sơ.
   Ô trống hoặc link loại khác (ví dụ `share.google`, mở trang tìm kiếm chứ không mở bản đồ) thì giữ như cũ: tìm theo địa chỉ, địa chỉ chân trang là chữ thường.
3. **Bài blog:** link dạng số của trang LinkedIn và Facebook WingX đổi sang link trong "Thông tin chung" lúc dựng trang (`lib/company-links.ts`). Không sửa bài trong Sanity, nên ngày cập nhật của bài giữ nguyên và bài đăng sau cũng tự đúng.
4. **Không đổi:** link bản đồ của 6 kho (kho của đối tác, không phải văn phòng WingX), link Zalo, hotline, email, schema (`sameAs` lấy từ cùng ba ô trên).

Cách đưa lên: phát hành bản mới trước, rồi đổi ô `gbpUrl` trong Studio sang link dạng `https://www.google.com/maps?cid=…` (RUNBOOK). Web tự dựng lại.

Xong khi:

- [x] Test: link Maps hợp lệ, link loại khác, ô trống; link dạng số trong bài đổi đúng, link khác giữ nguyên.
- [x] Playwright: trang Liên hệ, chân trang hai ngôn ngữ, bài blog; không lỗi axe.
- [ ] Sau phát hành: bấm thử trên web thật, mở đúng hồ sơ WingX.

## R25: Dòng đầu trang nói rõ dịch vụ, tự báo trang mới cho Bing (Nhi duyệt 01/01/2027)

Người tìm trên Google gõ "cho thuê kho Bình Chánh", "cho thuê kho bãi TP.HCM". Tiêu đề trang đã có các chữ này (R20), nhưng dòng lớn đầu trang (H1) chỉ ghi "Kho Bình Chánh" hoặc một câu khẩu hiệu. Bing lưu rất ít trang của WingX. R25 sửa hai chỗ đó.

1. **Dòng lớn đầu trang, tiếng Việt** (đúng nguyên văn, Nhi duyệt 01/01/2027):

   | Trang | Dòng mới |
   |---|---|
   | `/kho-bai/` | Cho thuê kho bãi tại TP.HCM và Đồng Nai, diện tích vừa đúng nhu cầu |
   | `/kho-bai/binh-chanh/` | Cho thuê kho hóa chất Bình Chánh |
   | `/kho-bai/long-duc/` | Cho thuê kho Long Đức: kho ngoại quan và CFS tại Đồng Nai |
   | `/kho-bai/song-than-1/` | Cho thuê kho Sóng Thần 1, Dĩ An |
   | `/kho-bai/song-than-3/` | Cho thuê kho Sóng Thần 3, Thủ Dầu Một |
   | `/kho-bai/hiep-phuoc/` | Cho thuê kho Hiệp Phước, Nhà Bè |
   | `/kho-bai/an-suong/` | Cho thuê kho An Sương, Quận 12 cũ |
   | `/van-tai/` | Vận tải hàng hóa từ TP.HCM: nguyên container, hàng lẻ, nguyên xe, ghép xe |
   | `/` | Giữ khẩu hiệu (R18 mục 12). Thêm một dòng dưới câu "Một kho, một tồn kho, giao cho mọi kênh bán": Cho thuê kho bãi, vận tải và thủ tục hải quan tại TP.HCM và Đồng Nai |

2. **Dòng lớn đầu trang, tiếng Anh** (đúng nguyên văn, Nhi duyệt 01/01/2027):

   | Trang | Dòng mới |
   |---|---|
   | `/en/warehouse/` | Warehouses for rent in Ho Chi Minh City and Dong Nai, sized to what you store |
   | `/en/warehouse/binh-chanh/` | Chemical warehouse for rent in Binh Chanh |
   | `/en/warehouse/long-duc/` | Long Duc warehouse for rent: bonded and CFS storage in Dong Nai |
   | `/en/warehouse/song-than-1/` | Song Than 1 warehouse for rent, Di An |
   | `/en/warehouse/song-than-3/` | Song Than 3 warehouse for rent, Thu Dau Mot |
   | `/en/warehouse/hiep-phuoc/` | Hiep Phuoc warehouse for rent, Nha Be |
   | `/en/warehouse/an-suong/` | An Suong warehouse for rent, former District 12 |
   | `/en/transport/` | Freight transport from Ho Chi Minh City: full or shared containers, full or shared trucks |
   | `/en/` | Giữ khẩu hiệu. Thêm một dòng: Warehouses for rent, transport and customs clearance in Ho Chi Minh City and Dong Nai |

3. **Câu mở đầu nói rõ dịch vụ và khu vực:**
   - `/kho-bai/` và `/van-tai/` đã có câu này ngay dưới dòng lớn: giữ nguyên.
   - Trang chủ: chính là dòng thêm ở mục 1.
   - Sáu trang kho: dòng dưới H1 đã có giá và khu vực, giữ nguyên. Riêng Long Đức thêm một câu trước dòng đó, để viết đủ CFS ở lần đầu (R14 mục 8): "Kho ngoại quan giữ hàng chưa nộp thuế nhập khẩu, kho CFS (Container Freight Station, kho gom và tách hàng lẻ) nhận lô nhỏ đi chung container." Bản Anh: "Bonded storage holds goods before import duty is paid. The CFS (container freight station) handles small lots that share a container."
4. **Chữ nằm ở đâu:**
   - Sáu trang kho: hai ô mới không bắt buộc trong Sanity, document `warehouse`, hai ngôn ngữ: `pageHeading` (dòng lớn) và `pageIntro` (câu mở đầu). Ô trống thì giữ "Kho An Sương" như hiện nay. Tên kho ngắn (`name`) không đổi: menu, breadcrumb, thẻ kho, thanh báo giá và ảnh vẫn dùng tên đó.
   - Trang chủ, `/kho-bai/`, `/van-tai/`: trong `web/src/content/`.
   - Tiêu đề và mô tả trên Google giữ như R20 và R23.
5. **Tự báo trang đổi cho Bing (IndexNow):**
   - IndexNow là cách web tự gửi địa chỉ trang vừa đổi. Bing và vài công cụ tìm kiếm khác dùng, Google không dùng.
   - Một file chứa khóa nằm ở gốc web. Khóa này công khai theo đúng cách IndexNow hoạt động (indexnow.org/documentation, đọc 01/01/2027), không phải bí mật.
   - Sau mỗi lần đưa lên web thật và smoke test đạt, workflow `deploy` gửi các trang có trong sitemap mà chữ hoặc link trong phần nội dung chính vừa đổi so với bản trước. Không đổi thì không gửi. Thanh điều hướng, bài trước và sau, bài liên quan không tính, để đăng một bài mới không thành gửi lại cả blog.
   - Lần đầu chưa có bản trước để so thì không gửi gì: IndexNow hướng dẫn chỉ gửi trang đổi sau khi đã cài. Các trang cũ gửi bằng tay trong Bing Webmaster Tools.
   - Staging không gửi. Gửi lỗi thì chỉ cảnh báo, không làm hỏng lần đưa web lên.

Cách đưa lên: phát hành code trước, rồi ghi `pageHeading` và `pageIntro` vào Sanity bằng script có chạy thử và sao lưu, như R23.

Đã làm ngoài code (01/01/2027, Nhi giao): 15 bài blog tiếng Việt về kho và hàng Tết có link tới trang kho phù hợp, sửa qua `post:publish`. Ngày cập nhật của bài giữ nguyên.

Ngoài R25: link từ blog tiếng Anh tới trang kho; trang dịch vụ hải quan; đổi tiêu đề trang.

Xong khi:

- [x] Nhi duyệt 9 dòng tiếng Anh ở mục 2 và câu mở đầu của Long Đức ở mục 3 (01/01/2027).
- [x] Test: có `pageHeading` thì dùng, trống thì giữ tên kho; chọn đúng trang đổi để gửi; lần đầu và staging không gửi; gửi lỗi không làm hỏng deploy.
- [x] Playwright: dòng lớn hai ngôn ngữ ở trang chủ, Kho bãi, Vận tải và 5 trang kho (kho thứ sáu giữ tên kho để thử ô trống), mỗi trang một H1, CFS viết đủ ở lần đầu, không tràn ngang ở 390 px, không lỗi axe ở đầu trang.
- [x] Sau phát hành: 18 trang có dòng mới trên web thật; mở được file khóa; lần tự báo đầu tiên gửi đúng 12 trang kho, IndexNow nhận (02/01/2027).
- [ ] Bing Webmaster Tools, mục IndexNow, có trang vừa gửi (02/01 chưa hiện, xem lại sau vài ngày).
