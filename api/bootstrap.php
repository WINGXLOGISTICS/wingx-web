<?php

declare(strict_types=1);

// Nạp class (hosting không chạy composer). Không gọi trực tiếp từ web: .htaccess chỉ mở lead.php, send-quote.php, apply.php và contact.php.
foreach (['QuoteRules', 'LeadStore', 'PdoLeadStore', 'Forwarder', 'AppsScriptForwarder', 'TurnstileVerifier', 'LeadSource', 'LeadHandler', 'QuoteSendStore', 'PdoQuoteSendStore', 'Mailer', 'SmtpConnection', 'TlsSmtpConnection', 'SmtpMailer', 'QuoteSendHandler', 'Retention', 'ApplyRules', 'ApplicationStore', 'PdoApplicationStore', 'JobDirectory', 'CvStorage', 'ApplicantForwarder', 'AppsScriptApplicantForwarder', 'ApplicationMails', 'LeadMails', 'ApplyHandler', 'ApplicationRetention', 'ContactRules', 'ContactStore', 'PdoContactStore', 'ContactMails', 'ContactHandler', 'ContactRetention'] as $class) {
    require_once __DIR__ . '/src/' . $class . '.php';
}

function wingx_config_path(): string
{
    // Đường dẫn file cấu hình đặt bằng SetEnv trong .htaccess của từng môi trường.
    $path = getenv('WINGX_CONFIG') ?: ($_SERVER['WINGX_CONFIG'] ?? $_SERVER['REDIRECT_WINGX_CONFIG'] ?? '');
    return is_string($path) ? $path : '';
}

/** @return array<string, string> */
function wingx_config(): array
{
    $path = wingx_config_path();
    if ($path === '' || !is_file($path)) {
        throw new RuntimeException('WINGX_CONFIG chưa đặt hoặc không có file');
    }
    $config = require $path;
    if (!is_array($config)) {
        throw new RuntimeException('File cấu hình phải trả về mảng');
    }
    return $config;
}
