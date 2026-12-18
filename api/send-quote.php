<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

use Wingx\PdoQuoteSendStore;
use Wingx\QuoteSendHandler;
use Wingx\SmtpMailer;
use Wingx\TlsSmtpConnection;

try {
    $c = wingx_config();
    $req = json_decode((string) file_get_contents('php://input'), true);
    $handler = new QuoteSendHandler(
        new PdoQuoteSendStore(new PDO($c['db_dsn'], $c['db_user'], $c['db_pass'])),
        new SmtpMailer(
            static fn () => new TlsSmtpConnection($c['smtp_host'] ?? 'mail.wingx-logistics.vn', (int) ($c['smtp_port'] ?? 465)),
            'info@wingx-logistics.vn',
            (string) ($c['smtp_pass'] ?? ''),
            'info@wingx-logistics.vn',
            'WingX Logistics',
        ),
        $c['apps_script_secret'] ?? '',
        $c['env'],
        'info@wingx-logistics.vn',
    );
    $result = $handler->handle(
        (string) ($_SERVER['REQUEST_METHOD'] ?? ''),
        is_array($req) ? $req : [],
        new DateTimeImmutable('now', new DateTimeZone('UTC')),
    );
} catch (Throwable $e) {
    error_log('wingx send-quote.php: ' . $e->getMessage());
    $result = ['status' => 500, 'body' => ['ok' => false, 'error' => 'server']];
}

http_response_code($result['status']);
header('Cache-Control: no-store');
header('Content-Type: application/json; charset=utf-8');
echo json_encode($result['body'], JSON_UNESCAPED_UNICODE);
