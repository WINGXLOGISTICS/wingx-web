<?php

declare(strict_types=1);

// Nhận form ứng tuyển ở /careers/<slug>/#apply (SPEC R15 mục 5, 6).
require __DIR__ . '/bootstrap.php';

use Wingx\ApplyHandler;
use Wingx\AppsScriptApplicantForwarder;
use Wingx\ApplyRules;
use Wingx\CvStorage;
use Wingx\JobDirectory;
use Wingx\PdoApplicationStore;
use Wingx\SmtpMailer;
use Wingx\TlsSmtpConnection;

$wantsJson = str_contains((string) ($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');

// Chỉ nhận file thật sự tải lên qua form; lỗi tải lên (kể cả quá upload_max_filesize) coi như không có file.
$file = $_FILES['cv'] ?? null;
$cv = null;
if (is_array($file) && ($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK && is_uploaded_file((string) $file['tmp_name'])) {
    $cv = ['path' => (string) $file['tmp_name'], 'size' => (int) $file['size']];
}

try {
    $c = wingx_config();
    $handler = new ApplyHandler(
        ApplyRules::fromFile(__DIR__ . '/apply.json'),
        JobDirectory::fromFile(__DIR__ . '/jobs.json'),
        new PdoApplicationStore(new PDO($c['db_dsn'], $c['db_user'], $c['db_pass'])),
        new CvStorage(CvStorage::dirFor($c, wingx_config_path())),
        new AppsScriptApplicantForwarder($c['apps_script_url'] ?? '', $c['apps_script_secret'] ?? ''),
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
    );
    $result = $handler->handle($_POST, $cv, $_SERVER, new DateTimeImmutable('now', new DateTimeZone('UTC')));
} catch (Throwable $e) {
    error_log('wingx apply.php: ' . $e->getMessage());
    $result = ['status' => 500, 'body' => ['ok' => false, 'error' => 'server']];
}

header('Cache-Control: no-store');
if ($wantsJson) {
    http_response_code($result['status']);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($result['body'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Không có JavaScript: chuyển sang trang tĩnh.
$ok = (bool) ($result['body']['ok'] ?? false);
header('Location: ' . ApplyHandler::redirectPath($ok, $result['body']['ref'] ?? null, ApplyHandler::lang($_POST)), true, 303);
