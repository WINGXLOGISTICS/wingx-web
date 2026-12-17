# 0001: Trang tĩnh trên hosting AZDIGI, nội dung ở Sanity

Ngày: 17/12/2026. Trạng thái: đã chốt.

## Bối cảnh

WingX đã trả tiền gói hosting AZDIGI (cPanel, 40 GB, SSH, PHP, MySQL, email) cho web cũ. Team không có dev toàn thời gian; nội dung phải tự sửa được.

## Quyết định

- Next.js xuất trang tĩnh (`output: 'export'`), không cần Node chạy trên hosting.
- Sanity làm nơi sửa nội dung; Studio build tĩnh, phục vụ ở `/studio`.
- Form và email báo giá dùng PHP trên chính hosting.
- GitHub Actions là đường duy nhất ghi lên hosting, qua SSH.

## Hệ quả

- Không tốn thêm tiền hosting. Không có server Node phải giữ chạy.
- Sửa nội dung xong phải build lại (Sanity webhook gọi GitHub Actions, khoảng 3 đến 5 phút mới thấy).
- Không có tính năng cần server Node (ISR, middleware). Cần thì phải xem lại quyết định này.
