<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

use Wingx\AppsScriptForwarder;
use Wingx\LeadHandler;
use Wingx\PdoLeadStore;
use Wingx\QuoteRules;
use Wingx\SmtpMailer;
use Wingx\TlsSmtpConnection;
use Wingx\TurnstileVerifier;

$wantsJson = str_contains((string) ($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');

try {
    $c = wingx_config();
    $handler = new LeadHandler(
        QuoteRules::fromFile(__DIR__ . '/options.json'),
        new PdoLeadStore(new PDO($c['db_dsn'], $c['db_user'], $c['db_pass'])),
        new AppsScriptForwarder($c['apps_script_url'] ?? '', $c['apps_script_secret'] ?? ''),
        $c['origin'],
        $c['ip_salt'],
        $c['env'],
        // Khóa bí mật chỉ nằm trong file cấu hình trên hosting (SPEC R18 mục 10); rỗng thì bỏ qua.
        new TurnstileVerifier((string) ($c['turnstile_secret'] ?? '')),
        // Thư báo lead mới cho info@, gửi như thư liên hệ; lỗi thư không làm lead lỗi.
        new SmtpMailer(
            static fn () => new TlsSmtpConnection($c['smtp_host'] ?? 'mail.wingx-logistics.vn', (int) ($c['smtp_port'] ?? 465)),
            'info@wingx-logistics.vn',
            (string) ($c['smtp_pass'] ?? ''),
            'info@wingx-logistics.vn',
            'WingX Logistics',
        ),
        'info@wingx-logistics.vn',
        (string) ($c['dashboard_url'] ?? ''),
    );
    $result = $handler->handle($_POST, $_SERVER, new DateTimeImmutable('now', new DateTimeZone('UTC')));
} catch (Throwable $e) {
    error_log('wingx lead.php: ' . $e->getMessage());
    $result = ['status' => 500, 'body' => ['ok' => false, 'error' => 'server']];
}

header('Cache-Control: no-store');
if ($wantsJson) {
    http_response_code($result['status']);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($result['body'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Không có JavaScript: chuyển sang trang tĩnh tương ứng.
$ok = $result['body']['ok'] ?? false;
header('Location: ' . LeadHandler::redirectPath((bool) $ok, $_POST), true, 303);
