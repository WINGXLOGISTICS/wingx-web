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

Xem mục R7. Bảng khớp theo phần đầu đường dẫn, không ghi tên chủ kho.

## Yêu cầu chung

- Lighthouse: Performance, Best Practices, SEO từ 90; Accessibility từ 95.
- Không có lỗi axe mức serious hoặc critical.
- Chạy được không cần JavaScript cho nội dung chính (trang tĩnh).
- Form có ô đồng ý xử lý dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP), lưu thời điểm đồng ý.
- Staging có mật khẩu và `noindex`. Web thật (wingx-logistics.vn) cũng có mật khẩu và `noindex` đến ngày ra mắt (R8): gỡ mật khẩu, mở index cùng lúc (Nhi duyệt 18/12/2026).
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

## R7: chuẩn bị ra mắt (chờ Nhi duyệt mục này)

Theo kế hoạch: R7 kiểm thử (20 đến 26/02), R8 ra mắt (01/03). R7 làm sẵn mọi thứ để ngày ra mắt chỉ còn bấm vài nút, có đường lui trong 5 phút. Ngày ra mắt do Nhi chốt.

### Bật ra mắt bằng 1 biến

- Biến `SITE_INDEXABLE` (environment production, đã có trong code) quyết định web thật đang ở trạng thái nào:
  - Trống: như hiện nay, có mật khẩu, `noindex`, `robots.txt` chặn hết.
  - `true`: không mật khẩu, cho index, `robots.txt` trỏ tới sitemap.
- Khối mật khẩu và `noindex` tách ra `hosting/prelaunch.htaccess`; `assemble-release.sh` chỉ ghép khi chưa ra mắt. Không sửa tay `.htaccess` ngày ra mắt.
- `sitemap.xml` sinh lúc build: 8 trang + 6 trang kho, địa chỉ `https://wingx-logistics.vn/...`.
- Bước kiểm tra sau tải lên chỉ gửi mật khẩu khi có secret `BASIC_AUTH`.

### Chuyển hướng 301 từ wing-xpress.vn

Web cũ nằm ở `public_html` cùng hosting. Ngày ra mắt đặt `.htaccess` chuyển hướng vào đó, giữ nguyên mọi file cũ. Email @wing-xpress.vn và DNS không đổi.

| Link cũ (khớp phần đầu) | Link mới |
| --- | --- |
| `/kho/le-minh-xuan-3-…` | `/warehouse/dangerous-goods/` |
| `/kho/z11-…` | `/warehouse/an-suong/` |
| `/kho/nha-be-…` | `/warehouse/hiep-phuoc/` |
| `/kho/song-than-1-…` | `/warehouse/song-than-1/` |
| `/kho/song-than-3-…` | `/warehouse/song-than-3/` |
| `/kho/long-duc-…` | `/warehouse/long-duc/` |
| `/kho` | `/warehouse/` |
| `/van-tai/kho-van-tai`, `/giai-phap`, `/hai-quan` | `/all-in-one/` |
| `/van-tai`, `/van-tai/van-tai-duong-bo`, `/ftl-ltl`, `/express` | `/transport/` |
| `/ve-wingx` | `/about/` |
| `/bao-gia` (mọi tham số), `/lien-he` | `/quote/` |
| `/tra-cuu` | `/tracking/` |
| `/en`, `/kien-thuc`, `/tin-tuc/…`, mọi link khác | `/` |

- Bảng nằm trong `hosting/wing-xpress.htaccess`, kèm danh sách link cũ và link mới mong đợi để kiểm tra.
- Workflow `old-site` (chạy tay, Nhi bấm), 2 chế độ:
  - `redirect`: lưu `.htaccess` cũ thành `.htaccess.before-launch`, đặt file chuyển hướng, kiểm tra từng dòng bảng bằng curl; sai 1 dòng thì tự trả lại file cũ.
  - `rollback`: trả lại `.htaccess` cũ, web cũ chạy lại như trước.
- Không xóa file nào của web cũ.

### Ngày ra mắt (khoảng 15 phút)

1. GitHub → environment production: đặt variable `SITE_INDEXABLE` = `true`, tạo tag `v1.0.0` → web thật mở.
2. Chạy workflow `old-site` chế độ `redirect`.
3. Tắt Directory Privacy của `wingx-logistics.vn` trong cPanel, xóa secret `BASIC_AUTH` production.
4. Nhi: Search Console thêm wingx-logistics.vn, gửi sitemap, khai báo đổi địa chỉ từ wing-xpress.vn; đổi link trên Google Business, Facebook, Zalo OA, chữ ký email.
5. Có sự cố lớn: `old-site` chế độ `rollback`, xóa `SITE_INDEXABLE`, chạy lại tag cũ. Khoảng 5 phút.

### Xong khi (R7)

- [ ] Build production khi `SITE_INDEXABLE` trống: `.htaccess` có mật khẩu và `noindex`, `robots.txt` chặn hết. Khi `true`: không có hai thứ đó, `robots.txt` trỏ sitemap. Có test.
- [ ] `sitemap.xml` đủ 14 địa chỉ, có test.
- [ ] Mỗi dòng bảng chuyển hướng có 1 ca kiểm tra (link cũ → link mới); test chạy trong CI bằng Apache trong Docker, không cần hosting.
- [ ] Workflow `old-site` thử `redirect` rồi `rollback` trên một thư mục thử của hosting (không đụng `public_html`), cả hai chạy đúng.
- [ ] RUNBOOK có mục "Ngày ra mắt" theo đúng các bước trên.

### Cần Nhi chốt trước ngày ra mắt

- Ngày ra mắt (kế hoạch: 01/03, sau khi anh Thương kiểm thử).
- Ngôn ngữ: chỉ tiếng Anh? (web cũ có `/en`; bảng trên đang chuyển hết về trang tiếng Anh).
- Giá kho thật trong Sanity (đang là giá tạm).
- Email Google của sales cho dashboard.
- `/hai-quan` (hải quan) chuyển về `/all-in-one/` có đúng không.

