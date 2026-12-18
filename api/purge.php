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
$done = (new Wingx\Retention($db))->purge(new DateTimeImmutable('now', new DateTimeZone('UTC')));
echo 'Đã xóa: ' . json_encode($done) . "\n";
