# RUNBOOK: vận hành wingx-web

Việc cần làm khi có sự cố hoặc khi đổi cấu hình. Ghi thêm mỗi khi xử lý một sự cố mới.

## Hạ tầng

| Thứ | Ở đâu | Ghi chú |
| --- | --- | --- |
| Tên miền | Mắt Bão, wingx-logistics.vn | NS ns1/ns2.matbao.vn, hết hạn 17/12/2027 |
| DNS | Mắt Bão → Bản ghi DNS | A `@`, `www`, `staging`, `mail` → 103.221.221.94; MX 10 mail.wingx-logistics.vn; SPF, DKIM `default._domainkey`, DMARC `p=none` |
| Hosting | AZDIGI, cPanel user `khvobsfh` | SSH cổng 2210, chỉ đăng nhập bằng khóa |
| Thư mục web thật | `/home/khvobsfh/wingx-logistics.vn/current` | `current` là symlink tới `releases/<thời điểm>`. Đã thử 17/12: Apache theo symlink được |
| Thư mục staging | `/home/khvobsfh/staging.wingx-logistics.vn/current` | Như trên |
| SSL | cPanel AutoSSL / Let's Encrypt | Tự gia hạn, hết hạn đầu tiên 17/03/2027 |
| Email | Hộp thư info@ trên hosting | Gửi qua mailgateway.azdigihost.com |
| Backup hosting | JetBackup 5 trong cPanel | Hằng ngày và hằng tháng, lưu FPT NAS |
| Code | github.com/WINGXLOGISTICS/wingx-web | `main` khóa bằng ruleset `protect-main` |
| Nội dung | Sanity, project `zr3zhc01`, dataset `production` | |

Mật khẩu và khóa: Bitwarden. Không ghi vào file này.

## Khóa và biến cho GitHub Actions

| Tên | Loại | Ở đâu | Ghi chú |
| --- | --- | --- | --- |
| `SSH_HOST`, `SSH_PORT`, `SSH_USER` | Variable (repo) | 103.221.221.94, 2210, khvobsfh | Không bí mật |
| `SITE_URL` | Variable (environment) | staging / production | `https://staging.wingx-logistics.vn`, `https://wingx-logistics.vn` |
| `SSH_KNOWN_HOSTS` | Secret (repo) | `ssh-keyscan -p 2210 103.221.221.94` | Đổi khi AZDIGI đổi server |
| `SSH_PRIVATE_KEY` | Secret (repo) | Khóa `github_actions_deploy` (ed25519), tạo 17/12/2026 | Khóa công khai đã authorize trong cPanel → SSH Access |
| `BASIC_AUTH` | Secret (environment staging, production) | `user:mật khẩu` của từng môi trường | Dùng cho bước kiểm tra sau khi tải lên. Production: xóa ngày ra mắt |
| `SITE_INDEXABLE` | Variable (environment production) | Trống hoặc `true` | `true` = đã ra mắt: bỏ mật khẩu, cho index. Xem "Ngày ra mắt" |
| `TURNSTILE_SITE_KEY` | Variable (environment staging, production) | Site Key của widget Cloudflare Turnstile | Công khai. Xem "Cloudflare Turnstile" |

Đổi khóa deploy: tạo khóa mới, import và authorize trong cPanel, thay `SSH_PRIVATE_KEY`, rồi deauthorize và xóa khóa cũ.

## Mật khẩu web thật đến ngày ra mắt

1. cPanel → Directory Privacy → thư mục `wingx-logistics.vn` → bật "Password protect", tạo user và mật khẩu (Nhi tự đặt, lưu Bitwarden).
2. GitHub → Environments → production: secret `BASIC_AUTH` = `user:mật khẩu` vừa tạo.

Khối mật khẩu và `noindex` nằm trong `hosting/prelaunch.htaccess`, chỉ được ghép khi `SITE_INDEXABLE` chưa bằng `true`.

## Ngày ra mắt

1. GitHub → Settings → Environments → production → Add environment variable: `SITE_INDEXABLE` = `true`.
2. Tạo tag `v1.0.0` (Releases → Draft a new release, hoặc `git tag v1.0.0 && git push origin v1.0.0`). Workflow deploy tải lên web thật.
3. cPanel → Directory Privacy → `wingx-logistics.vn` → bỏ tick "Password protect", Save. (Bước này cần thiết: cPanel tự đặt thêm 1 file mật khẩu ở thư mục cha.)
4. GitHub → environment production: xóa secret `BASIC_AUTH`.
5. Kiểm tra trong cửa sổ ẩn danh: trang chủ mở không hỏi mật khẩu; `https://wingx-logistics.vn/robots.txt` có dòng `Sitemap`; `https://wingx-logistics.vn/sitemap.xml` có danh sách trang; gửi 1 lead thử.
6. Search Console: thêm `wingx-logistics.vn`, gửi `sitemap.xml`. Đặt link web trên Google Business, Facebook, LinkedIn, Zalo OA, chữ ký email.

Có sự cố cần đóng web lại: bật lại Directory Privacy, xóa variable `SITE_INDEXABLE`, Actions → deploy → Run workflow (production, ô "Use workflow from" chọn tag mới nhất).

## Web cũ wing-xpress.vn

Đã gỡ: mọi link chuyển 301 về wingx-logistics.vn. Actions → old-site → Run workflow:
- `off`: gỡ (đặt `hosting/wing-xpress.htaccess` vào thư mục web của wing-xpress.vn, giữ file cũ thành `.htaccess.before-off`).
- `restore`: trả lại web cũ như trước.
Không xóa file nào; email @wing-xpress.vn không bị ảnh hưởng.

## Tải lên (deploy)

Tự động. Gộp PR vào `main` → GitHub Actions build → tải lên staging. Web thật tải lên khi tạo tag `v*`.

Mỗi lần tải lên tạo thư mục mới `releases/YYYYMMDD-HHMMSS-<commit>` rồi đổi symlink `current`. Giữ 5 bản gần nhất.

## Quay về bản trước (rollback)

Cách 1, nhanh nhất (vài giây), cần SSH:

```bash
ssh -p 2210 khvobsfh@103.221.221.94
cd ~/staging.wingx-logistics.vn            # hoặc ~/wingx-logistics.vn
ls -1t releases | head                      # xem các bản
ln -sfn "releases/<bản cần quay về>" current
```

Cách 2, không cần SSH: GitHub → Actions → workflow `deploy` → Run workflow, nhập commit hoặc tag cũ. Khoảng 5 phút. Với web thật, ở ô "Use workflow from" phải chọn một tag `v*` (môi trường production chỉ nhận tag).

## Sự cố thường gặp

| Hiện tượng | Kiểm tra |
| --- | --- |
| Web trắng hoặc 404 sau khi tải lên | `ls -l current` có trỏ đúng thư mục không; quay về bản trước |
| Sửa nội dung Sanity không thấy | Actions có chạy build lại không; trang HTML có bị cache (header `Cache-Control`) |
| Báo giá không gửi được | cPanel → Track Delivery; giới hạn gửi mỗi giờ của AZDIGI |
| Email vào Spam | SPF, DKIM, DMARC bằng `dig TXT`; "Hiện bản gốc" trong Gmail |
| SSL hết hạn | cPanel → SSL/TLS Status; DNS còn trỏ đúng IP không |

## Cảnh báo bảo mật thư viện (Dependabot)

- `overrides` trong `package.json` ép bản đã vá của `minimatch`, `js-yaml`, `smol-toml`. Cả ba chỉ nằm trong công cụ dòng lệnh của Sanity (`sanity dev`, `sanity build`), không có trong web khách xem. Khi `@sanity/cli` tự dùng bản mới thì bỏ `overrides`.
- Sau khi sửa: `npm ci`, `npm ls js-yaml smol-toml minimatch` (không được báo `invalid` hay thiếu gói), `npm audit`, `npm run build -w studio`. Chỉ xem `npm audit` là chưa đủ: thiếu hẳn gói thì audit vẫn báo 0 lỗ hổng.

## Liên hệ

- Hosting: hỗ trợ AZDIGI (ticket trong trang khách hàng AZDIGI).
- Tên miền, DNS: Mắt Bão.

## Nhập dữ liệu kho vào Sanity

File `studio/seed/warehouses.ndjson` sinh từ gói hand-off bằng `npm run seed:warehouses`. Test trong CI báo lỗi nếu file lệch với hand-off.

File có đủ dữ liệu kho trong `04-content/warehouses.json` (tên, mã, slug, vùng, khu vực, link bản đồ, PCCC, bốc xếp, dịch vụ, diện tích trống kèm ngày...) và ảnh trong `02-photos`. Ảnh được tải lên Sanity lúc nhập (đường dẫn tương đối tính từ `studio/seed/`, nên phải chạy trong repo đầy đủ). Không có giá. Bảng giá chỉ nhập tay trong Studio sau khi sales duyệt, kèm người xác nhận và ngày.

Nhập (người có quyền Editor trên project `zr3zhc01`):

```bash
cd studio
npx sanity login
npx sanity dataset import seed/warehouses.ndjson --dataset production --replace
```

- `sanity login` mở trình duyệt để đăng nhập tài khoản Sanity của chính người chạy lệnh. Không cần tạo token.
- `--replace`: `_id` cố định theo mã kho (`warehouse-as`…), nên nhập lại sẽ ghi đè 6 kho này, không tạo bản trùng. Sửa trong Studio sau khi nhập sẽ bị ghi đè nếu nhập lại. Ảnh trùng nội dung không bị tải lên 2 lần.
- Sau khi nhập, chạy lại workflow `deploy` (staging) để trang dựng lại với dữ liệu mới, vì web là trang tĩnh, đọc Sanity lúc build.
- **Không nhập lại vào `production` nữa:** file này là dữ liệu tháng 12/2026 ban đầu. Nhập lại sẽ xóa tên, dịch vụ, khoảng cách (R18) và nội dung riêng (R23) của 6 kho.

### Nội dung riêng và thông số 6 kho (SPEC R23)

Làm một lần. Ghi trước hay sau khi phát hành đều được: web cũ bỏ qua ô mới, còn khoảng cách, địa chỉ Sóng Thần 3, link bản đồ và ảnh thì đổi ngay khi web dựng lại.

1. Chạy thử, đọc phần thay đổi in ra:

   ```bash
   node scripts/r23-warehouses.mjs
   ```

2. Nhi tạo token Editor trong sanity.io/manage, tự dán vào terminal rồi ghi thật. Script lưu bản sao vào `backups/` trước khi ghi. Web thật tự dựng lại sau 3–4 phút.

   ```bash
   SANITY_WRITE_TOKEN=... node scripts/r23-warehouses.mjs --write
   ```

3. Xóa token trong sanity.io/manage. Mở `/kho-bai/song-than-3/` và `/en/warehouse/song-than-3/` kiểm tra địa chỉ, khoảng cách và phần giới thiệu dưới ảnh.

Từ đó về sau sửa chữ và thông số trong Studio (document Kho, các ô "Giới thiệu", "Mô tả trên Google", "Thông số kho"). Không chạy lại script, vì nó ghi đè chữ đã sửa.

### Dòng lớn đầu trang 6 kho (SPEC R25)

Làm một lần, sau khi phát hành bản có hai ô mới "Dòng lớn đầu trang" và "Câu mở đầu dưới dòng lớn". Dùng phiên đăng nhập Sanity CLI của người chạy lệnh (`npx sanity login`), không cần token.

1. Chạy thử, đọc phần thay đổi in ra:

   ```bash
   cd studio && npx sanity exec ../scripts/r25-headings.mjs --with-user-token
   ```

2. Ghi thật. Script lưu bản sao vào `backups/` trước khi ghi:

   ```bash
   cd studio && npx sanity exec ../scripts/r25-headings.mjs --with-user-token -- --write
   ```

Từ đó về sau sửa hai ô này trong Studio, không chạy lại script.

### Dịch vụ vận tải

File `studio/seed/transport-services.ndjson` sinh từ mockup `TrLanding1.dc.html` bằng `npm run seed:transport` (6 dịch vụ, `_id` cố định `transport-fcl`...). Nhập giống kho:

```bash
cd studio
npx sanity dataset import seed/transport-services.ndjson --dataset production --replace
```

Tuyến LCL chưa chốt nên ô Coverage của LCL để trống; khi có thì sửa trong Studio, không nhập lại file.

### Vị trí tuyển dụng (R15)

File `studio/seed/jobs.ndjson` có 2 vị trí đầu tiên (Senior Marketing Executive / Marketing Team Lead, Marketing Intern), nội dung theo canvas "WingX Careers: demo layout" (`_id` cố định `job-<slug>`). Nhập một lần, dùng `--missing` để không ghi đè bản đã sửa trong Studio:

```bash
cd studio
npx sanity dataset import seed/jobs.ndjson --dataset production --missing
```

Sau đó Nhi thêm, sửa, đóng vị trí trong Studio, mục "Vị trí tuyển dụng". Đóng vị trí: đổi Trạng thái sang Closed; lần build sau trang của vị trí đó và dòng trong sitemap biến mất.

### Số liệu

Không có file seed. Số trên trang (dải số ở Transport, About us) nhập tay trong Studio, mục "Số liệu", bắt buộc có nguồn và ngày. Trang chưa có số nào thì ẩn cả dải.

## Trang Privacy policy: duyệt và sửa (SPEC R8 Đợt 3, mục 3)

- Nội dung nằm trong Sanity Studio, mục "Chính sách dữ liệu". Bản đầu nhập từ `studio/seed/privacy.ndjson` (sinh bằng `node scripts/seed-privacy.mjs`):

  ```bash
  cd studio && npx sanity dataset import seed/privacy.ndjson --dataset production --missing
  ```

- Chưa có "Ngày duyệt": trang chỉ hiện trên staging (có dòng "Draft for review"), web thật không có trang, không có link.
- Duyệt: điền "Người duyệt" và "Ngày duyệt", bấm Publish, rồi dựng lại web thật (tag mới hoặc chạy workflow `deploy` với target production). Trang, link ở chân trang, link ở form báo giá và dòng trong sitemap cùng hiện.
- Sửa nội dung sau này: sửa trong Studio, đổi "Ngày cập nhật", dựng lại web.

## Trang pháp lý: phát hành và sửa (SPEC R21)

Phát hành lần đầu, khi Nhi nói rõ:

1. Điền ngày đăng vào `LEGAL_UPDATED` (`web/src/content/legal.ts`), ví dụ `'2026-12-31'`, gộp cùng bản phát hành rồi gắn tag.
2. Web thật có trang mới rồi mới sửa chữ trong Sanity. Chạy thử, đọc phần TRƯỚC và SAU:

   ```bash
   node scripts/r21-privacy.mjs --date 2026-12-31
   ```

3. Nhi tạo token Editor trong sanity.io/manage, tự dán vào terminal rồi ghi thật. Script lưu bản sao vào `backups/` trước khi ghi. Web thật tự dựng lại sau 3–4 phút.

   ```bash
   SANITY_WRITE_TOKEN=... node scripts/r21-privacy.mjs --date 2026-12-31 --write
   ```

4. Xóa token trong sanity.io/manage. Mở `/chinh-sach-bao-mat/` và `/en/privacy/` kiểm tra ngày và chữ mới.

Script báo "chữ trong Sanity khác lúc viết script": có người đã sửa trong Studio, xem lại rồi sửa `EDITS` hoặc sửa tay trong Studio.

Sửa chữ sau này: Nhi duyệt chữ mới, sửa `content/legal.ts`, đổi `LEGAL_UPDATED` theo ngày phát hành. Thay ảnh giấy phép: đổi tên file trong `web/public/licences/`, vì trình duyệt giữ ảnh cũ 1 năm.

## Chữ hai ngôn ngữ trong Sanity (SPEC R14 mục 4)

Từ R14, ô chữ của kho, dịch vụ vận tải, số liệu, địa chỉ công ty và Privacy là ô `{ en, vi }`, hiện cạnh nhau trong Studio. Ô tiếng Việt trống thì Studio cảnh báo (vẫn Publish được), web tiếng Việt dùng tạm bản tiếng Anh, và log dựng web có dòng `i18n: N ô Sanity chưa có bản tiếng Việt: ...` để bổ sung.

Dữ liệu cũ chuyển sang ô mới bằng `scripts/i18n-migrate.mjs`, một lần, lúc phát hành R14. **Thứ tự quan trọng**: web đang chạy bản cũ đọc ô cũ, nên chỉ chuyển dữ liệu sau khi web và Studio bản mới đã lên.

1. Phát hành bản có R14 (web, Studio). Web và Studio bản mới đọc được cả dữ liệu cũ lẫn mới.
2. Đẩy Apps Script bản mới (`clasp push`, cùng PR f). Email báo giá đọc địa chỉ ở cả hai dạng.
3. Nhi tạo token Editor trong sanity.io/manage (project zr3zhc01, API, Tokens), chỉ dùng trong terminal, không lưu vào repo. Xóa token sau khi xong.
4. Chạy thử trên bản sao dataset (Nhi tự gõ, token dán trong terminal):

   ```bash
   cd studio && npx sanity dataset copy production r14-copy
   ```

   ```bash
   SANITY_WRITE_TOKEN=... node scripts/i18n-migrate.mjs --dataset r14-copy
   ```

   ```bash
   SANITY_WRITE_TOKEN=... node scripts/i18n-migrate.mjs --dataset r14-copy --apply
   ```

   Lệnh không có `--apply` chỉ in những gì sẽ đổi. Chạy lại lần nữa phải ra "0 cần đổi".
5. Chạy thật trên `production` (hai lệnh như trên, đổi `r14-copy` thành `production`), rồi dựng lại web (workflow `content-rebuild`). Xóa bản sao: `npx sanity dataset delete r14-copy`.

Ghi chú:
- Bản dịch lấy từ `scripts/i18n-vi.json` (khóa là chữ tiếng Anh). Chữ chưa có trong file thì chỉ có bản tiếng Anh; script in danh sách để bổ sung trong Studio.
- Script chuyển cả bản nháp (`drafts.`) và kiểm tra `_rev`: document vừa sửa trong Studio lúc chạy thì bỏ qua, chạy lại là xong.
- File seed cũ (`studio/seed/*.ndjson`) vẫn tạo ô dạng cũ. Nhập lại từ seed thì chạy lại script sau khi nhập.
- 20/12/2026 (R14 g): thêm tên kho (`name`) và khu vực ngắn (`locality`) vào danh sách ô hai ngôn ngữ. Thứ tự: phát hành web + Studio, đẩy Apps Script production (đọc được cả tên dạng cũ và mới), rồi chạy lại script trên `production` (Nhi dán token Editor trong Terminal) và `content-rebuild`. Tên đã bắt đầu bằng "Kho" (ví dụ "Kho hàng nguy hiểm") thì web không thêm chữ "Kho" lần nữa.


Đúng như trang Privacy: lead xóa sau 24 tháng từ lần liên hệ cuối (lúc nhận form hoặc lần gửi báo giá cuối), lượt gửi form (IP băm) xóa sau 1 ngày.

- MySQL: mỗi lần deploy, `scripts/deploy.sh` ghi (hoặc ghi lại) một dòng crontab chạy `api/purge.php` lúc 03:00 hằng ngày, kết quả ghi vào `~/<tên miền>/purge.log`. Log deploy có dòng "Cron xóa dữ liệu quá hạn: 1 dòng". Logic: `api/src/Retention.php`.
- Sheet Leads (Nhi làm 1 lần cho mỗi project Apps Script nhận lead, staging và production):
  1. Mở project Apps Script nhận lead, bấm biểu tượng đồng hồ "Triggers" ở cột trái.
  2. "Add Trigger": hàm `purgeOld`, deployment "Head", nguồn "Time-driven", "Week timer", "Every Monday", giờ "3am to 4am". Lưu, cấp quyền nếu Google hỏi.
  3. Muốn chạy thử: chọn hàm `purgeOld` trong trình sửa rồi bấm Run (chỉ xóa dòng đã quá 24 tháng).
- Logic sheet: `apps-script/src/retention.ts`. Đổi thời hạn thì sửa cả hai chỗ và trang Privacy trong Sanity.
- Hồ sơ ứng tuyển (SPEC R15 mục 7): xóa sau 12 tháng từ ngày nộp, ở cả 4 nơi.
  - MySQL và file CV: cùng cron `api/purge.php` ở trên (`api/src/ApplicationRetention.php`). Xóa dòng `applications`, file `<mã>.pdf` của hồ sơ đó, và file CV mồ côi sửa lần cuối trước mốc 12 tháng.
  - Tab Applicants và CV trong Drive: cùng trigger `purgeOld` hằng tuần ở trên (`apps-script/src/applicant.ts`). File CV tạo trước mốc 12 tháng bị bỏ vào thùng rác Drive (Drive tự xóa hẳn sau 30 ngày).
  - Ứng viên xin xóa sớm (qua info@): xóa dòng trong tab Applicants, file CV trong Drive, và nhờ người quản trị xóa dòng `applications` cùng file trong thư mục CV trên hosting.
- Tin nhắn trang Liên hệ (SPEC R18 mục 3): `api/contact.php` lưu bảng `contact_messages` (migration `005_contact_messages.sql`) và gửi email về info@ (không qua Apps Script); email có Reply-To là địa chỉ khách, bấm Trả lời là trả lời thẳng cho khách. Cùng cron `api/purge.php` xóa dòng quá 12 tháng từ ngày gửi (`api/src/ContactRetention.php`). Khách xin xóa sớm (qua info@): nhờ người quản trị xóa dòng theo mã `LH-...` hoặc email.

## Tự dựng lại khi Publish (SPEC R9, R19, làm 1 lần)

Publish nội dung trong Studio thì Sanity gọi GitHub, workflow `content-rebuild` đợi 60 giây rồi dựng lại web thật (tag phát hành mới nhất, không bao giờ từ `main`) và staging (`main`) với nội dung mới. Gồm mọi loại web đọc: bài blog (Anh và Việt), vị trí tuyển dụng, kho, bảng giá kho, dịch vụ vận tải, số liệu, chính sách bảo mật, Thông tin chung. Bản nháp không gọi dựng lại. Publish liền nhiều lần, mỗi lần cách nhau dưới 1 phút, thì chỉ dựng 1 lần sau lần cuối (lần trước hiện "cancelled" trong Actions). Ngoài ra workflow tự chạy mỗi ngày 6:00. Publish xong khoảng 3–4 phút sau thấy trên web thật.

Bộ lọc chuẩn nằm ở `scripts/sanity-webhook.mjs` (`node scripts/sanity-webhook.mjs` in ra chuỗi filter). Thêm loại tài liệu mới trong Studio thì test đỏ cho tới khi thêm vào file đó, sửa dòng Filter dưới đây, rồi Nhi dán lại vào Sanity.

Nhi làm (Claude không tạo token, không xem giá trị token, không vào Sanity manage):

1. GitHub → ảnh đại diện → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
   - Resource owner: WINGXLOGISTICS. Repository access: Only select repositories → `wingx-web`.
   - Permissions → Repository permissions → Contents: Read and write. Không chọn quyền nào khác.
   - Expiration: tối đa cho phép; ghi ngày hết hạn vào lịch để tạo lại.
2. sanity.io/manage → project WingX → API → Webhooks → Create webhook (webhook đã có thì bấm vào webhook → Edit, chỉ sửa Name và Filter):
   - Name: `GitHub rebuild (all content)`
   - URL: `https://api.github.com/repos/WINGXLOGISTICS/wingx-web/dispatches`
   - Dataset: `production`. Trigger on: Create, Update, Delete.
   - Filter (xóa hết chữ cũ, dán đúng 1 dòng): `_type in ["post", "jobOpening", "warehouse", "warehousePriceTable", "transportService", "stat", "privacyPolicy", "siteSettings"] && !(_id in path("drafts.**")) && !(_id in path("versions.**"))`
   - Projection: `{"event_type": "sanity-publish"}`
   - HTTP method: POST. HTTP headers: `Authorization` = `Bearer ` + token ở bước 1; `Accept` = `application/vnd.github+json`.
   - Bỏ chọn "Trigger webhook when drafts are modified".
   - Bấm Save.
3. Thử: trong Studio mở một kho, sửa 1 chữ, Publish. Mở GitHub → Actions: thấy `content-rebuild` (đợi 60 giây) rồi 2 lần `deploy` (production trên tag `v*`, staging trên `main`). Khoảng 3–4 phút sau trang kho trên web thật đổi theo. Sửa lại như cũ, Publish lần nữa.

Dựng lại bằng tay: GitHub → Actions → content-rebuild → Run workflow.
Token hết hạn thì webhook báo lỗi 401 trong Sanity (mục Webhooks → Attempts): tạo token mới, dán lại ở bước 2. Lần chạy 6:00 vẫn chạy vì không cần token.

## Đăng bài blog (SPEC R9b)

Phiên nội dung (Claude Code, thư mục WINGX) soạn bài, Nhi duyệt trong chat, rồi một lệnh đăng cả 2 bản lên Sanity. Webhook ở mục trên dựng lại web, khoảng 3–4 phút sau bài lên wingx-logistics.vn.

**Thư mục bài:** `WINGX/blog/<slug>/`, cạnh repo, không đưa lên GitHub. Mẫu đầy đủ: `tests/fixtures/blog-post/` (bài mẫu chỉ dùng cho test, không đăng).

- `post.md`: phần đầu giữa hai dòng `---` (YAML) với các ô `title`, `slug`, `description`, `publishedAt` (YYYY-MM-DD), `topic`, `outline`, `coverImage` (`file`, `alt`, `credit`), `sources` (3 đến 5 mục: `title`, `publisher`, `date`, `url`), `recommended` (slug bài tiếng Anh đã đăng, tối đa 3). Không bắt buộc: `updatedAt` (YYYY-MM-DD, khi sửa nội dung bài đã đăng; không sớm hơn ngày đăng, không sau hôm nay), `series` và `seriesPart` (loạt bài trong `packages/blog/src/taxonomy.ts` và thứ tự từ 1, phải đi cùng nhau, hai bài cùng loạt không trùng số). Sau đó là thân bài tiếng Anh.
- `post.vi.md`: chỉ có `title`, `description`, `coverImage.alt`, có thể có `sources` (không có thì dùng nguồn bản Anh) và `updatedAt` riêng của bản Việt. Ảnh bìa có chữ tiếng Việt: thêm `coverImage.file` (ví dụ `cover-vi.png` trong thư mục bài, rộng ít nhất 1200px) và `coverImage.credit` nếu khác bản Anh; không có thì bản Việt dùng ảnh bìa bản Anh. Slug, chủ đề, sườn, ngày đăng, loạt bài lấy từ bản Anh.
- Ảnh .jpg, .png, .webp nằm ngay trong thư mục, tối đa 5 MB. Ảnh bìa rộng ít nhất 1200px.

**Thân bài:** đoạn văn (ngăn bằng dòng trống), `##` H2, `###` H3, `- ` hoặc `1. ` danh sách, `**đậm**`, `*nghiêng*`, `[chữ](https://...)`. Ba khối riêng:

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

**Khối số liệu dạng chữ (SPEC R17):** con số, checklist, mốc thời gian, bảng viết bằng chữ, không vẽ thành hình. Mỗi khối được đánh số chung với hình ("Figure 3.") và bắt buộc có `caption` và `credit`. Dòng `item:` hoặc `row:` lặp lại cho từng mục, các phần trong một dòng ngăn bằng `|`.

```text
::: stats
title: ...
subtitle: ... (không bắt buộc)
item: tên | số | ghi chú (không bắt buộc) | nhãn ngày (không bắt buộc)
caption: ...
credit: ...
:::

::: checklist
title: ...
item: việc cần làm
:::

::: timeline
title: ...
item: 2027-03-01 hoặc nhãn | nội dung
:::

::: table
head: | Cột 1 | Cột 2
row: Dòng | ô | ô
:::

::: bars
title: ...
unit: VND per m² per month
type: single (hoặc grouped, stacked, range)
series: Nhóm 1 | Nhóm 2 (chỉ grouped và stacked)
row: nhãn | số | chữ trên thanh                       (single)
row: nhãn | số 1 | chữ 1 | số 2 | chữ 2               (grouped, stacked: mỗi nhóm một cặp)
row: nhãn | số nhỏ | số lớn | chữ trên thanh          (range)
:::

::: card
file: truck.jpg
alt: ...
imageCredit: ...
title: ...
row: nhãn | nội dung
:::
```

(Các khối từ `checklist` trở đi cũng có `caption:` và `credit:` như `stats`.)

Số trong `bars` viết không dấu phẩy (150000, 4.5). Chữ trên thanh là chữ hiện ra, viết đúng như trong bài ("VND 150,000"). Thanh dài nhất là 100%.

Giới hạn: `stats` 1 đến 6 mục, `checklist` và `timeline` 2 đến 10 mục, `bars` 2 đến 12 dòng, `card` 2 đến 6 dòng, `table` 2 đến 4 cột và 2 đến 8 dòng; mỗi dòng của `table` có đúng số ô như `head`. Bản Việt phải có đủ các khối như bản Anh, cùng loại, cùng thứ tự. Bảng Markdown (`|` đầu dòng) ngoài khối `::: table` bị báo lỗi.

Cú pháp khác (H1, H4, bảng Markdown, ảnh Markdown, HTML, `>`, code) bị báo lỗi.

**Các bước (chạy trong thư mục `wingx-web`):**

1. `npm run post:check -- ../blog/<slug>`: chỉ kiểm tra, không ghi gì. Sửa hết lỗi.
2. Gửi Nhi bài và kết quả kiểm tra. Chờ Nhi trả lời "Duyệt".
3. `npm run post:publish -- ../blog/<slug>`: kiểm tra lại rồi nhập cả bản Anh và bản Việt (đã Publish) vào Sanity.
4. Khoảng 2 phút sau mở link lệnh in ra, kiểm tra bài đã lên, báo Nhi.

Sửa bài đã đăng bằng lệnh này: sửa file rồi chạy lại kèm `--update`. Bài tạo trong Studio thì sửa trong Studio. Gỡ hoặc xóa bài: làm trong Studio (Unpublish), lệnh không làm việc đó.

**Cần có trên máy:**
- Đăng nhập Sanity CLI (`cd studio && npx sanity login`, Nhi đăng nhập). Lệnh dùng phiên này, không cần khóa API.
- `WINGX/.blog-banned-names.txt`: danh sách tên chủ kho chép từ Bitwarden, mỗi dòng một tên. Không có file thì lệnh in cảnh báo và bỏ qua bước rà tên. File này không đưa vào repo.

Lệnh không kiểm tra được: số liệu có nguồn trong bài, giọng văn, ảnh người do AI tạo. Phiên nội dung tự rà trước khi gửi Nhi duyệt.

## SEO và AI Search (SPEC R10)

### Bot tìm kiếm và bot AI vào được web

- Danh sách bot phải vào được: `api/bots.json` (một chỗ). Kiểm tra: `node scripts/check-bots.mjs` (mặc định web thật). Workflow `bot-check` chạy thứ Hai 7:00; lỗi là có bot bị chặn.
- Hosting là AZDIGI (cPanel, LiteSpeed). Mắt Bão chỉ giữ tên miền và DNS. Việc chặn bot hay chặn truy cập nằm ở máy chủ, nên gửi ticket cho AZDIGI: my.azdigi.com → Hỗ trợ → Mở ticket, bộ phận Kỹ thuật, chọn gói hosting của wingx-logistics.vn.
- 19/12/2026: máy chủ trả mã 406 cho GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Applebot, CCBot (và Bytespider, giữ chặn theo SPEC). `.htaccess` và `robots.txt` của web không chặn. Cho tới khi AZDIGI gỡ chặn, workflow `bot-check` sẽ báo lỗi mỗi tuần.
- 19/12/2026: máy chủ chặn mọi kết nối từ ngoài Việt Nam (cổng 80 và 443 timeout từ Mỹ, Đức, Singapore, Nhật, Hồng Kông; chỉ node Việt Nam trả 200). Search Console báo "Server connection error" cho mọi trang và từ chối Request indexing. Ngày 18/12 Googlebot vẫn vào được. Từ máy ở Việt Nam sẽ không thấy lỗi này.
- Kiểm tra truy cập từ nước ngoài: check-host.net → Check HTTP → `https://wingx-logistics.vn/`. Các node ngoài Việt Nam phải trả 200.
- Nội dung ticket (Nhi gửi từ tài khoản AZDIGI), bản đầy đủ ở `WINGX/seo/ticket-azdigi-hosting.md`:

  > Tiêu đề: GẤP: wingx-logistics.vn không truy cập được từ nước ngoài, Google không thu thập được
  >
  > 1. Gỡ chặn theo quốc gia (geo-block hoặc anti-DDoS) cho wingx-logistics.vn (IP 103.221.221.94), hoặc ít nhất cho phép dải IP Googlebot (https://developers.google.com/static/search/apis/ipranges/googlebot.json) và Bingbot (https://www.bing.com/toolbox/bingbot.json).
  > 2. Cho phép các bot đang bị trả 406 (User-Agent chứa): GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Applebot, CCBot. Không cần mở Bytespider.
  >
  > Cách kiểm tra việc 2: `curl -I -A "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)" https://wingx-logistics.vn/` trả về 406, cùng lệnh với Googlebot trả về 200.

- AZDIGI báo xong: kiểm tra check-host.net như trên, chạy `node scripts/check-bots.mjs`, thấy "Đạt" thì đánh dấu ô đầu của "Xong khi (R10)" trong SPEC. Sau đó Request indexing các trang chưa có trên Google (khoảng 10 trang mỗi ngày).

### Search Console và Bing Webmaster Tools (làm 1 lần)

1. Search Console, tài khoản info@, property tên miền `wingx-logistics.vn` (xác minh 19/12/2026 bằng bản ghi TXT `google-site-verification=…` ở `@` trong DNS Mắt Bão; không xóa bản ghi này). Property cũ `https://wingx-logistics.vn/` xác minh bằng file `web/public/google….html`, cũng không xóa file.
2. Mục Sitemaps: `sitemap.xml` đã gửi 18/12/2026, Google đọc 19/12/2026, trạng thái "Success", 22 URL.
3. Bing Webmaster Tools (bing.com/webmasters), đăng nhập bằng tài khoản Google info@, chọn "Import from Google Search Console", chọn wingx-logistics.vn. Bing tự nhận sitemap.
4. Ghi vào đây: sau 2 tuần, số trang "Indexed" ở cả hai nơi.

### Tự báo trang đổi cho Bing (IndexNow, SPEC R25)

- Workflow `deploy` tự làm sau mỗi lần đưa lên web thật. Mở lần chạy, bước "Báo trang đổi cho Bing (IndexNow)" để xem trang nào đã gửi. Bing nhận rồi vẫn tự quyết định lưu trang nào.
- Bước này có cảnh báo màu vàng thì web vẫn lên bình thường. Chép danh sách trong bước đó, dán vào Bing Webmaster Tools, mục URL Submission (tối đa 100 trang mỗi ngày).
- "Chưa có bản trước để so" là bình thường ở lần đầu, hoặc ngay sau khi quay về bản cũ hơn R25.
- File khóa (`/<khóa>.txt`) và `/page-hashes.json` sinh ra lúc đóng gói, không sửa tay. Khóa nằm trong `scripts/indexnow.mjs`, không phải bí mật.

Lưu ý DNS Mắt Bão: bản ghi TXT cùng Host `@` là một bản ghi nhiều giá trị. Thêm TXT mới ở `@` bằng "Tạo bản ghi" sẽ ghi đè SPF. Muốn thêm thì bấm sửa bản ghi `@` TXT có sẵn → "Thêm giá trị". Sau khi sửa, kiểm tra `dig +short TXT wingx-logistics.vn @ns1.matbao.vn` vẫn còn dòng `v=spf1 …`.

### Google Business Profile (làm 1 lần)

1. business.google.com, tài khoản info@, tạo hồ sơ "WingX Logistics".
2. Danh mục chính "Logistics service", thêm danh mục phụ "Warehouse".
3. Văn phòng có người làm việc: nhập địa chỉ như chân trang. Không: chọn không có địa chỉ cho khách đến, khu vực phục vụ TP.HCM, Bình Dương, Đồng Nai, Long An.
4. Hotline, web `https://wingx-logistics.vn/`, giờ làm việc: chép đúng như "Thông tin chung" trong Sanity.
5. Mô tả: 2 đến 3 câu có số (số kho, khu vực, dịch vụ). Không nêu tên chủ kho, không hứa thời gian phản hồi.
6. Xác minh theo cách Google yêu cầu (thường là quay video văn phòng hoặc nhận mã). Không tạo hồ sơ cho kho đối tác. Không mua review.

Link hồ sơ trên web (SPEC R24): Studio → "Thông tin chung" → ô "Google Business Profile link", dạng `https://www.google.com/maps?cid=<mã số>`, rồi Publish. Nút bản đồ ở trang Liên hệ và địa chỉ ở chân trang dùng link này. Trước khi Publish, mở link trong cửa sổ ẩn danh: phải ra đúng hồ sơ WingX ở 22C Đồng Xoài. Link `share.google` mở trang tìm kiếm, không mở bản đồ, nên web bỏ qua.

## Gắn UTM cho link đăng ngoài web (SPEC R12 Đợt 1)

Khi khách bấm link có UTM rồi gửi form báo giá, sheet Leads ghi mã đó ở cột "Nguồn (UTM)". Dashboard → "Nguồn lead" đếm lead theo nguồn.

Quy ước (chữ thường, không dấu, không khoảng trắng; nối bằng `-`):

| Ô | Ý nghĩa | Giá trị dùng |
|---|---|---|
| `utm_source` | Kênh | `linkedin`, `facebook`, `zalo`, `email`, `gbp` |
| `utm_medium` | Kiểu đăng | `social` (bài đăng), `message` (tin nhắn), `email`, `profile` (link trên hồ sơ) |
| `utm_campaign` | Đợt hoặc bài | tên ngắn, ví dụ `tet-2027`, `blog-dem-det`, `signature` |

5 link mẫu:

| Dùng ở | Link |
|---|---|
| Bài LinkedIn của trang WingX | `https://wingx-logistics.vn/warehouse/?utm_source=linkedin&utm_medium=social&utm_campaign=tet-2027` |
| Bài Facebook | `https://wingx-logistics.vn/?utm_source=facebook&utm_medium=social&utm_campaign=tet-2027` |
| Tin nhắn Zalo gửi khách | `https://wingx-logistics.vn/quote/?utm_source=zalo&utm_medium=message&utm_campaign=chao-gia` |
| Chữ ký email của sale | `https://wingx-logistics.vn/?utm_source=email&utm_medium=email&utm_campaign=signature` |
| Ô website trên Google Business Profile | `https://wingx-logistics.vn/?utm_source=gbp&utm_medium=profile&utm_campaign=gbp` |

Lưu ý:

- Giá trị có dấu, khoảng trắng hoặc ký tự lạ bị bỏ (lưu rỗng). Mỗi ô tối đa 100 ký tự.
- Không gắn UTM cho link nội bộ giữa các trang WingX: chỉ trang khách vào đầu tiên được ghi.
- Mã chỉ giữ trong tab trình duyệt của khách; đóng tab là mất. Không dùng cookie.
- Cột "Kết quả" trong sheet Leads: chọn `Đang trao đổi`, `Đã ký` hoặc `Không chốt` khi lead có tiến triển.

## Umami: đếm lượt xem và lượt bấm (SPEC R12 Đợt 2)

Umami Cloud, gói Hobby miễn phí: tối đa 100.000 lượt ghi nhận mỗi tháng, giữ số liệu 6 tháng. Không cookie, không lưu IP. Chỉ web thật gửi số liệu; staging và máy local không tải script.

Làm 1 lần:

1. Mở cloud.umami.is/signup, chọn "Continue with Google" bằng tài khoản Google của info@wingx-logistics.vn, chọn gói Hobby.
2. Settings → Websites → Add website: Name `WingX Logistics`, Domain `wingx-logistics.vn`. Nếu được chọn vùng lưu dữ liệu thì chọn EU.
3. Mở website vừa tạo → Edit → chép **Website ID** (dạng `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`). Mã này không phải bí mật.
4. GitHub → Settings → Environments → `production` → Variables → thêm `UMAMI_WEBSITE_ID` = Website ID.
5. Phát hành bản mới (tag `v*`) để web thật dựng lại có script Umami.

Sự kiện web gửi (xem `web/src/lib/analytics.ts`):

| Sự kiện | Khi nào | Kèm |
|---|---|---|
| `lead_submitted` | Máy chủ đã lưu lead. Khách tắt JavaScript thì xem lượt xem trang `/quote/sent/` | `service` |
| `quote_start` | Lần đầu điền một ô sau khi chọn dịch vụ | `service` |
| `form_error` | Bấm gửi mà form báo lỗi | `fields`: tên ô lỗi |
| `contact_click` | Bấm hotline, email, Zalo, LinkedIn, Facebook (SPEC R18 mục 4; trước R18 khóa là `type`) | `channel` (hotline, email, zalo, linkedin, facebook), `place` (float, footer, contact; link ở chỗ khác thì không có) |
| `estimate_used` | Đổi số trong bảng giá ước tính ở trang chủ (1 lần mỗi lần tải trang) | không |
| `blog_read` | Đọc tới 75% bài | `slug` |
| `blog_share` | Bấm nút chia sẻ trong bài (SPEC R16 mục 5) | `network` (facebook, linkedin, zalo, copy), `place` (top, bottom), `slug` |

Trong Umami (làm sau khi có số liệu vài ngày):

- Goals: thêm goal kiểu Event `lead_submitted`, và goal kiểu URL `/quote/sent/`.
- Funnel: bước 1 URL `/`, bước 2 URL `/quote/`, bước 3 Event `quote_start`, bước 4 Event `lead_submitted`.

Gói Hobby giữ số liệu 6 tháng: báo cáo tháng (R12 Đợt 4) ghi số tổng vào sheet để giữ lịch sử.

### Không đếm máy của WingX (SPEC R22)

Người của WingX mở web nhiều nên số liệu bị lẫn với khách. Mỗi người tắt đếm trên máy mình bằng trang [wingx-logistics.vn/khong-dem/](https://wingx-logistics.vn/khong-dem/). Trang này không có trong menu hay trên Google, chỉ gửi địa chỉ cho người trong công ty.

Trên máy tính:

1. Mở trình duyệt hay dùng để xem web WingX, ví dụ Chrome.
2. Bấm vào ô địa chỉ trên cùng, gõ `wingx-logistics.vn/khong-dem/`, bấm Enter.
3. Trong khung trắng đang ghi "Máy này đang được đếm". Bấm nút **Không đếm máy này**.
4. Khung đổi thành "Máy này không bị đếm" là xong. Đóng trang được.
5. Máy có trình duyệt khác cũng dùng để xem web WingX (Safari, Edge, Cốc Cốc) thì mở trình duyệt đó và làm lại từ bước 1.

Trên điện thoại:

1. Mở Safari (iPhone) hoặc Chrome (Android). Đừng bấm link trong Zalo hay Facebook, vì hai app này mở bằng trình duyệt riêng.
2. Gõ `wingx-logistics.vn/khong-dem/` vào ô địa chỉ rồi mở.
3. Bấm **Không đếm máy này**, thấy "Máy này không bị đếm" là xong.

Muốn máy được đếm lại: mở lại trang đó, bấm **Đếm lại máy này**.

Cần biết:

- Mỗi trình duyệt trên mỗi máy làm một lần. Cửa sổ ẩn danh và trình duyệt trong Zalo, Facebook tính riêng, vẫn bị đếm.
- Safari trên iPhone và Mac tự xóa lựa chọn này sau 7 ngày dùng Safari mà không vào web WingX. Trên Mac nên dùng Chrome để xem web WingX. Trên iPhone, hơn một tuần chưa vào web WingX thì mở trang này kiểm tra trước.
- Xóa dữ liệu duyệt web (cookie, dữ liệu trang) hoặc đổi máy là phải làm lại.
- Trang ghi "Chưa đổi được trên trình duyệt này": trình duyệt đang chặn lưu hoặc tắt JavaScript. Dùng Chrome hoặc Safari ở cửa sổ thường.
- Chỉ có tác dụng từ lúc bấm. Lượt xem cũ trong Umami giữ nguyên, nên khi so số liệu hãy lấy từ ngày cả nhóm đã tắt đếm.

### Khóa API cho "Đọc nhiều" trên blog (SPEC R16 mục 1)

Lúc build, web đọc lượt xem từng bài trong 90 ngày để xếp "Đọc nhiều". Chỉ Nhi làm, không gửi khóa qua chat:

1. Umami Cloud → Settings → API keys → Create key. Chép khóa.
2. GitHub → Settings → Secrets and variables → Actions → **Repository secrets** → New: tên `UMAMI_API_KEY`, dán khóa.
3. Lần dựng lại kế tiếp (Publish bài hoặc 6:00 hằng ngày) tự dùng khóa.

Khóa chỉ truyền vào bước Build của `deploy.yml`, tên không có `NEXT_PUBLIC_` nên không vào file gửi cho trình duyệt; trang chỉ nhận thứ tự bài, không nhận số lượt xem. Staging không có `UMAMI_WEBSITE_ID` nên luôn xếp theo Mới nhất. Không có khóa, API lỗi hoặc chậm quá 10 giây, hoặc chưa đủ dữ liệu (dưới 100 lượt xem hoặc dưới 5 bài có lượt xem): build vẫn xanh, không có nút "Đọc nhiều". Mỗi khóa được gọi 50 lần mỗi 15 giây; mỗi lần build chỉ gọi 1 lần. Lộ khóa thì xóa khóa trong Umami, tạo khóa mới, dán lại secret.

## Database và file cấu hình (làm 1 lần cho mỗi môi trường)

Actions → server-setup → Run workflow, chọn môi trường. Workflow:
- tạo database và user MySQL `khvobsfh_wxstg` (staging) hoặc `khvobsfh_wxprod` (web thật) bằng `uapi`;
- sinh mật khẩu database, `ip_salt`, `apps_script_secret` ngay trên server, ghi vào `~/<tên miền>/wingx-config.php` (quyền 600), không in ra log;
- chạy migration; với staging gửi thêm 1 lead thử.
Đã có file cấu hình thì không tạo lại. Cần xem hay đổi giá trị: mở file trong cPanel File Manager. Đổi mật khẩu database trong cPanel thì sửa `db_pass` trong file theo.

## Cloudflare Turnstile: captcha cho form báo giá (SPEC R18 mục 10, Nhi làm 1 lần)

Form báo giá (và form liên hệ sau này) có ô kiểm tra của Cloudflare. Chế độ Managed: phần lớn khách không phải bấm gì. Không cần chuyển DNS sang Cloudflare, tên miền vẫn ở Mắt Bão. Gói miễn phí đủ dùng.

Có 2 khóa:

- **Site Key** (công khai): nằm trong trang web. Lưu ở GitHub variable `TURNSTILE_SITE_KEY`. Gửi Claude qua chat cũng được.
- **Secret Key** (bí mật): chỉ nằm trong `wingx-config.php` trên hosting, Nhi tự dán. Không gửi qua chat, không ghi vào repo. Claude không đọc file này.

**Bước 1. Tạo tài khoản Cloudflare**

1. Mở `https://dash.cloudflare.com/sign-up`, đăng ký bằng info@wingx-logistics.vn. Mật khẩu lưu Bitwarden, mục "Cloudflare".
2. Mở email xác nhận của Cloudflare, bấm link xác nhận.
3. Góc phải trên → My Profile → Authentication → bật Two-Factor Authentication (ứng dụng xác thực). Mã khôi phục lưu Bitwarden cùng mục.
4. Cloudflare hỏi thêm tên miền (Add a domain) thì bỏ qua: Turnstile không cần.

**Bước 2. Tạo widget**

1. Menu trái → **Turnstile** (nếu không thấy: Application security → Turnstile) → **Add widget**.
2. Widget name: `wingx-web`.
3. Hostname management → Add hostnames, thêm lần lượt 3 tên: `wingx-logistics.vn`, `staging.wingx-logistics.vn`, `localhost`.
4. Widget Mode: **Managed**.
5. Pre-clearance: **No**. Bấm **Create**.
6. Màn hình hiện **Site Key** và **Secret Key**. Lưu cả hai vào Bitwarden, mục "wingx-web: Turnstile". Mở lại được sau ở Turnstile → `wingx-web` → Settings.

**Bước 3. Đặt Site Key vào GitHub** (làm trước bước 4)

1. GitHub → repo `wingx-web` → Settings → Environments → `staging` → Environment variables → **Add environment variable**: Name `TURNSTILE_SITE_KEY`, Value = Site Key → Add variable.
2. Làm lại y hệt với environment `production` (cùng một Site Key).
3. Actions → deploy → Run workflow → target `staging` → Run. Đợi xanh.
4. Mở trang báo giá trên staging, chọn một dịch vụ: thấy ô Cloudflare phía trên nút gửi (thường tự hiện dấu tích).

**Bước 4. Dán Secret Key vào hosting** (staging trước, web thật sau)

Thứ tự quan trọng: có Secret Key mà trang chưa có Site Key thì máy chủ từ chối mọi yêu cầu báo giá. Vì vậy chỉ dán khi bước 3 đã xong cho đúng môi trường đó.

1. cPanel → **File Manager** → thư mục `/home/khvobsfh/staging.wingx-logistics.vn/` (nằm ngoài `public_html`; bật Settings → Show Hidden Files nếu cần).
2. Chuột phải `wingx-config.php` → **Edit** → Edit.
3. Tìm dòng `'turnstile_secret' => '',`. Có rồi thì dán Secret Key vào giữa hai dấu nháy. Chưa có thì thêm một dòng ngay trên dòng `];` cuối file:
   `    'turnstile_secret' => 'DÁN_SECRET_KEY_VÀO_ĐÂY',`
4. **Save Changes**. Không cần deploy lại: máy chủ đọc file ở mỗi lần gửi form.
5. Kiểm tra staging (mục "Kiểm tra" dưới đây). Xanh thì làm lại bước 1–4 với `/home/khvobsfh/wingx-logistics.vn/wingx-config.php`, **sau khi** web thật đã chạy bản phát hành có Turnstile (tag đầu tiên sau R18 f) và thấy ô Cloudflare trên trang báo giá thật.

**Kiểm tra**

- Gửi form báo giá thật trên staging: nhận mã yêu cầu, có dòng mới trong sheet Leads thử.
- Gửi thiếu mã phải bị từ chối. Trong Terminal (thay `user:mật-khẩu` bằng mật khẩu staging trong Bitwarden):
  `curl -s -u 'user:mật-khẩu' -H 'Origin: https://staging.wingx-logistics.vn' -H 'Accept: application/json' -d service=warehouse https://staging.wingx-logistics.vn/api/lead.php`
  Kết quả đúng: `{"ok":false,"error":"captcha"}`. Ra `"error":"invalid"` nghĩa là chưa có Secret Key (máy chủ bỏ qua bước captcha).

**Lưu ý và sự cố**

- Khách tắt JavaScript không qua được captcha: form chuyển sang trang lỗi có email info@wingx-logistics.vn.
- Cloudflare không trả lời được (mạng lỗi, câu trả lời hỏng) thì máy chủ vẫn nhận lead, ghi dòng `wingx turnstile: unreachable` vào error_log của PHP (cPanel → Errors hoặc file `error_log` trong thư mục `api/`). Honeypot và thời gian điền tối thiểu vẫn chặn bot. Thấy nhiều dòng này liền nhau thì xem trang trạng thái Cloudflare.
- Cần tắt captcha gấp (Cloudflare sự cố): sửa thành `'turnstile_secret' => '',` trong `wingx-config.php` của môi trường đó, lưu. Có hiệu lực ngay. Dán lại khóa khi Cloudflare ổn.
- Lộ Secret Key: Turnstile → `wingx-web` → Settings → **Rotate Secret Key**, dán khóa mới vào cả hai file `wingx-config.php`, cập nhật Bitwarden.
- Thêm tên miền mới (ví dụ `www.wingx-logistics.vn` nếu sau này không chuyển hướng về tên miền chính): Turnstile → `wingx-web` → Settings → Hostname management.
- Máy dev và test e2e: để trống `NEXT_PUBLIC_TURNSTILE_SITE_KEY` và `turnstile_secret`, form chạy không có captcha. Muốn thử widget ở máy: dùng khóa thử của Cloudflare `1x00000000000000000000AA` (luôn qua), xem đầu file `tests/e2e/quote-turnstile.spec.ts`.

## Form ứng tuyển: thư mục CV (R15, làm 1 lần cho mỗi môi trường)

CV ứng viên lưu ngoài `public_html`, không ai mở được qua web. Không cần làm tay: mỗi lần deploy, `scripts/deploy.sh` tạo thư mục `cv/` (quyền 700) cạnh `wingx-config.php`, ví dụ `/home/khvobsfh/staging.wingx-logistics.vn/cv`, và PHP tự dùng thư mục này.

- Muốn đặt chỗ khác: thêm `'cv_dir' => '/đường/dẫn',` vào `wingx-config.php`; dòng này thắng thư mục mặc định.
- Lần deploy đầu sau R15, migration tạo bảng `applications`. File `api/.user.ini` nâng giới hạn tải lên PHP (CV tới 5 MB). Kiểm tra: gửi form thử trên staging với PDF khoảng 4 MB; báo lỗi "server" thì xem cPanel → Select PHP Version → Options, đặt `upload_max_filesize` 6M, `post_max_size` 8M.

Không có thư mục CV thì form báo lỗi và ứng viên được mời gửi CV qua info@; không mất hồ sơ nào trong im lặng.

## Apps Script: sheet Leads (làm 1 lần cho mỗi môi trường)

Lead từ form đi: `api/lead.php` → MySQL → Apps Script → sheet "Leads". Staging dùng sheet thử, không gửi email cho khách.
Mật khẩu, mã bí mật và nội dung `.clasprc.json` chỉ Nhi dán, không ai gửi qua chat hay ghi vào repo.

1. Bằng tài khoản Google của WingX: tạo Google Sheet "WingX Leads (staging)". Id sheet là đoạn giữa `/d/` và `/edit` trong địa chỉ.
2. Vào https://script.google.com/home/usersettings, bật "Google Apps Script API".
3. Tạo project mới "wingx-leads-staging". Project Settings: chép Script ID. Thêm Script properties:
   - `SECRET`: chép giá trị `apps_script_secret` trong `wingx-config.php` (mở bằng cPanel File Manager).
   - `SHEET_ID`: id sheet ở bước 1.
   - `SANITY_URL`: `https://zr3zhc01.apicdn.sanity.io/v2024-01-01/data/query/production`
4. Trên Mac: `npx @google/clasp@2.4.2 login`, đăng nhập đúng tài khoản ở bước 1.
5. GitHub → Settings → Environments → staging, thêm secret:
   - `CLASPRC_JSON`: toàn bộ nội dung file `~/.clasprc.json`.
   - `APPS_SCRIPT_ID`: Script ID ở bước 3.
6. Actions → apps-script → Run workflow (staging). Code được đẩy lên project.
7. Trong trình sửa Apps Script: Deploy → New deployment → Web app, Execute as "Me", Who has access "Anyone". Cấp quyền khi được hỏi.
   - Chép Deployment ID vào secret `APPS_SCRIPT_DEPLOYMENT_ID` (lần sau workflow cập nhật đúng bản này, địa chỉ giữ nguyên).
   - Actions → server-setup → Run workflow: chọn môi trường, dán địa chỉ Web app (đuôi `/exec`) vào ô `apps_script_url`. Workflow ghi vào `wingx-config.php` và gửi 1 lead thử.
8. Gửi 1 lead thử trên staging, kiểm tra sheet có dòng mới.

Lead nào Apps Script lỗi vẫn nằm trong bảng `leads` (cột `forwarded_at` trống).

Cột "Trạng thái" trong sheet:
- "Có nháp": kho trong bảng giá, có email nháp theo mẫu "Email khách sẽ nhận" trong demo (artboard Dashboard). Hotline, tên công ty, địa chỉ lấy từ Sanity (Cài đặt chung).
- "Cần xem lại": thuê pallet, hàng nguy hiểm, diện tích ngoài bảng giá.
- "Chờ báo giá": có vận tải.
- "Đã gửi", "Từ chối": do dashboard ghi (kèm cột Người xử lý, Xử lý lúc).

## Apps Script: sheet Applicants và thư mục CV trên Drive (R15, làm 1 lần cho mỗi môi trường)

Hồ sơ ứng tuyển đi: `api/apply.php` → MySQL và thư mục CV trên hosting → Apps Script (cùng project nhận lead) → sheet "Applicants" (tab mới trong cùng Google Sheet, tự tạo ở hồ sơ đầu tiên) và CV trong thư mục Drive của vị trí.

1. Từ R15 (c), script cần quyền Google Drive. Sau lần đẩy code đầu tiên có quyền này: mở project trong trình soạn Apps Script bằng tài khoản Google của WingX, chọn hàm `purgeOld`, bấm Run, cho phép. Chưa cho phép thì web app báo lỗi với mọi yêu cầu (cả lead báo giá): lead vẫn nằm trong MySQL, gửi lại sau; nên làm ngay sau khi gộp PR.
2. Lần chạy đó tự tạo thư mục "Applicants" trong My Drive (sheet có chữ "staging" trong tên thì "Applicants (staging)") và lưu id vào Script property `APPLICANTS_FOLDER_ID`. Mỗi vị trí có thư mục con, script tự tạo. Muốn dùng thư mục khác: đặt `APPLICANTS_FOLDER_ID` bằng tay (id là đoạn cuối địa chỉ, sau `/folders/`).
3. Chia sẻ thư mục cho người tuyển nếu không phải chủ tài khoản WingX.
4. Thử trên staging: gửi form ứng tuyển với PDF khoảng 1 MB. Sheet có dòng ở tab Applicants, CV nằm trong thư mục con của vị trí.

## Apps Script: dashboard duyệt báo giá (R5b, làm 1 lần cho mỗi môi trường)

Dashboard là project Apps Script thứ hai, chạy dưới tài khoản người mở. Chỉ email trong `SALES_EMAILS` vào được.

1. Bằng tài khoản Google của WingX: tạo project mới "wingx-dashboard-staging". Script properties:
   - `SALES_EMAILS`: email Google của sales, cách nhau bằng dấu phẩy.
   - `SHEET_ID`, `SANITY_URL`: như project nhận lead.
   - `SEND_URL`: `https://staging.wingx-logistics.vn/api/send-quote.php` (production: tên miền chính).
   - `SECRET`: Nhi dán, cùng giá trị `apps_script_secret` như project nhận lead.
2. GitHub → Environments → staging: secret `APPS_SCRIPT_DASHBOARD_ID` = Script ID. Chạy workflow apps-script.
3. Deploy → New deployment → Web app, Execute as "User accessing the web app", Who has access "Anyone with Google account". Cấp quyền khi được hỏi. Chép Deployment ID vào secret `APPS_SCRIPT_DASHBOARD_DEPLOYMENT_ID`.
4. Chia sẻ sheet Leads (quyền sửa) cho từng email trong `SALES_EMAILS`. Mỗi người mở link `/exec` lần đầu sẽ được hỏi cấp quyền.
   - Mở dashboard trong hồ sơ Chrome chỉ đăng nhập 1 tài khoản Google (hoặc cửa sổ ẩn danh). Chrome đăng nhập nhiều tài khoản Google thì Google báo "Không tìm thấy trang".
5. Mật khẩu SMTP: chạy workflow server-setup (thêm ô `smtp_pass` trống vào `wingx-config.php`), rồi Nhi mở file bằng cPanel File Manager, dán mật khẩu hộp thư info@ vào ô `smtp_pass`, lưu. Đổi mật khẩu info@ thì sửa lại ô này.
6. Staging: bấm gửi thì thư về info@ với tiêu đề "[STAGING]", không bao giờ tới khách. Thư không tới: chạy workflow mail-check và xem Track Delivery trong cPanel.
7. Thư báo lead mới: mỗi lead báo giá lưu xong thì info@ nhận thư "[New lead] <mã> · <công ty hoặc tên>" (staging có "[STAGING]" ở đầu), bấm Trả lời là trả lời thẳng cho khách. Thư dùng cùng ô `smtp_pass`. Muốn thư có nút "Mở dashboard duyệt báo giá": Nhi thêm dòng `    'dashboard_url' => 'LINK_EXEC_CỦA_DASHBOARD',` ngay trên dòng `];` cuối `wingx-config.php` của môi trường đó (link `/exec` ở bước 3; không phải bí mật nhưng vẫn chỉ để trong file cấu hình). Không có dòng này thì thư không có nút. Dòng "Estimate" trong thư chỉ có khi project Apps Script nhận lead đã chạy bản mới (workflow apps-script) và lead tính được giá theo bảng giá.
