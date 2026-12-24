# CLAUDE.md: quy tắc làm việc trong repo wingx-web

File này dành cho Claude và mọi người sửa code. Đọc hết trước khi đụng vào repo.
Kế hoạch tổng: Claude Doc "Kế hoạch xây lại website WingX Logistics". SPEC.md là phạm vi đã chốt.

## Nguyên tắc

1. **Không vibe code.** Mỗi thay đổi bắt đầu từ một mục trong SPEC.md hoặc một issue. Không có mục thì viết mục trước, Nhi duyệt rồi mới code.
2. **Test viết trước.** Logic (tính giá, kiểm tra form, PHP) có test unit trước khi viết code. Giao diện có test Playwright cho luồng chính.
3. **Mỗi thứ chỉ một chỗ.**
   - Giá: chỉ trong Sanity (document `priceTable`).
   - Cách tính giá: chỉ trong `packages/pricing`.
   - Màu, font, khoảng cách: chỉ trong `packages/ui/tokens.css` (copy từ design/handoff, không sửa tay giá trị).
   - Cấu hình theo môi trường: chỉ trong biến môi trường, liệt kê trong `.env.example`.
   Thấy cùng một dữ liệu ở 2 nơi là lỗi, sửa trước khi gộp.
4. **Không bí mật trong repo.** Repo công khai. Khóa API, mật khẩu, khóa SSH chỉ nằm trong GitHub Secrets hoặc file cấu hình ngoài `public_html` trên hosting.
5. **Thay đổi nhỏ.** Một PR làm một việc, dưới khoảng 400 dòng thay đổi (không tính file sinh ra và ảnh).
6. **Chỉ GitHub Actions ghi lên hosting.** Không ai tải file lên bằng tay qua cPanel hay FTP.

## Quy tắc nội dung (từ brand, bắt buộc)

- Không cam kết thời gian phản hồi. Dùng "as soon as possible". Ngoại lệ duy nhất, vì luật yêu cầu: trang Phản ánh và khiếu nại, và yêu cầu về dữ liệu cá nhân (SPEC R21).
- Không nhắc tên chủ kho ở bất kỳ đâu: text, alt ảnh, slug, tên file. Danh sách tên cần tránh nằm trong Bitwarden (mục "wingx-web: tên chủ kho"), không ghi vào repo.
- Không hứa tracking trực tuyến. Trang Tracking không tra cứu, không gửi mã đi đâu: mã đúng định dạng thì báo chưa mở và mời email, mã sai thì nhắc kiểm tra (SPEC R8 Đợt 1, mục 4).
- Email liên hệ duy nhất: info@wingx-logistics.vn.
- Không đưa lên web hay vào repo số căn cước, ngày sinh, địa chỉ nhà, email riêng của người đại diện. Chỉ có tên và bản chụp giấy phép đã in chìm (SPEC R21).
- Màu cam #F24405 chỉ làm điểm nhấn. Nút CTA dùng #C43A0E.
- Mỗi màn hình tối đa 1 thẻ glass và 1 Ghost X.
- Icon dùng đúng file trong `design/handoff-2026-12-17/01-brand/icons`, không vẽ lại. Ngoại lệ đã duyệt: icon email (vẽ theo kiểu utility) và logo LinkedIn, Facebook ở chân trang (SPEC R8, chân trang); icon cặp `wingx-job-light.svg` ở thẻ vị trí tuyển dụng (SPEC R15 mục 3); logo Facebook, LinkedIn, Zalo và icon sao chép link (vẽ theo kiểu utility) ở khung chia sẻ bài blog (SPEC R16 mục 5, đổi 20/12/2026); cờ Việt Nam và Vương quốc Anh ở nút đổi ngôn ngữ (SPEC R18 mục 2); icon chat (bóng thoại 3 chấm, vẽ theo kiểu utility) ở nút liên hệ nổi (SPEC R18 mục 4, Nhi đổi 20/12/2026).
- Số liệu trên trang phải có nguồn và ngày trong Sanity. Không có thì ẩn khối, không để chữ giữ chỗ.

### Bản tiếng Việt (SPEC R14 mục 8, Nhi chốt 20/12/2026)

- Mọi quy tắc ở trên áp dụng cho cả bản tiếng Việt. "As soon as possible" viết là "sớm nhất có thể". Tên thương hiệu luôn là WingX Logistics, không dịch.
- Viết tiếng Việt tự nhiên, gần gũi, không dịch từng câu. Chọn từ ngành theo cách báo chính thống viết về logistics (VnExpress, VnEconomy, Báo Đầu tư, Thời báo Kinh tế Sài Gòn, Báo Hải quan), không chép câu.
- Thuật ngữ viết tắt: lần đầu trên mỗi trang hoặc bài viết `Viết tắt (Tên tiếng Anh đầy đủ, nghĩa tiếng Việt)`, ví dụ "FCL (Full Container Load, hàng nguyên container)". Bảng thuật ngữ: SPEC R14 mục 8. Thuật ngữ mới thì thêm vào bảng trước khi dùng.
- Bản Việt ở gốc, bản Anh dưới `/en/` (SPEC R18 mục 2). Địa chỉ trang, số và ngày lấy từ `web/src/lib/i18n/` (routes.ts, format.ts). Không viết cứng địa chỉ trang hay `toLocaleString` trong component.

## Cấu trúc

```text
web/                Next.js (TypeScript), output: 'export'
studio/             Sanity Studio, basePath /studio
packages/pricing/   tính giá, dùng chung web + Apps Script
packages/ui/        tokens.css, font, component dùng chung
api/                PHP: lead.php, send-quote.php + PHPUnit
apps-script/        Apps Script + dashboard, đẩy bằng clasp
db/migrations/      MySQL, file đánh số 001_, 002_...
hosting/            .htaccess cho web thật và staging
design/             gói hand-off, chỉ đọc
tests/e2e/          Playwright
docs/               RUNBOOK, quyết định (adr/)
```

## Lệnh

Xem README.md. Trước khi mở PR, chạy `npm run check` (lint, typecheck, test). CI chạy lại đúng lệnh này.

## Nhánh và PR

- `main` bị khóa: chỉ gộp qua PR, CI phải xanh, lịch sử thẳng (squash merge).
- Tên nhánh: `r<số round>/<việc>`, ví dụ `r2/home-hero`.
- Mô tả PR: mục SPEC liên quan, đã test gì, ảnh chụp nếu đổi giao diện.
- Ghi vào CHANGELOG.md mục `Unreleased` khi thay đổi người dùng nhìn thấy.

## Khi không chắc

Dừng và hỏi Nhi. Không đoán giá, không bịa số liệu, không tự thêm tính năng ngoài SPEC.
