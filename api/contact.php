<?php

declare(strict_types=1);

// Nhận form "Cần hỗ trợ?" ở trang Liên hệ /lien-he/, /en/contact/ (SPEC R18 mục 3).
require __DIR__ . '/bootstrap.php';

use Wingx\ContactHandler;
use Wingx\ContactRules;
use Wingx\PdoContactStore;
use Wingx\SmtpMailer;
use Wingx\TlsSmtpConnection;
use Wingx\TurnstileVerifier;

$wantsJson = str_contains((string) ($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');

try {
    $c = wingx_config();
    $handler = new ContactHandler(
        ContactRules::fromFile(__DIR__ . '/contact.json'),
        new PdoContactStore(new PDO($c['db_dsn'], $c['db_user'], $c['db_pass'])),
        new SmtpMailer(
            static fn () => new TlsSmtpConnection($c['smtp_host'] ?? 'mail.wingx-logistics.vn', (int) ($c['smtp_port'] ?? 465)),
            'info@wingx-logistics.vn',
            (string) ($c['smtp_pass'] ?? ''),
            'info@wingx-logistics.vn',
            'WingX Logistics',
        ),
        'info@wingx-logistics.vn',
        $c['origin'],
        $c['ip_salt'],
        $c['env'],
        // Khóa bí mật chỉ nằm trong file cấu hình trên hosting (SPEC R18 mục 10); rỗng thì bỏ qua.
        new TurnstileVerifier((string) ($c['turnstile_secret'] ?? '')),
    );
    $result = $handler->handle($_POST, $_SERVER, new DateTimeImmutable('now', new DateTimeZone('UTC')));
} catch (Throwable $e) {
    error_log('wingx contact.php: ' . $e->getMessage());
    $result = ['status' => 500, 'body' => ['ok' => false, 'error' => 'server']];
}

header('Cache-Control: no-store');
if ($wantsJson) {
    http_response_code($result['status']);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($result['body'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Không có JavaScript: chuyển sang trang tĩnh, như form báo giá.
$ok = (bool) ($result['body']['ok'] ?? false);
header('Location: ' . ContactHandler::redirectPath($ok, $_POST), true, 303);
