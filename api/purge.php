<?php

declare(strict_types=1);

// Xóa dữ liệu quá hạn (SPEC R8 Đợt 3, mục 3). Chỉ chạy bằng dòng lệnh, hằng ngày từ GitHub Actions:
//   WINGX_CONFIG=/home/.../wingx-config.php php api/purge.php
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . '/bootstrap.php';

$c = wingx_config();
$db = new PDO($c['db_dsn'], $c['db_user'], $c['db_pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$now = new DateTimeImmutable('now', new DateTimeZone('UTC'));
$done = (new Wingx\Retention($db))->purge($now);
// SPEC R15 mục 7: hồ sơ ứng tuyển và file CV quá 12 tháng.
$done += (new Wingx\ApplicationRetention($db, new Wingx\CvStorage(Wingx\CvStorage::dirFor($c, wingx_config_path()))))->purge($now);
// SPEC R18 mục 3: tin nhắn trang Liên hệ quá 12 tháng.
$done += (new Wingx\ContactRetention($db))->purge($now);
echo 'Đã xóa: ' . json_encode($done) . "\n";
