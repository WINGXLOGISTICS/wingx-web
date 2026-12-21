<?php

declare(strict_types=1);

namespace Wingx;

/** Đẩy lead sang Apps Script (web app doPost), kèm mã bí mật dùng chung. */
final class AppsScriptForwarder implements Forwarder
{
    private string $estimate = '';

    public function __construct(private readonly string $url, private readonly string $secret)
    {
    }

    public function send(array $lead): bool
    {
        $this->estimate = '';
        if ($this->url === '' || $this->secret === '') {
            return false;
        }
        $ch = curl_init($this->url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode(['secret' => $this->secret, 'lead' => $lead], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            // Apps Script trả kết quả qua 1 lần chuyển hướng.
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 3,
            CURLOPT_CONNECTTIMEOUT => 3,
            CURLOPT_TIMEOUT => 8,
        ]);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        if (!is_string($body) || $code < 200 || $code >= 300) {
            return false;
        }
        $data = json_decode($body, true);
        if (!is_array($data) || ($data['ok'] ?? false) !== true) {
            return false;
        }
        $estimate = $data['estimate'] ?? '';
        $this->estimate = is_string($estimate) && preg_match('/^[0-9][0-9,]*$/', $estimate) ? $estimate : '';
        return true;
    }

    public function lastEstimate(): string
    {
        return $this->estimate;
    }
}
