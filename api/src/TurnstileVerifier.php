<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Kiểm tra mã Cloudflare Turnstile (SPEC R18 mục 10). Dùng chung cho lead.php và contact.php sau này.
 * Khóa bí mật rỗng (máy dev, test) thì bỏ qua bước này. Thiếu mã hoặc Cloudflare báo sai mã thì từ chối.
 * Cloudflare không trả lời được (mạng lỗi, câu trả lời hỏng) thì vẫn nhận và ghi log, để không mất khách
 * (Nhi chốt 20/12/2026); honeypot và thời gian điền tối thiểu vẫn chặn bot.
 */
final class TurnstileVerifier
{
    public const URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
    /** Tên ô widget tự thêm vào form. */
    public const FIELD = 'cf-turnstile-response';
    /** Mã thật dài tối đa 2048 ký tự (tài liệu Cloudflare). */
    private const MAX_TOKEN = 2048;

    /** @var \Closure(string, array<string, string>): ?string */
    private readonly \Closure $post;

    /** @param (callable(string, array<string, string>): ?string)|null $post gửi form, trả thân câu trả lời; null = cURL */
    public function __construct(private readonly string $secret, ?callable $post = null)
    {
        $this->post = $post !== null ? \Closure::fromCallable($post) : self::curlPost(...);
    }

    public function enabled(): bool
    {
        return $this->secret !== '';
    }

    /**
     * @param array<string, mixed> $post
     * @param array<string, mixed> $server
     */
    public function check(array $post, array $server): bool
    {
        return $this->verify($post[self::FIELD] ?? null, (string) ($server['REMOTE_ADDR'] ?? ''));
    }

    public function verify(mixed $token, string $ip): bool
    {
        if (!$this->enabled()) {
            return true;
        }
        if (!is_string($token) || $token === '' || strlen($token) > self::MAX_TOKEN) {
            return false;
        }
        $fields = ['secret' => $this->secret, 'response' => $token];
        if ($ip !== '') {
            $fields['remoteip'] = $ip;
        }
        try {
            $body = ($this->post)(self::URL, $fields);
        } catch (\Throwable $e) {
            return self::unreachable(get_class($e));
        }
        if (!is_string($body)) {
            return self::unreachable('no answer');
        }
        $data = json_decode($body, true);
        if (!is_array($data)) {
            return self::unreachable('bad answer');
        }
        return ($data['success'] ?? null) === true;
    }

    /** Ghi log (không ghi mã hay khóa) rồi cho qua. */
    private static function unreachable(string $why): bool
    {
        error_log('wingx turnstile: unreachable (' . $why . '), lead accepted without captcha');
        return true;
    }

    /** @param array<string, string> $fields */
    private static function curlPost(string $url, array $fields): ?string
    {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => http_build_query($fields),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 3,
            CURLOPT_TIMEOUT => 8,
        ]);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        return is_string($body) && $code >= 200 && $code < 300 ? $body : null;
    }
}
