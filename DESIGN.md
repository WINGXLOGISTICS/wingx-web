# DESIGN.md

Nguồn duy nhất: `design/handoff-2026-12-17` (bàn giao 17/12/2026). Thư mục này chỉ đọc. Bản hand-off mới thì thêm thư mục mới có ngày, không sửa bản cũ.

| Cần | Lấy ở |
| --- | --- |
| Màu, font, khoảng cách, bo góc | `01-brand/tokens/tokens.css` (copy sang `packages/ui/tokens.css`) |
| Component mẫu | `01-brand/tokens/components-bundle.css` |
| Quy tắc trang web | `01-brand/tokens/Website-guidelines.md` |
| Quy tắc viết | `01-brand/tokens/Writing-guidelines.md` |
| Logo, favicon, icon | `01-brand/logo`, `01-brand/icons` |
| Font | `01-brand/fonts` (woff2, tự host, không dùng Google Fonts) |
| Layout và copy từng trang | `03-design-reference/page-source/*.dc.html` |
| Hiệu ứng | `03-design-reference/code-snippets/motion.css` |
| Dữ liệu kho ban đầu | `04-content/warehouses.json` (nhập vào Sanity ở R3) |

## Màu chính

| Tên | Mã | Dùng cho |
| --- | --- | --- |
| Midnight | #0E1430 | Chữ, nền tối |
| Orange | #F24405 | Điểm nhấn, không làm nền lớn |
| CTA | #C43A0E | Nút chính (đủ tương phản chữ trắng) |
| Periwinkle | #AAB8F0 | Phụ |
| Peach | #FFC9A8 | Phụ |
| Alabaster | #F4F3EF | Nền sáng |

Quy tắc brand bắt buộc nằm trong CLAUDE.md.

## Mockup không chạy trực tiếp

File `.dc.html` là bản tham khảo. Dựng lại bằng component trong `web/`, dùng token, không copy nguyên khối HTML.
