<?php

// Mẫu file cấu hình. Bản thật đặt NGOÀI thư mục web, mỗi môi trường 1 file:
//   ~/staging.wingx-logistics.vn/wingx-config.php
//   ~/wingx-logistics.vn/wingx-config.php
// Đường dẫn khai báo bằng SetEnv WINGX_CONFIG trong hosting/<môi trường>.htaccess.
// Giá trị thật lưu trong Bitwarden. Không commit file thật.

return [
    'env' => 'staging', // local | staging | production
    'origin' => 'https://staging.wingx-logistics.vn', // form chỉ nhận từ đúng tên miền này
    'db_dsn' => 'mysql:host=localhost;dbname=khvobsfh_wxstg;charset=utf8mb4',
    'db_user' => 'khvobsfh_wxstg',
    'db_pass' => '',
    'ip_salt' => '', // chuỗi ngẫu nhiên dài, để băm IP
    'apps_script_url' => '', // URL web app Apps Script (staging dùng sheet thử)
    'apps_script_secret' => '', // mã bí mật dùng chung với Apps Script
    'cv_dir' => '', // thư mục CV ứng viên, NGOÀI public_html (vd /home/<user>/wingx-cv-staging), quyền 700
    'smtp_pass' => '', // mật khẩu hộp thư info@ (send-quote.php gửi qua SMTP mail.wingx-logistics.vn:465), Nhi tự dán
    // Khóa bí mật (Secret Key) của widget Cloudflare Turnstile, SPEC R18 mục 10. Nhi tự dán trên hosting
    // (docs/RUNBOOK.md, mục Turnstile). Để trống thì form không kiểm tra captcha (chỉ dùng ở máy dev).
    'turnstile_secret' => '',
    // Không bắt buộc. Địa chỉ web app dashboard "Duyệt báo giá" (Apps Script); có thì thư báo lead mới
    // gửi info@ có nút "Mở dashboard duyệt báo giá", để trống thì thư không có nút.
    'dashboard_url' => '',
];
