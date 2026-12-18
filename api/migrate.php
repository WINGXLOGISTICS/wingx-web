<?php

declare(strict_types=1);

// Chạy các file db/migrations chưa chạy. Chỉ chạy bằng dòng lệnh (bước deploy):
//   WINGX_CONFIG=/home/.../wingx-config.php php api/migrate.php
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . '/bootstrap.php';

$c = wingx_config();
$db = new PDO($c['db_dsn'], $c['db_user'], $c['db_pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$db->exec('CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(100) PRIMARY KEY, ran_at DATETIME NOT NULL)');
$done = $db->query('SELECT name FROM schema_migrations')->fetchAll(PDO::FETCH_COLUMN);

$dir = $argv[1] ?? __DIR__ . '/migrations';
$files = glob(rtrim($dir, '/') . '/[0-9][0-9][0-9]_*.sql') ?: [];
sort($files);
foreach ($files as $file) {
    $name = basename($file);
    if (in_array($name, $done, true)) {
        continue;
    }
    // MySQL tự commit khi tạo bảng, nên mỗi file nên chỉ gồm lệnh tạo/sửa bảng.
    $db->exec((string) file_get_contents($file));
    $db->prepare('INSERT INTO schema_migrations (name, ran_at) VALUES (?, UTC_TIMESTAMP())')->execute([$name]);
    echo "Đã chạy $name\n";
}
echo "Migration xong.\n";
