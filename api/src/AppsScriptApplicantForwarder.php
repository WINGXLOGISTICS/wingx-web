<?php

declare(strict_types=1);

namespace Wingx;

/** Gửi hồ sơ ứng tuyển sang Apps Script (cùng web app với lead), CV dạng base64. SPEC R15 mục 6, bước 3. */
final class AppsScriptApplicantForwarder implements ApplicantForwarder
{
    public function __construct(private readonly string $url, private readonly string $secret)
    {
    }

    public function send(array $application, string $cvPath): ?array
    {
        $cv = is_file($cvPath) ? file_get_contents($cvPath) : false;
        if ($this->url === '' || $this->secret === '' || $cv === false) {
            return null;
        }
        $ch = curl_init($this->url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode(
                ['secret' => $this->secret, 'application' => $application, 'cv' => base64_encode($cv)],
                JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE,
            ),
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 3,
            CURLOPT_CONNECTTIMEOUT => 3,
            // CV tới 5 MB và lưu vào Drive: lâu hơn lead.
            CURLOPT_TIMEOUT => 25,
        ]);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        if (!is_string($body) || $code < 200 || $code >= 300) {
            return null;
        }
        $data = json_decode($body, true);
        if (!is_array($data) || ($data['ok'] ?? false) !== true) {
            return null;
        }
        return ['cvUrl' => (string) ($data['cvUrl'] ?? ''), 'sheetUrl' => (string) ($data['sheetUrl'] ?? '')];
    }
}
