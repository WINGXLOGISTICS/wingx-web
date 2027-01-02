# Changelog

Ghi các thay đổi người dùng hoặc team nội dung nhìn thấy. Định dạng theo [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

## v1.20.0 (02/01/2027)

- Dòng lớn đầu trang Kho bãi, Vận tải và 6 trang kho nói rõ dịch vụ và khu vực, tiếng Việt và tiếng Anh, ví dụ "Cho thuê kho An Sương, Quận 12 cũ". Trang chủ giữ khẩu hiệu, thêm một dòng về dịch vụ. Trang Long Đức thêm câu giải thích kho ngoại quan và CFS (SPEC R25).
- Studio, document Kho: hai ô mới "Dòng lớn đầu trang" và "Câu mở đầu dưới dòng lớn", để trống thì web dùng tên kho (SPEC R25).
- Sau mỗi lần đưa lên web thật, web tự gửi cho Bing địa chỉ các trang vừa đổi chữ hoặc link (IndexNow, SPEC R25).

## v1.19.0 (01/01/2027)

- Trang Liên hệ: nút "Mở Google Maps" và khung bản đồ mở đúng hồ sơ WingX trên Google. Địa chỉ văn phòng ở chân trang mọi trang bấm được, mở cùng hồ sơ đó (SPEC R24).
- Bài blog: link LinkedIn và Facebook cuối bài dùng cùng địa chỉ với chân trang, không còn link dạng số bắt khách đăng nhập LinkedIn (SPEC R24).

## v1.18.0 (25/12/2026)

- Sáu trang kho có phần giới thiệu riêng dưới ảnh, tiếng Việt và tiếng Anh: vị trí, đường xe đi, bên trong kho, hợp với hàng gì, nên xem kho nào khác, bài blog liên quan (SPEC R23).
- Trang kho có thêm thông số: chiều cao xếp hàng, tải trọng sàn, số cửa nhập hàng, kệ có sẵn, giờ nhận hàng. Số nào chưa xác nhận thì chưa hiện (SPEC R23).
- Mỗi trang kho có mô tả riêng trên Google (SPEC R23).
- Kho Sóng Thần 3 ghi đúng KCN Sóng Thần 3, Thủ Dầu Một; ghim trên bản đồ trang chủ dời theo. Bốn khoảng cách ở An Sương và Sóng Thần 3 sửa theo Google Maps (SPEC R23).

## v1.17.1 (24/12/2026)

- Form báo giá mở từ link có sẵn lựa chọn: khi mạng chậm, ô khách đã tự chọn không còn bị lựa chọn trong link ghi đè (SPEC R8 Đợt 2 mục 1).
- Form ứng tuyển: lớp chặn bot gửi trong 3 giây đầu nay có tác dụng (trước đây giờ mở trang bị xóa khi chọn CV). Nếu bị chặn nhầm, form nhắc "Bạn gửi hơi nhanh. Đợi vài giây rồi gửi lại nhé." (SPEC R15 mục 5).

## v1.17.0 (24/12/2026)

- Trang mới `/khong-dem/` cho người của WingX: bấm một nút để Umami không đếm lượt xem và lượt bấm từ trình duyệt đang dùng, bấm lần nữa để đếm lại. Trang không có trong menu, chân trang, sitemap và không cho Google index (SPEC R22).

## v1.16.0 (24/12/2026)

- Trang mới "Điều khoản sử dụng" (`/dieu-khoan-su-dung/`, `/en/terms/`), cuối trang có Thông tin công ty: tên, người đại diện, giấy đăng ký doanh nghiệp, trụ sở, văn phòng, giấy phép vận tải (SPEC R21).
- Trang mới "Phản ánh và khiếu nại" (`/khieu-nai/`, `/en/complaints/`): gửi ở đâu, cần gửi gì, các bước xử lý, thời hạn trả lời và giải quyết từng loại vấn đề (SPEC R21).
- Hai trang trên ghi ngày đăng 24/12/2026.
- Chân trang có 4 đường dẫn: Thông tin công ty, Điều khoản sử dụng, Phản ánh và khiếu nại, Chính sách bảo mật (SPEC R21).
- Trang Vận tải có mục "Giấy phép kinh doanh vận tải" ngay trên Hỏi đáp, bấm vào ảnh để xem lớn (SPEC R21).
- Chính sách bảo mật bản Việt ghi tên công ty bằng tiếng Việt. Các câu còn lại của trang nằm trong Sanity, sửa bằng `scripts/r21-privacy.mjs` lúc phát hành: nói rõ web dùng Umami, thời hạn trả lời yêu cầu về dữ liệu cá nhân, bỏ dòng nằm nhầm chỗ, nêu đủ ba form và việc form báo giá lưu trang đầu tiên, nguồn khách đến, địa chỉ trụ sở bản Anh viết không dấu (SPEC R21).

## v1.15.1 (23/12/2026)

- Sửa lỗi form ứng tuyển mất chữ khi mạng chậm: ứng viên điền trong lúc trang còn đang tải thì chữ, lựa chọn và file CV vẫn còn khi popup mở ra. Nếu đang gõ dở, popup mở ngay và con trỏ ở đúng ô đang gõ (SPEC R15 mục 4).

## v1.15.0 (23/12/2026)

- Tiêu đề và mô tả trên Google của trang Kho bãi, Vận tải, Trọn gói, 6 trang kho và trang báo giá bản Anh nêu rõ dịch vụ và địa danh, ví dụ "Dịch vụ cho thuê kho bãi TP.HCM, Đồng Nai", "Cho thuê kho Sóng Thần 1, Dĩ An, Bình Dương cũ". Tiêu đề lớn trên trang giữ nguyên. Câu dẫn trang Kho nói rõ WingX cho thuê kho tại TP.HCM và Đồng Nai (SPEC R20).
- Trang Kho bãi, Vận tải, Trọn gói có mục hỏi đáp (5 đến 6 câu, tiếng Việt và tiếng Anh). Giá từ, khoảng cách, tuyến lấy từ Sanity (SPEC R20).
- Thời gian thuê kho tối thiểu là 3 tháng ở mọi kho, thay cho "từ 1 tháng": Trang chủ, bảng gói, trang từng kho, hỏi đáp và mô tả trên Google (Nhi, 23/12/2026).
- Dữ liệu cho Google: thông tin công ty có điện thoại +84, thành phố, khu vực phục vụ, bản Việt dùng tên pháp nhân tiếng Việt; mỗi trang kho có dịch vụ cho thuê kho kèm khu vực và giá từ. Sitemap có ngày cập nhật cho trang kho, vị trí tuyển dụng, chính sách bảo mật (SPEC R20).
- Blog: tiêu đề bài dài thì bỏ đuôi "| WingX Logistics" để Google không cắt chữ; hai trang Blog và trang tuyển dụng hai ngôn ngữ có tiêu đề khác nhau; link tới bài khác của WingX mở cùng tab và đi thẳng, không qua chuyển hướng (SPEC R20).
- `/contact/` chuyển sang `/en/contact/` thay vì báo không tìm thấy. Trang một vị trí tuyển dụng có link tới các vị trí khác đang tuyển (SPEC R20).
- Trang Vận tải bản Anh: sửa chữ lỗi mã "North–South" ở câu đầu trang.
- Vá 10 cảnh báo bảo mật trong thư viện của công cụ dựng trang quản trị Sanity (#215).

## v1.14.6 (23/12/2026)

- Nút xem thêm ở trang blog chỉ còn chữ "Load more" (bản Việt: "Xem thêm"), không hiện số bài còn lại (Nhi, 23/12/2026).

## v1.14.5 (21/12/2026)

- Mỗi lead báo giá mới lưu xong, info@ nhận email "[New lead] <mã WX-…> · <công ty hoặc tên khách>" (staging có "[STAGING]" ở đầu): mã, dịch vụ, tóm tắt yêu cầu (kho, vận tải, hàng hóa, ghi chú), ước tính giá nếu tính được, và nút "Mở dashboard duyệt báo giá" khi đã cấu hình `dashboard_url`. Bấm Trả lời là trả lời thẳng cho khách. Email lỗi không làm lead lỗi: lead vẫn lưu, khách vẫn thấy "đã gửi" (Nhi giao 21/12/2026).
- Web tự dựng lại khi Publish mọi nội dung trong Sanity, không chỉ bài blog tiếng Anh: bài tiếng Việt, vị trí tuyển dụng, kho, bảng giá kho, dịch vụ vận tải, số liệu, chính sách bảo mật, Thông tin chung. Bản nháp không gọi dựng lại; Publish liền nhiều lần trong 1 phút chỉ dựng 1 lần; web thật đổi khoảng 3–4 phút sau lần Publish cuối. Cần Nhi sửa filter webhook trong Sanity (xem RUNBOOK, mục "Tự dựng lại khi Publish") (SPEC R19).

## v1.14.4 (21/12/2026)

- Form báo giá có ô kiểm tra Cloudflare Turnstile trên web thật (khóa site đặt trong GitHub 21/12/2026; máy chủ kiểm tra khi hosting có khóa bí mật).
- Sửa lỗi form báo giá: máy chủ thiếu nạp class `LeadSource` (từ R12), nên mọi yêu cầu báo giá hợp lệ đều báo "WingX chưa nhận được yêu cầu của bạn". Thêm test kiểm tra `api/bootstrap.php` nạp đủ mọi class trong `api/src` khi không có composer.

## v1.14.3 (21/12/2026)

- Nút "Nhắn Zalo" (nút liên hệ nổi, chân trang, trang Liên hệ) mở Zalo OA WingX Logistics đã xác thực (`zalo.me/2893928297919693138`) thay Zalo của số hotline. Nút Zalo hiện cả khi chưa có hotline. Nút chia sẻ bài blog lên Zalo giữ như cũ (Nhi, 21/12/2026).

## v1.14.2 (21/12/2026)

- Khối chọn dịch vụ vận tải trên điện thoại và máy tính bảng (tới 900 px), ở trang Vận tải và phần vận tải của trang Trọn gói: bấm dịch vụ nào thì chi tiết xổ xuống ngay dưới dòng đó, mỗi lúc một mục, mục đầu mở sẵn, bấm lại thì đóng; nhãn "Đang chạy" / "Sắp có" giữ trên từng dòng. Màn rộng giữ tab như cũ (R18 mục 27).
- Bỏ hiệu ứng vệt cam chạy ngang tiêu đề khối khi cuộn (Nhi, 20/12/2026); tiêu đề khối đứng yên ở mọi trang, cả bản Việt và bản Anh.
- Trang Vận tải, đầu trang: câu giới thiệu dài đổi thành câu ngắn, danh sách 4 dịch vụ (FCL – hàng nguyên container, LCL – hàng lẻ ghép container, FTL – thuê nguyên xe, LTL – hàng lẻ ghép xe) rồi câu mời báo giá; bản Anh tương tự. Nút giữ nguyên (R18 mục 26).
- Trang chủ, khối giá trị: tiêu đề mới "Đặt chữ tín lên hàng đầu." / "Trust comes first." (thay "Mỗi lời hứa đều có bằng chứng ở mặt sau." / "Every promise has proof on the back."). Vài câu tiếng Việt ở trang chủ và About viết lại cho tự nhiên hơn.
- Trang chủ, khối "WingX khác biệt thế nào" / "How WingX is different": thẻ "Công nghệ" ngắn lại, có danh sách OMS – quản lý đơn hàng, WMS – quản lý kho, TMS – quản lý vận tải (bản Anh: order, warehouse, transport management). 3 thẻ cân nhau.
- Điện thoại (đến 767 px): ẩn thẻ minh họa "một hóa đơn" ở trang chủ và hero trang Trọn gói, cả hai ngôn ngữ. Máy tính bảng và máy tính giữ nguyên.
- About: trên điện thoại, 4 thẻ giá trị và 4 bước xếp 1 cột, tiêu đề như "Accountable", "Transparent", "Partner warehouses" không còn tràn ra ngoài thẻ.
- Bỏ các câu còn sót từ trước R18: mô tả trang Kho không còn "diện tích trống cập nhật <ngày>"; "ảnh thật, diện tích trống thật" ở About và trang chủ bỏ phần diện tích trống; "được trả lời nhanh như nhau" / "the same reply time" đổi thành "được chăm sóc như nhau" / "the same care". Trang chủ (tên bài có CFS) và trang Trọn gói (tab LCL, LTL) viết đủ từ viết tắt ở lần đầu (rà sau phát hành R18).
- Địa chỉ `/en/...` không có nay hiện trang 404 tiếng Anh (trước hiện trang tiếng Việt), vẫn trả mã 404. Địa chỉ tiếng Anh cũ không có `/` cuối (`/warehouse`, `/about`...) chuyển thẳng tới `/en/warehouse/`, một lần thay vì hai (rà sau phát hành R18).
- Trang Kho: bộ lọc dịch vụ hiện ngay khi trang mở, không còn đẩy các thẻ kho xuống sau khi tải xong (giảm dịch chuyển bố cục). Trang Tra cứu: khi số vận đơn sai định dạng, ô nhập được đánh dấu lỗi và trình đọc màn hình đọc câu báo lỗi cùng gợi ý (rà sau phát hành R18).

## v1.14.1 (20/12/2026)

- Nút liên hệ nổi dùng icon chat (bóng thoại có 3 chấm) thay icon điện thoại.
- Chân trang bố cục 4 cột (mẫu 1, Nhi chọn 20/12/2026): logo và LinkedIn, Facebook; cột "Dịch vụ", "Công ty", "Liên hệ" (hotline, email, văn phòng, mã số thuế); hàng dưới có logo WingX Holdings, dòng thuộc Công ty Cổ phần Đầu tư WingX và "Chính sách bảo mật". Điện thoại: Dịch vụ và Công ty cạnh nhau, các phần khác trải hết chiều ngang; vùng bấm hotline và email không còn chồng nhau, logo WingX Holdings không bị bóp méo.
- Trang Kho và trang Trọn gói: 3 gói là "Chỉ thuê kho", "Chỉ vận tải", "Trọn gói" (bản Anh: Warehouse only, Transport only, All in one), giống 3 lựa chọn của form báo giá. Gói giữa trước là "Kho + vận tải", nay chỉ nói vận tải và mở form Vận tải.
- Trang từng kho, "Thông tin chính" bố cục mới (mẫu A, R18 mục 19): 4 ô có icon (Diện tích, Thuê tối thiểu, Loại hàng, Bốc xếp), dưới là thẻ "Dịch vụ tại kho" (dịch vụ dạng nhãn tròn, dòng viết đủ thuật ngữ ngay dưới, danh sách ✓ "An toàn và hệ thống") và thẻ khoảng cách có thanh ngang theo số km; điện thoại 2 cột ô, thẻ xếp dọc.

## v1.14.0 (20/12/2026)

- Nút liên hệ nổi trên điện thoại và máy tính bảng (tới 1080 px) gọn hơn, 48 × 48 px, sát góc hơn; chân trang chừa chỗ ở cuối để link không bị che. Khi cuộn mà nút đè lên bảng, ô form, nút chọn, nút gửi hay nút chính thì nút mờ đi, cuộn qua thì hiện lại; menu của nút đang mở hoặc nút đang có focus thì không ẩn (R18 m).
- Tra cứu: ô số vận đơn nhận chữ, số và dấu gạch ngang, 6–20 ký tự; sai định dạng thì báo ngay dưới ô.
- Nội dung mới, cả hai ngôn ngữ (R18 e): hero trang chủ "Omni-channel Delivery – Tailored for you, run on one platform" / "Giao hàng đa kênh – Thiết kế riêng cho bạn, quản lý trên một nền tảng"; khối "Why one partner" viết lại quanh "All services – One invoice" / "Mọi dịch vụ – Một hóa đơn"; "move" đổi thành "deliver" (bước 3 "We store and deliver" / "Chúng tôi lưu kho và giao hàng"); trang Trọn gói có hero mới và khối thủ tục hải quan, kéo container từ cảng về kho (gói "Trọn gói" ở trang Kho cũng có thêm); About nói về đối tác chiến lược, bỏ "We do not own warehouses", khối cam kết "We commit to what we do best" / "Chúng tôi cam kết những gì chúng tôi làm tốt nhất"; trang Tra cứu đổi sang tra theo số vận đơn, có nhãn "Coming soon" / "Sắp ra mắt", cách kiểm tra mã giữ nguyên và không gửi mã đi đâu; bỏ các câu "chưa làm được" kiểu tiêu cực.
- Link trong bài blog viết theo địa chỉ cũ (`/blog/...`, `/quote/`, `/vi/...`) được sửa khi hiện trang: bài tiếng Anh dẫn tới bản Anh dưới `/en/`, bài tiếng Việt dẫn tới bản Việt ở gốc (R18 l).
- Trang Kho (R18 h1): bộ lọc theo dịch vụ thay khối "Bạn cần lưu hàng gì?" (chọn nhiều: DC, Retail FFM, eCom FFM, Hóa chất nguy hiểm (DG), Ngoại quan hoặc CFS, Thương mại điện tử xuyên biên giới), lọc ngay trên trang, địa chỉ ghi `?dv=dc,ecom-ffm` để chia sẻ, có câu báo khi không kho nào phù hợp và nút "Xóa bộ lọc"; tắt JavaScript thì hiện đủ các kho. "Bonded or cross-border" đổi thành "Bonded or CFS" / "Ngoại quan hoặc CFS". Thẻ kho chỉ hiện nhãn dịch vụ, bấm chỗ nào trên thẻ cũng vào trang kho. Trang từng kho: diện tích ghi "Linh hoạt theo nhu cầu" thay số diện tích trống, danh sách dịch vụ mới, "Thời gian thuê tối thiểu" (kho có ô này), khoảng cách đường bộ tới cảng Cát Lái, sân bay Tân Sơn Nhất, sân bay Long Thành, cụm cảng Cái Mép – Thị Vải kèm ngày đo. Tên kho hiện "Kho + địa danh" / "<Place> Warehouse" ở trang Kho, tiêu đề, breadcrumb, "Các kho khác", ô chọn kho trong form báo giá và dữ liệu có cấu trúc. Kho chưa có ô mới vẫn hiện như cũ.
- Form báo giá trọn gói (trang báo giá và popup): thêm ô "Cần làm thủ tục hải quan" và "Cần kéo container từ cảng về kho"; tick kéo container thì chọn được cảng (Cát Lái, Cái Mép – Thị Vải, Hiệp Phước, Khác), không bắt buộc. Máy chủ lưu các ô này (cột mới trong MySQL), sheet Leads, dashboard và email báo giá đều ghi "Cần thêm". Lead cũ không đổi (R18 mục 9b).
- Trang chủ, bản đồ mạng lưới kho (R18 h2): ghim kho Bình Chánh dời về KCN Lê Minh Xuân 3, ghim Sóng Thần 3 dời về KCN VSIP 2 (Tân Uyên); tuyến từ cảng Cát Lái vẽ lại theo ghim mới. Chạm vào ghim thì dưới bản đồ hiện khoảng cách đường bộ ước tính từ kho tới cảng Cát Lái, sân bay Tân Sơn Nhất, sân bay Long Thành và cụm cảng Cái Mép – Thị Vải ("khoảng 35 km"), kèm ngày đo lấy từ Sanity, dùng chung cách hiện với trang từng kho. Kho chưa có ngày đo thì không hiện khối này.
- Tiếng Việt là ngôn ngữ mặc định (R18 c): bản Việt chuyển từ `/vi/...` lên gốc (`/kho-bai/`, `/bao-gia/`...), bản Anh chuyển xuống `/en/` (`/en/warehouse/`...). Địa chỉ cũ chuyển 301 sang địa chỉ mới, giữ tham số; riêng trang chủ `/` và blog `/blog/...` nay là bản Việt. `/warehouse/dangerous-goods/` chuyển thẳng về `binh-chanh`. hreflang `x-default`, sitemap, trang 404 theo địa chỉ mới. Nút đổi ngôn ngữ dùng cờ Việt Nam và Vương quốc Anh thay chữ EN | VI; trên điện thoại và mọi khổ có nút ba gạch, nút đổi ngôn ngữ nằm ngay cạnh nút ba gạch (cờ và mã của ngôn ngữ sẽ chuyển sang), không còn trong menu. CI kiểm mọi link nội bộ sau build.
- Studio, Kho: thêm ô không bắt buộc "Dịch vụ" (eCom FFM, Retail FFM, DC, Ngoại quan/CFS, Hóa chất nguy hiểm (DG), Thương mại điện tử xuyên biên giới, Dock bốc xếp), "Diện tích (chữ)", "Thời gian thuê tối thiểu", "Khoảng cách tới cảng, sân bay" (4 điểm, kèm nguồn và ngày đo). Thông tin chung: thêm "Tên pháp nhân (tiếng Việt)". Web chưa hiện các ô này; web v1.13.1 bỏ qua nên không ảnh hưởng. Script `scripts/r18-warehouses.mjs` điền ô mới cho 6 kho, gồm khoảng cách tới 4 điểm theo bảng Nhi duyệt 20/12/2026 (bước A) và đổi tên, khu vực, slug `binh-chanh` (bước B, sau phát hành), mặc định chạy thử. Bảng thuật ngữ thêm DC, FFM, DG, OMS, WMS, TMS (R18 b).
- Logo WingX Logistics to hơn: đầu trang và chân trang cao 40 px (điện thoại 34 px, trước là 30 px); đầu trang không cao thêm (R18 mục 1).
- Chân trang gọn hơn (ở 1440 px còn khoảng một nửa chiều cao cũ): một hàng logo, link và LinkedIn, Facebook; một cụm chữ nhỏ gồm văn phòng, mã số thuế, hotline, email; dòng "WingX Logistics là thương hiệu thuộc Công ty Cổ phần Đầu tư WingX" / "WingX Logistics is part of WingX Investment Joint Stock Company" kèm logo WingX Holdings. Bỏ số giấy phép vận tải và trụ sở chính khỏi chân trang (ô trong Sanity giữ nguyên, trang Privacy vẫn hiện) (R18 mục 5).
- Nút liên hệ nổi ở góc dưới bên phải mọi trang: bấm thì xổ Zalo, Email, LinkedIn, Facebook; Esc, bấm ra ngoài hoặc Tab ra ngoài thì đóng. Ẩn khi popup đang mở hoặc khi đè lên nút gửi form. Sự kiện Umami `contact_click` đổi khóa `type` thành `channel` và thêm `place` (float, footer) (R18 mục 4).
- Trang Tuyển dụng: thẻ vị trí có hiệu ứng như thẻ bài blog: rê chuột hoặc focus bằng bàn phím thì thẻ nổi lên, icon phóng nhẹ, tên vị trí chuyển màu CTA; bật giảm chuyển động thì chỉ đổi màu (R18 mục 24).
- Máy chủ form liên hệ `api/contact.php` (R18 j1): kiểm tra Cloudflare Turnstile, ô bắt buộc, giới hạn số lần gửi, bẫy honeypot; lưu bảng MySQL mới `contact_messages` (migration `005_contact_messages.sql`, xóa sau 12 tháng cùng cron dọn dữ liệu), gửi email về info@wingx-logistics.vn (bấm Trả lời là trả lời thẳng cho khách: Reply-To là email khách) và email trả lời khách "WingX sẽ liên hệ lại sớm nhất có thể" theo ngôn ngữ trang. Luật kiểm tra và 4 chủ đề nằm chung một file cho web và PHP (`packages/contact`). Trang Liên hệ ở PR sau (R18 j2).
- Máy chủ form báo giá (`api/lead.php`) kiểm tra mã Cloudflare Turnstile khi hosting có khóa bí mật: thiếu hoặc sai mã thì từ chối (400, lỗi `captcha`); Cloudflare không trả lời được thì vẫn nhận lead và ghi log. Chưa có khóa thì bỏ qua như cũ; giữ bẫy honeypot và thời gian điền tối thiểu. RUNBOOK có các bước Nhi tạo widget và dán khóa (R18 f1).
- Form báo giá có ô kiểm tra Cloudflare Turnstile (chế độ Managed, thường không cần bấm), hiện khi khách đã chọn dịch vụ; script Cloudflare chỉ tải lúc đó. Máy chủ từ chối thì form báo lỗi kèm email info@wingx-logistics.vn và lấy mã mới. Chưa có khóa site thì form chạy như cũ (R18 f2).
- Khối "What do you need?" / "Bạn cần dịch vụ nào?" (trang báo giá và popup): mỗi thẻ là danh sách ngắn. Chỉ thuê kho: thuê theo m², theo pallet. Chỉ vận tải: FCL, LCL, FTL, LTL, mỗi dịch vụ một dòng. Trọn gói: kho + vận tải, thủ tục hải quan, kéo container từ cảng về kho, một hợp đồng một hóa đơn. 3 thẻ cao bằng nhau (R18 mục 9a).
- Nút báo giá mở popup ngay trên trang đang xem, chỉ có form đúng ngữ cảnh: trang từng kho mở form Kho chọn sẵn kho đang xem; trang Vận tải mở form Vận tải (nút trong từng tab chọn sẵn dịch vụ của tab); gói ở trang Kho và Trọn gói mở form của gói; Home, About, Blog và đầu trang mở bước chọn dịch vụ. Popup đóng bằng Esc, nút Close / Đóng hoặc bấm ra ngoài, trả focus về nút đã bấm, khóa cuộn trang, điện thoại chiếm toàn màn hình; gửi xong hiện lời cảm ơn trong popup. Tắt JavaScript thì nút vẫn mở trang báo giá như cũ (R18 g2).
- Trang báo giá: chọn dịch vụ xong (hoặc vào bằng link có `?service=`) thì ẩn khối 3 lựa chọn, chỉ còn form của dịch vụ đó và dòng "Service: … Change service" / "Dịch vụ: … Đổi dịch vụ" (R18 g2).
- Sửa: gửi form báo giá lần hai sau khi báo lỗi không còn mất thời điểm mở form và nguồn khách (UTM, trang vào đầu tiên).
- Sửa gói "Warehouse + transport" / "Kho + vận tải" ở trang Kho và trang Trọn gói: nút của gói này mở form Kho + vận tải (phần kho và phần vận tải, không có thông quan) thay vì form All in one. Dịch vụ mới `warehouse-transport` dùng chung cho web, PHP và Apps Script; sheet Leads, dashboard và email báo giá ghi "Kho + vận tải" / "Warehouse + transport", còn All in one ghi "Trọn gói" / "All in one" (R18 g1).
- Bỏ khung ước tính giá ở trang chủ, trang từng kho và thẻ "Ước tính giá" ở trang Tra cứu; bỏ mọi câu hứa giá tức thì ("See warehouse prices instantly", "Xem ngay giá thuê kho", "Price shown instantly"...) ở cả hai ngôn ngữ, mô tả trang và dữ liệu có cấu trúc. Trang từng kho: khung bên ảnh chỉ còn nút báo giá. Sự kiện Umami `estimate_used` bỏ. `packages/pricing` và bảng giá trong Sanity giữ nguyên cho báo giá qua email (R18 d, mục 7).
- Trang chủ: khối "How WingX is different" / "WingX khác biệt thế nào" thay chỗ khung ước tính giá, 3 ý Công nghệ (OMS, WMS, TMS tự phát triển), Giải pháp trọn gói, Kết nối; icon trong bộ icon thương hiệu. (R18 d, mục 15).
- Trang Liên hệ mới `/lien-he/` (bản Anh `/en/contact/`), theo mẫu A Nhi chọn (R18 j2): bên trái là email, Hotline · Zalo (một số, nút "Gọi hotline" và "Nhắn Zalo"), văn phòng, LinkedIn, Facebook, rồi bản đồ; bên phải là form "Cần hỗ trợ?" (họ tên, công ty, email, số điện thoại, chủ đề, nội dung) có Cloudflare Turnstile. Khung Google Maps chỉ tải khi khách bấm "Mở Google Maps". Gửi xong hiện "WingX sẽ liên hệ lại sớm nhất có thể"; tắt JavaScript thì chuyển sang trang đã gửi hoặc trang lỗi như form báo giá. "Liên hệ" / "Contact" có trong menu chính, menu mobile và chân trang; trang có trong sitemap và hreflang.
- Đầu trang: nút ba gạch dùng đến 1080 px (trước là 900 px), cả hai ngôn ngữ. Từ 901 đến 1050 px, menu chữ bị xuống 2 dòng (bản Việt rõ nhất, bản Anh ở 901 đến 960 px). Từ 901 đến 1080 px, menu mở ra gọn ở bên phải, rộng 320 px. Máy tính từ 1081 px và điện thoại giữ nguyên.

## v1.13.1 (20/12/2026)

- Bảng thuật ngữ viết tắt (bản Việt, `post:check`): thêm B2B, CRM, KPI, SEO; test thuật ngữ kiểm cả chữ trang Tuyển dụng và Blog tiếng Việt (R14 i).
- Đầu trang trên điện thoại (đến 900 px): chữ "Menu" thành nút ba gạch 44 px (mở thì thành dấu ✕), bỏ nút "Get a quote" khỏi đầu trang; nút báo giá chuyển vào cuối menu, rộng hết khung, màu CTA. Máy tính giữ nguyên.
- Hình trong bài blog (biểu đồ, infographic) nét hơn: hình PNG giữ định dạng PNG thay vì để CDN đổi sang WebP/AVIF chất lượng 75 làm mờ chữ. Hình JPG (ảnh chụp), ảnh kho và ảnh bìa giữ như cũ.
- Trang chủ, khối "Latest insights" / "Bài viết mới": dải thẻ cuộn ngang 8 bài mới nhất của đúng ngôn ngữ (desktop thấy 4 thẻ, tablet 2, điện thoại 1 thẻ và lộ mép thẻ sau). Có chuột: 2 nút mũi tên trước/sau cuộn mỗi lần một thẻ, mờ ở đầu/cuối, dùng được bằng bàn phím; điện thoại vuốt ngang. Nút "All posts" / "Xem tất cả bài" lên góc trên bên phải, ngang tiêu đề. Dải thẻ dùng chung component với dải ảnh "Walk through every warehouse" ở trang kho; nút mũi tên ở trang kho khi mờ giờ vẫn giữ focus bàn phím (Nhi duyệt 20/12/2026).
- `post:check` / `post:publish`: `post.vi.md` có thể ghi ảnh bìa riêng (`coverImage.file`, `coverImage.credit`) để bài tiếng Việt có ảnh bìa và ảnh chia sẻ chữ tiếng Việt; không ghi thì dùng ảnh bản Anh như trước (R14 h).
- Bản Việt: tên kho và khu vực ngắn có bản tiếng Việt (Sóng Thần 3, Dĩ An; Kho hàng nguy hiểm), cả ở ô chọn kho của ước tính giá và form báo giá, tiêu đề trang kho, bản đồ, email báo giá tiếng Việt. Studio: "Tên kho" và "Khu vực ngắn" thành ô hai ngôn ngữ (R14 g).
- Bản Việt: chữ trên bản đồ trang chủ (quận, cảng Cát Lái, vùng) và nhãn "Loại hàng" trong form báo giá bằng tiếng Việt (R14 g).
- Bài blog tiếng Việt: chú thích ghi "Hình n." và "Nguồn:", không còn "Figure 2. Hình 2." (cả ảnh và khối số liệu) (R14 g).
- Trang bài blog: khung chia sẻ đầu bài và cuối bài có câu mời "Share this article" / "Chia sẻ bài viết này" và icon Facebook, LinkedIn, Zalo, sao chép link thay cho 4 nút chữ. Bấm icon mở popup xem trước: ảnh chia sẻ (og:image) của bài, tiêu đề, mô tả, link bài và nút sao chép link, rồi mới tới nút "Share on <kênh>" / "Chia sẻ lên <kênh>". Đóng popup bằng Esc hoặc nút Close / Đóng. Vẫn không tải script của Facebook, LinkedIn, Zalo; sự kiện `blog_share` giữ nguyên (Nhi duyệt 20/12/2026).
- Trang tiếng Việt không tự khai thẻ chia sẻ (404, đã gửi báo giá, lỗi báo giá) có mô tả và og:locale tiếng Việt thay cho bản tiếng Anh. Mọi loại trang đã kiểm có đủ og:image, og:title, og:description, twitter:card.
- Trang chủ, khối "What you can hold us to" / "Những điều WingX cam kết": bỏ dòng gợi ý "Click a card to see the proof" (trên điện thoại là "Tap a card…") dưới 4 thẻ ở cả hai ngôn ngữ. Thẻ vẫn lật khi bấm hoặc rê chuột (Nhi duyệt 20/12/2026).
- Trang Careers dùng chung cho hai ngôn ngữ, có sẵn chữ tiếng Việt (chưa mở trang /vi/tuyen-dung/); form ứng tuyển gửi kèm ngôn ngữ.
- Trang Tuyển dụng tiếng Việt: /vi/tuyen-dung/, trang từng vị trí, trang đã gửi và lỗi; menu, chân trang, nút EN | VI, sitemap và hreflang trỏ đúng bản tiếng Việt.
- Trang Careers: khối mới "Why WingX" sau Open roles với 5 điểm mạnh và 4 quyền lợi (hybrid, 12 ngày phép, bảo hiểm, phụ cấp xăng xe); khung đầu trang chỉ còn thông tin văn phòng và giờ làm.
- Ứng viên nộp hồ sơ ở trang tiếng Việt nhận email xác nhận tiếng Việt (tên vị trí, địa chỉ tiếng Việt) và quay về trang đã gửi/lỗi tiếng Việt khi tắt JavaScript; email báo người tuyển ghi "Language: Vietnamese".

## v1.13.0 (20/12/2026)

- Sửa: web thật dựng lại được sau khi dữ liệu vị trí tuyển dụng trong Sanity đổi sang dạng hai ngôn ngữ (v1.12.0 lỗi "a.replace is not a function" ở /careers/<slug>/ từ 20/12/2026 13:39).
- Trang bài blog hiện khối biểu đồ thanh (một cột, nhóm, chồng, khoảng) và thẻ có ảnh chụp. Biểu đồ là bảng số HTML, thanh vẽ bằng CSS theo số, không phải ảnh (SPEC R17 b2).
- Trang bài blog hiện khối số liệu dạng chữ: thẻ số liệu, checklist, mốc thời gian, bảng. Số và chữ là chữ HTML thật (Google và công cụ AI đọc được), đánh số chung với hình ("Figure n."), có dòng Source. Bảng rộng cuộn ngang trong khung riêng trên điện thoại (SPEC R17 b1).
- Studio: thân bài có thêm 6 loại khối số liệu dạng chữ (Thẻ số liệu, Checklist, Mốc thời gian, Biểu đồ thanh, Thẻ có ảnh chụp, Bảng) để sửa bài sau khi đăng, cùng luật kiểm tra với `post:check` (SPEC R17 a3).
- `post:check` và `post:publish` nhận thêm khối `::: bars` (biểu đồ thanh: single, grouped, stacked, range) và `::: card` (thẻ có ảnh chụp). Số trên thanh phải là số, range thì số nhỏ không lớn hơn số lớn, ảnh của card phải có trong thư mục bài (SPEC R17 a2).
- `post:check` và `post:publish` nhận 4 khối số liệu dạng chữ trong post.md: `::: stats`, `::: checklist`, `::: timeline`, `::: table`. Có kiểm tra ô bắt buộc, số mục, số phần mỗi dòng, thuật ngữ bản Việt, và bản Việt phải có cùng các khối như bản Anh. Trang bài chưa hiện các khối này (SPEC R17 a1).
- Studio: vị trí tuyển dụng có ô tiếng Anh và tiếng Việt cạnh nhau (tên, mô tả, việc, yêu cầu, quyền lợi), chuẩn bị cho trang /vi/tuyen-dung/.

## v1.12.0 (20/12/2026)

- Kiểu hover của link: thẻ bấm được (thẻ bài blog, bài nổi bật, Latest insights, bài liên quan, thẻ kho) không còn gạch chân, tiêu đề đổi sang màu CTA và ảnh phóng nhẹ (không phóng khi khách bật giảm chuyển động). Link trong bài và ở chân trang có gạch chân mảnh màu cam nhạt, hover thì đậm lên. Không thêm mũi tên.
- Trang bài blog: link "Previous post" / "Next post" theo ngày đăng (có rel prev, next); dòng "Updated <ngày>" khi có ngày cập nhật; khung loạt bài "Part 1 of 2 · <tên loạt>" khi loạt có từ 2 bài; thanh tiến độ đọc màu cam dưới đầu trang (theo thân bài tới hết Nguồn); khung "Follow WingX Logistics" ở cột phải (SPEC R16 d).
- Trang bài blog có nút chia sẻ chữ ở đầu bài và cuối bài (sau Nguồn): Facebook, LinkedIn (link có UTM blog-share), Zalo (bảng chia sẻ của máy, hoặc sao chép link khi máy không có), Copy link. Không tải script của Facebook, LinkedIn, Zalo. Sự kiện mới `blog_share` (SPEC R16 d).
- Trang /blog/, trang chủ đề và bản /vi/: hiện 5 bài, nút "Load more posts (n left)" hiện thêm 5 bài mỗi lần; tìm kiếm trong mọi bài. Nút Newest | Most read xếp theo lượt xem 90 ngày khi đủ dữ liệu, mặc định Newest. Trên điện thoại có hàng nút chủ đề dưới ô tìm kiếm. Cột phải có khung "Follow WingX Logistics" với link LinkedIn, Facebook. Tắt JavaScript vẫn thấy đủ bài (SPEC R16 c).
- Sửa: nút EN | VI, hreflang và sitemap không còn trỏ sang trang chủ đề chưa có bài ở ngôn ngữ kia (lỗi từ R14 e, phát hiện khi làm SPEC R16 c).
- Blog có 3 chủ đề mới: E-commerce (Thương mại điện tử), Customs and regulations (Hải quan và quy định), Warehousing (Kho bãi). Cột Topics xếp lại theo thứ tự đã chốt; chủ đề chưa có bài vẫn ẩn (SPEC R16 a).
- Bài blog có thêm 3 ô không bắt buộc trong Studio và post.md: ngày cập nhật (`updatedAt`, riêng từng bản ngôn ngữ), loạt bài (`series`) và phần thứ (`seriesPart`). post:check và Studio kiểm tra cùng luật. Google thấy ngày cập nhật qua `dateModified` và `lastmod` trong sitemap; thứ tự bài vẫn theo ngày đăng. Giao diện ngày cập nhật và khung loạt bài ở PR sau (SPEC R16 a).
- Email báo giá gửi khách theo ngôn ngữ của trang khách đã gửi form: gửi từ trang tiếng Việt thì nhận email tiếng Việt (số dạng 1.000, ngày dạng 05/01/2027, viết tắt chuyên ngành viết đủ lần đầu). Email cho team giữ như cũ. Đẩy Apps Script khi phát hành (SPEC R14 f).
- Blog tiếng Việt: /vi/blog/, /vi/blog/chu-de/<chủ đề>/ và từng bài, chỉ hiện bài tiếng Việt. Bài có bản dịch thì nút EN | VI dẫn thẳng sang bài kia, có hreflang hai chiều và cả hai bản trong sitemap (SPEC R14 e).
- post:check: bài tiếng Việt viết tắt chuyên ngành lần đầu mà chưa viết đủ như bảng thuật ngữ thì báo lỗi (SPEC R14 e).
- Trang chủ có khối "Latest insights": 4 bài blog mới nhất, ảnh bìa ở trên, chủ đề và ngày đăng ở dưới, link "All posts" tới /blog/. /vi/ hiện khối khi đã có bài tiếng Việt (SPEC R16 e).
- Lúc build, web đọc lượt xem từng bài blog trong 90 ngày từ Umami (khóa API là GitHub secret, chỉ dùng lúc build) để chuẩn bị nút "Đọc nhiều". Chưa đổi giao diện (SPEC R16 b).
- Studio: ô chữ của kho, dịch vụ vận tải, số liệu, địa chỉ công ty và Privacy có bản tiếng Anh và tiếng Việt cạnh nhau; thiếu bản tiếng Việt thì cảnh báo. Web tiếng Việt đọc bản tiếng Việt, thiếu thì dùng tạm bản tiếng Anh và ghi vào log dựng web. Trang /vi/chinh-sach-bao-mat/ (SPEC R14 d).
- Script `scripts/i18n-migrate.mjs` chuyển dữ liệu Sanity sang ô hai ngôn ngữ, kèm bản dịch tiếng Việt; chạy lúc phát hành theo RUNBOOK (SPEC R14 d).
- Web có bản tiếng Việt dưới /vi/: trang chủ, kho bãi, từng kho, vận tải, trọn gói, giới thiệu, tra cứu, báo giá (và trang đã gửi, trang lỗi), 404. Địa chỉ tiếng Anh không đổi. Nút EN | VI ở đầu trang dẫn sang đúng trang tương ứng; hreflang hai chiều, sitemap có cả hai bản (SPEC R14 a, b, c).
- Form báo giá tiếng Việt: nhãn và lựa chọn tiếng Việt, lead ghi ngôn ngữ của trang; sheet Leads có cột "Ngôn ngữ" (đẩy Apps Script khi phát hành) (SPEC R14 c).
- Trang tuyển dụng /careers/ (phương án B) và trang từng vị trí /careers/<slug>/: thẻ vị trí, thẻ thông tin dính khi cuộn, dải 5 bước, JobPosting cho Google. "Careers" có ở menu chính (trước nút báo giá) và chân trang; trang About có dòng "We are hiring" khi có vị trí mở; vị trí Open có trong sitemap. Form ứng tuyển ở PR sau, tạm thời mời gửi CV qua email (SPEC R15 mục 3, 4, 8).
- Studio có loại "Vị trí tuyển dụng" (Job opening): tên, hình thức, kinh nghiệm, lương, giờ làm, mô tả, các danh sách việc và yêu cầu, ngày đăng, trạng thái Open hoặc Closed. Chưa có trang trên web (SPEC R15 mục 2).
- Luật kiểm tra form ứng tuyển (R15 b1): tên, điện thoại, email, CV là PDF thật tới 5 MB, link, lý do tối đa 500 ký tự, nguồn, đồng ý lưu 12 tháng. Web và PHP dùng chung một file luật và một bộ ca kiểm thử. Form chưa hiện trên web.
- /api/apply.php nhận hồ sơ ứng tuyển (R15 b2): kiểm tra lại ở máy chủ, chống spam như form báo giá, cấp mã UV-<yymm>-<số>, lưu bảng `applications` và CV ngoài public_html. Chỉ nhận cho vị trí đang mở (api/jobs.json sinh lúc build). Form trên web làm ở PR sau.
- Form ứng tuyển cuối trang từng vị trí (R15 b3): họ tên, điện thoại, email, CV PDF tới 5 MB, link, lý do, nguồn, đồng ý lưu 12 tháng. Kiểm tra ngay ở trình duyệt (đọc phần đầu file, không tin đuôi). Gửi xong hiện mã hồ sơ và nhắc xem spam; lỗi thì mời thử lại hoặc gửi CV qua info@. Có trang /careers/sent/ và /careers/error/ cho trình duyệt tắt JavaScript.
- Apps Script nhận hồ sơ ứng tuyển (R15 c1): ghi 1 dòng vào tab "Applicants" và cất CV vào thư mục Drive của vị trí, trả link CV và link sheet. Cần Nhi đặt `APPLICANTS_FOLDER_ID` và cho phép quyền Drive (RUNBOOK).
- Sau khi nhận hồ sơ (R15 c2): PHP chuyển hồ sơ và CV sang Apps Script, gửi email xác nhận tiếng Anh cho ứng viên (mã hồ sơ, các bước tiếp theo) và email "[New applicant] <vị trí> · <tên>" tới info@ có nút mở CV trên Drive và mở sheet; CV không đính kèm. Staging: cả hai email về info@ với tiêu đề [STAGING].
- Hồ sơ ứng tuyển tự xóa sau 12 tháng từ ngày nộp (R15 d): bảng `applications` và file CV trên hosting (cron hằng ngày), tab Applicants và CV trong Drive (trigger hằng tuần).
- Trang Senior Marketing Executive: câu dưới tên vị trí bỏ "Your title depends on your experience." (Nhi, 20/12/2026); dòng phụ "Title depends on experience" giữ nguyên. Đã sửa trong Sanity.
- Thư mục CV ứng viên tự tạo khi deploy (`cv/` cạnh `wingx-config.php`, quyền 700); không cần thêm `cv_dir` vào file cấu hình.
- Apps Script tự tạo thư mục Drive "Applicants" và tự lưu `APPLICANTS_FOLDER_ID` ở lần chạy đầu; không cần tạo thư mục và nhập id bằng tay.
- Trang vị trí tuyển dụng: form ứng tuyển mở trong popup khi bấm Apply (không có JavaScript thì vẫn nằm cuối trang). Menu chính: Careers đứng trước About us (Nhi đổi 20/12/2026).
- Trang vị trí tuyển dụng: thẻ thông tin có dòng "Work mode" (ô mới "Hình thức làm việc" trong Studio), hiện "Hybrid, 2 days a week from home".
- Trang Careers: dải 5 bước tuyển dụng đổi sang nền sáng, không còn dính vào chân trang tối.
- Trang Careers: khung "Working at WingX" thêm 5 điểm nổi bật và dòng Work mode (hybrid, giờ linh hoạt); các bước tuyển dụng đổi thành Phone screen rồi Interview (online hoặc tại văn phòng tùy vị trí), email xác nhận nói cùng các bước; thẻ vị trí dùng chung icon cặp.

## v1.11.0 (19/12/2026)

- /warehouse/: câu đầu trang không còn ghi ngày kiểm tra trong ngoặc (Nhi, 19/12/2026).
- Tiêu đề chia dòng đều, đoạn văn không để một chữ lẻ ở dòng cuối (Nhi, 19/12/2026).
- Câu đầu trang có số ở trang kho và /warehouse/ (diện tích trống, ngày kiểm tra, giá từ, khu vực, khoảng cách); mô tả trang có số; mô tả mới cho About, Transport, All in one; ô "Khoảng cách" cho kho trong Studio (SPEC R13).
- Dữ liệu có cấu trúc: BreadcrumbList trên mọi trang trừ trang chủ, Service cho Warehouse, Transport, All in one (kho có giá từ), trang chủ khai báo LocalBusiness (SPEC R13).

## v1.10.0 (19/12/2026)

- Web thật đếm lượt xem và 6 sự kiện bằng Umami Cloud (không cookie, không lưu IP, không gửi dữ liệu khách nhập). Bản nháp Privacy nêu Umami (SPEC R12 Đợt 2).

## v1.9.0 (19/12/2026)

- Form báo giá gửi kèm nguồn của khách: UTM, trang vào đầu tiên, tên miền dẫn tới. Lưu trong tab, không cookie; máy chủ lọc giá trị lạ (SPEC R12 Đợt 1).
- Sheet Leads có thêm cột "Nguồn (UTM)", "Trang vào đầu tiên", "Đến từ" và "Kết quả" (danh sách chọn); dashboard có mục "Nguồn lead" đếm lead theo nguồn và kết quả. RUNBOOK có bảng UTM mẫu (SPEC R12 Đợt 1).

## v1.8.1 (19/12/2026)

- Blog: ô bài nổi bật hiện nguyên ảnh bìa (1200×630). Ảnh nhỏ ở danh sách và Related posts không còn bị cắt hai lần, logo và dòng nguồn trên ảnh bìa không mất.

## v1.8.0 (19/12/2026)

- Trang chủ và trang bài khai báo WingX là ai cho Google và công cụ AI: tên pháp nhân, mã số thuế, địa chỉ, LinkedIn, Facebook (SPEC R11). Studio có thêm ô "Google Business Profile link" trong Thông tin chung.

## v1.7.0 (19/12/2026)

- Form báo giá có ô không bắt buộc "How did you find WingX?". Giá trị hiện trong sheet Leads (cột "Biết WingX qua") và dashboard. Bản nháp Privacy ghi thêm ô này.

## v1.6.0 (18/12/2026)

- Menu chính và chân trang có "Blog" (sau Tracking) khi đã có bài tiếng Anh. Sitemap có /blog/, trang chủ đề và mọi bài. Trang bài có schema Article.
- Trang bài /blog/[slug]/ (mẫu T2-v6): mục lục tự động từ các tiêu đề H2, hình có số thứ tự và nguồn, trích dẫn, khung ghi chú, mục Nguồn, khung báo giá, 3 bài cùng chủ đề. Ảnh chia sẻ là ảnh bìa.
- Blog: cột phải có mục "Recommended", lấy theo bài mới nhất.
- Trang /blog/ và trang chủ đề /blog/topic/[slug]/ (mẫu B2): bài mới nhất làm thẻ lớn, ô tìm kiếm lọc ngay trên trang, cột phải có chủ đề và khung báo giá. Chưa có bài tiếng Anh thì chưa có trang.
- Studio: loại nội dung "Bài viết" cho blog, thiếu ô bắt buộc thì không Publish được.
- Web tự dựng lại khi Publish bài blog tiếng Anh trong Sanity (cần cài webhook, xem RUNBOOK), và mỗi ngày 6:00.
- Trang Privacy policy (/privacy/), nội dung trong Sanity. Web thật chỉ hiện khi đã duyệt (chưa duyệt, nên chưa hiện); staging hiện bản nháp. Link ở chân trang và dưới ô đồng ý của form báo giá.

## v1.5.0 (18/12/2026)

- Trang chi tiết kho tải ảnh đầu trang nhẹ hơn trên điện thoại (bản 640px), mở kết nối sớm tới CDN ảnh.
- Trang Transport: thẻ tóm tắt FCL, LCL, FTL, LTL ở đầu trang, câu mô tả lấy từ Sanity.
- Trang About: khối cuối đổi tiêu đề thành "Talk to us directly." cho tới khi có người thật.
- Thẻ giá trị: dòng gợi ý "Tap/Click a card to see the proof"; trên điện thoại xếp 1 cột, thẻ thấp hơn, nền vẫn một dải chung.
- Ô chọn kho ghi tên và khu vực ngắn, ví dụ "Song Than 3 (Di An)", không còn mã nội bộ. Khu vực ngắn sửa trong Sanity ("Khu vực ngắn").
- Form báo giá: các ô cùng hàng thẳng nhau khi có dòng báo lỗi.
- Menu mobile: có Home, chữ đổi Close khi mở, chạm ra ngoài hoặc Esc thì đóng. Menu "Our services" mở bằng nút, báo trạng thái cho trình đọc màn hình, Esc đóng.
- Dải ảnh "Walk through every warehouse" có nút mũi tên trên máy tính.
- Tiêu đề và thẻ không còn mờ (blur) khi cuộn; hiệu ứng chạy một lần khi khối vào màn hình, không chạy ngược khi cuộn lên.
- Trang 404 theo giao diện web: 3 nút Home, View warehouses, Get a quote.
- Tự xóa dữ liệu quá hạn: lead sau 24 tháng từ lần liên hệ cuối (MySQL hằng ngày, sheet Leads hằng tuần), lượt gửi form sau 1 ngày.

## v1.3.1 (18/12/2026)

- Trình duyệt tải lại favicon mới (nền trong suốt) thay vì dùng bản cũ đã lưu.

## v1.3.0 (18/12/2026)

- Chân trang có hàng link: Warehouse, Transport & Express, All in one, Tracking, About us, Get a quote.
- Favicon nền trong suốt (Nhi yêu cầu).
- 3 gói ở /warehouse/ và /all-in-one/ cùng tên (Warehouse only, Warehouse + transport, All in one), bỏ nhãn "MOST CHOSEN".
- Trang Tracking: thẻ "Prices and quotes" mở máy tính giá, không còn hứa bảng giá.
- Trang kho ghi "reference price" như trang chủ. Diện tích trống hiện kèm ngày kiểm tra; quá 60 ngày thì tự ẩn.

## v1.2.2 (18/12/2026)

- Thẻ giá trị trang chủ: 4 thẻ chung một dải nền liền mạch.

## v1.2.1 (18/12/2026)

- Chân trang: email, hotline, LinkedIn, Facebook thành nút có icon.

## v1.2.0 (18/12/2026)

R8 Đợt 2: tăng số lead.

- Trang kho trên điện thoại: hàng chọn kho gọn một dòng cuộn ngang; thanh "Get a quote" dính đáy màn hình khi nút báo giá trong trang bị khuất.
- Bấm báo giá từ máy tính giá, trang kho, trang Transport, All in one: form điền sẵn dịch vụ, kho, diện tích, số tháng, loại vận tải.
- Máy tính giá báo lỗi ngay dưới ô sai (số tháng 0, diện tích lẻ); diện tích lớn hơn diện tích trống của kho thì mời báo giá qua email.
## v1.1.0 (18/12/2026)

R8 Đợt 1 (sửa sau audit), cùng v1.0.1 và v1.0.2.

- Trang Tracking: nói rõ tracking trực tuyến chưa mở; mã đúng định dạng có nút email kèm sẵn mã, ví dụ mã đơn đúng dạng WX-2026-0142.
- Thẻ giá trị trang chủ: chữ "Accountable", "Transparent" không còn bị cắt ở màn laptop.
- Link chia sẻ lên Facebook, LinkedIn, Zalo có ảnh và tiêu đề xem trước; trang kho dùng ảnh kho.
- Tiêu đề tab trang chủ: "Warehouse & transport in Ho Chi Minh City | WingX Logistics".
- wing-xpress.vn chuyển hướng về wingx-logistics.vn.
- Trang chủ có canonical.

## v1.0.0 (18/12/2026)

Ra mắt wingx-logistics.vn.

- Có sitemap.xml. Web thật mở index bằng variable SITE_INDEXABLE (ngày ra mắt).
- Web thật có mật khẩu đến ngày ra mắt.
- Chân trang có link LinkedIn và Facebook.
- Chân trang hiện thêm trụ sở chính và số giấy phép kinh doanh vận tải (Sanity "Thông tin chung").
- Gửi báo giá qua SMTP của hộp thư info@ (hosting tắt `mail()` của PHP).
- Dashboard duyệt báo giá (Apps Script, chỉ email sales): xem lead, điền giá, xem trước email, Duyệt và gửi / Lưu nháp / Từ chối.
- `/api/send-quote.php`: gửi email báo giá từ info@ cho đúng email khách của lead, lưu lại nội dung đã gửi (bảng `quote_sends`). Staging chỉ gửi về info@ với tiêu đề [STAGING].
- Email nháp báo giá kho trong sheet Leads theo mẫu của demo: phần yêu cầu, báo giá, ghi chú VAT và hiệu lực 14 ngày, bước tiếp theo; hotline và địa chỉ lấy từ Sanity.
- Workflow server-setup nhận thêm địa chỉ web app Apps Script và tự ghi vào file cấu hình trên hosting.
- Lead báo giá được ghi vào sheet "Leads" qua Apps Script: lead Kho trong bảng giá có sẵn email nháp, ngoài bảng giá gắn "Cần xem lại", lead có vận tải gắn "Chờ báo giá".
- Trang Get a quote `/quote/`: chọn Kho, Vận tải hoặc All in one, form hiện đúng phần theo lựa chọn (tắt JavaScript vẫn gửi được), báo lỗi ngay ô sai, gửi xong hiện mã yêu cầu. Thêm trang `/quote/sent/` và `/quote/error/` cho trường hợp tắt JavaScript.
- Bảng giá kho có thêm cột "Đến m²": diện tích nằm giữa hai bậc chưa có giá thì web mời báo giá qua email.
- Trang About us `/about/`: tầm nhìn, dải số liệu (chỉ hiện khi có số có nguồn), cách WingX vận hành (số kho từ Sanity), 4 cam kết.
- Trang All in one `/all-in-one/`: hóa đơn minh họa (không có số tiền), 6 kho từ Sanity, chọn dịch vụ vận tải, 3 gói.
- Trang Transport & Express `/transport/`: chọn 6 dịch vụ (dữ liệu Sanity), How it works, What we carry, dải số liệu (chỉ hiện khi có số có nguồn).
- Studio: thêm "Dịch vụ vận tải" và "Số liệu" (số trên trang, bắt buộc nguồn và ngày).
- Trang Tracking `/tracking/`: form theo loại booking, mã nào cũng báo không hợp lệ và mời liên hệ (chưa có tracking trực tuyến), câu hỏi thường gặp.
- Trang Home theo mockup Main.dc.html: hero, Why one partner, Services, ước tính giá kho, bản đồ kho có zoom, How it works, 4 thẻ Values, menu và chân trang dùng chung.
- Hiệu ứng theo motion.css, tắt khi người dùng chọn giảm chuyển động.
- Test Playwright + axe cho Home, chạy trong CI.
- Trang Kho `/warehouse/`: bộ lọc "What do you store?", 6 thẻ kho kéo ngang, 3 gói All in one (chưa có giá).
- Trang Chi tiết kho `/warehouse/[slug]/` cho 6 kho: ảnh, ước tính giá, Key facts, dịch vụ, kho khác.
- Studio: kho có thêm ảnh (kèm alt), khu vực, PCCC, an ninh, bốc xếp, loại hàng, hệ thống, dịch vụ, ghi chú, diện tích trống kèm ngày.

### Added

- R1: khung dự án, tài liệu, kiểm tra tự động, tải lên staging.
