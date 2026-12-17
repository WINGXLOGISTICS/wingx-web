# WingX Logistics website, bộ tài liệu bàn giao cho dev

Phiên bản: 17/12/2026. Nguồn thiết kế: canvas "WingX Express website mockup, đợt 1" trên Claude. Link chỉ chủ sở hữu mở được, Nhi cần share cho dev hoặc export từng artboard.

## Trong gói có gì

| Thư mục | Nội dung |
|---|---|
| 01-brand/logo | Logo WingX Logistics: primary, reversed (nền Midnight), một màu Midnight, một màu trắng (SVG + PNG). Favicon, X mark, Ghost X |
| 01-brand/icons | Feature icon (light, dark) và utility icon (Midnight, trắng), SVG + PNG, lấy từ Asset Kit v5 |
| 01-brand/fonts | Be Vietnam Pro 400/500/600/700 và JetBrains Mono 500, woff2, đủ bộ latin, latin-ext, vietnamese |
| 01-brand/tokens | tokens.css, tokens.json, components-bundle.css, hướng dẫn Website và Writing của design system |
| 02-photos/warehouses | Ảnh 6 kho, đặt tên theo thứ tự slider. Ảnh -01 là ảnh đại diện |
| 03-design-reference/page-source | Mã nguồn mockup của 8 trang đã chốt. Đây là bản tham khảo layout, copy và logic, không chạy trực tiếp được. blob-map.json đổi đường dẫn /_blob/... sang file trong gói |
| 03-design-reference/code-snippets | motion.css (hiệu ứng cuộn), nav.css, home-warehouse-map.svg (bản đồ Home, chạy được độc lập) |
| 04-content/warehouses.json | Dữ liệu 6 kho: tên, vùng, link Google Maps, dịch vụ, PCCC, bốc xếp, an ninh, hệ thống, ảnh + alt |

## Sơ đồ trang

| Trang | File mockup | Ghi chú |
|---|---|---|
| Home | Main.dc.html | Bản đồ kho kiểu "Detailed line": ghim, zoom, chip lọc vùng, tuyến cam chạy từ cảng Cát Lái |
| Kho (Warehouse) | WhLanding5.dc.html | Tất cả kho, gói dịch vụ lấy từ opt 4 |
| Chi tiết kho | WarehouseDetail.dc.html | Slider ảnh, Key facts, bảng ước tính giá theo m² và số tháng (DG báo giá qua email) |
| Vận tải & Express | TrLanding1.dc.html | FCL, LCL, xe tải, last mile. Có số đếm chạy |
| All in one | AioLanding5.dc.html | Kho + vận tải + hải quan |
| About us | AboutUs2.dc.html | Có số đếm chạy |
| Báo giá | Quote.dc.html + TransportForm.dc.html | Chọn dịch vụ: Warehouse only / Transport only / All in one |
| Tracking | Tracking.dc.html | Chưa có tracking thật. Nhập mã nào cũng báo không hợp lệ và mời liên hệ |

Mobile: mỗi trang có bản 390px trên canvas.

Menu chính: Our services (Warehouse, Transport & Express, All in one), Tracking, About us, EN | VI, nút Get a quote.

## Quy tắc brand (bắt buộc)

- Màu: Midnight #0E1430, Orange #F24405 (chỉ làm điểm nhấn), nút CTA #C43A0E, Periwinkle #AAB8F0, Peach #FFC9A8, Alabaster #F4F3EF.
- Font: Be Vietnam Pro cho chữ, JetBrains Mono cho số liệu, mã, nhãn.
- Mỗi màn hình tối đa 1 thẻ glass và 1 Ghost X.
- Nút góc cắt (cut-corner) theo design system.
- Icon dùng đúng file trong 01-brand/icons, không vẽ lại.
- Không hứa điều chưa làm được: không cam kết giờ phản hồi (dùng "as soon as possible"), không có tracking trực tuyến.
- Email liên hệ: info@wingx-logistics.vn. Domain: wingx-logistics.vn.

## Hiệu ứng (motion.css)

- Khi tải trang: eyebrow có ô vuông cam nhấp nháy, H1 hiện kiểu wipe, đoạn dẫn và nút trượt lên.
- Khi cuộn: H2 wipe kèm vệt sáng cam. Card nghiêng từ phía sau dựng lên, mờ sang nét, hiện lần lượt. Ảnh mở từ giữa, chuyển từ trắng đen sang màu, có lớp sọc quét. Số liệu đếm từ 0.
- Hover: card nổi lên, nút có vệt sáng chạy qua.
- Dùng CSS scroll-driven animation (animation-timeline: view()) trong @supports. Trình duyệt không hỗ trợ thì hiện trạng thái cuối. Có fallback prefers-reduced-motion.

## Dữ liệu kho

- Diện tích trống: khoảng 1,000 m² mỗi kho, hoặc theo nhu cầu.
- An ninh: CCTV và bảo vệ 24/7. Hệ thống: OMS, WMS, TMS.
- Sóng Thần 1 và 3 ghi vùng là "Ho Chi Minh City (former Binh Duong)".
- Không nhắc tới chủ kho ở bất kỳ đâu (danh sách tên trong Bitwarden). Ảnh đã lọc bỏ logo chủ kho.
- Giá thuê kho trên trang chi tiết: bảng bậc giá đang nằm trong WarehouseDetail.dc.html (biến tiers). Cần xác nhận lại trước khi lên live.

## Còn chờ thông tin

- Giá dịch vụ vận tải, tuyến LCL, tên coordinator, pháp nhân, MST, hotline.
- Khoảng cách từ cảng Cát Lái tới từng kho. Hình bản đồ là minh họa, không đúng tỷ lệ địa lý.
- Bản tiếng Việt chưa có. Nút EN | VI hiện chưa hoạt động.
- Ảnh Long Đức hiện là trang brochure ghép, nên thay bằng ảnh chụp đơn. Sóng Thần 3 mới có 2 ảnh.
- Chưa có favicon riêng cho WingX Logistics. Favicon trong gói là X mark chung của brand.
