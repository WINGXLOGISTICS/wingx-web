# wingx-web

Website WingX Logistics: [wingx-logistics.vn](https://wingx-logistics.vn). Bản thử: staging.wingx-logistics.vn (có mật khẩu).

Next.js xuất trang tĩnh + Sanity CMS, chạy trên hosting AZDIGI. Lý do chọn: [docs/adr/0001](docs/adr/0001-static-site-on-azdigi.md).

## Đọc trước

| File | Để làm gì |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | Quy tắc làm việc, bắt buộc với mọi người và AI |
| [SPEC.md](SPEC.md) | Phạm vi đã chốt, việc của từng round |
| [DESIGN.md](DESIGN.md) | Lấy màu, font, icon, mockup ở đâu |
| [docs/RUNBOOK.md](docs/RUNBOOK.md) | Hạ tầng, tải lên, quay về bản trước, xử lý sự cố |
| [CHANGELOG.md](CHANGELOG.md) | Đã đổi gì |

## Cài đặt máy

Cần Node 26 LTS (xem `.nvmrc`) và git.

```bash
git clone https://github.com/WINGXLOGISTICS/wingx-web.git
cd wingx-web
cp .env.example .env.local
npm ci
```

## Lệnh

| Lệnh | Làm gì |
| --- | --- |
| `npm run dev` | Chạy web ở http://localhost:3000 |
| `npm run studio` | Chạy Sanity Studio ở http://localhost:3333 |
| `npm run check` | Lint, kiểm tra kiểu, test. Phải xanh trước khi mở PR |
| `npm run build` | Build web và Studio ra thư mục tĩnh |
| `npm run build:fixture` rồi `npm run e2e` | Build web bằng dữ liệu mẫu và chạy test Playwright (cần Google Chrome) |

## Quy trình sửa

1. Tạo nhánh từ `main`: `r<round>/<việc>`.
2. Sửa, chạy `npm run check`.
3. Mở PR. CI chạy lại kiểm tra.
4. Gộp (squash). GitHub Actions tự tải lên staging.
5. Xem staging, ổn thì tạo tag `v*` để lên web thật (từ R7).

Sửa nội dung (chữ, ảnh, giá, kho) làm trong Studio, không cần sửa code.
