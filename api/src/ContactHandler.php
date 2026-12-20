<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Xử lý 1 lần gửi form "Cần hỗ trợ?" ở trang Liên hệ (SPEC R18 mục 3). Không đọc biến toàn cục:
 * contact.php truyền $_POST, $_SERVER và giờ hiện tại vào. Các bước chặn bot như LeadHandler:
 * cùng tên miền, giới hạn mỗi giờ, ô bẫy, thời gian điền tối thiểu, rồi captcha Turnstile (mục 10).
 * Lưu MySQL rồi gửi 2 email; email lỗi thì tin nhắn vẫn nằm trong MySQL, khách vẫn nhận "đã gửi".
 */
final class ContactHandler
{
    public const MAX_PER_HOUR = 5;
    public const MIN_FILL_MS = 3000;

    public function __construct(
        private readonly ContactRules $rules,
        private readonly ContactStore $store,
        private readonly Mailer $mailer,
        private readonly string $internalEmail,
        private readonly string $origin,
        private readonly string $ipSalt,
        private readonly string $env,
        /** Captcha Turnstile (SPEC R18 mục 10); null hoặc khóa rỗng thì bỏ qua. */
        private readonly ?TurnstileVerifier $captcha = null,
    ) {
    }

    /**
     * @param array<string, mixed> $post
     * @param array<string, mixed> $server
     * @return array{status: int, body: array<string, mixed>}
     */
    public function handle(array $post, array $server, \DateTimeImmutable $now): array
    {
        if (($server['REQUEST_METHOD'] ?? '') !== 'POST') {
            return self::fail(405, 'method');
        }
        if (!$this->sameOrigin($server)) {
            return self::fail(403, 'origin');
        }

        $ipHash = hash_hmac('sha256', (string) ($server['REMOTE_ADDR'] ?? '') . '|contact', $this->ipSalt);
        if ($this->store->recordAttempt($ipHash, $now, $now->modify('-1 hour')) > self::MAX_PER_HOUR) {
            return self::fail(429, 'rate');
        }
        // Ô bẫy: trả lời như đã nhận để bot không thử cách khác.
        if (trim((string) ($post['website'] ?? '')) !== '') {
            return ['status' => 200, 'body' => ['ok' => true, 'ref' => null]];
        }
        $started = $post['started_at'] ?? '';
        if (is_string($started) && preg_match('/^\d{10,16}$/', $started)) {
            $elapsed = (int) $now->format('Uv') - (int) $started;
            if ($elapsed >= 0 && $elapsed < self::MIN_FILL_MS) {
                return self::fail(429, 'too_fast');
            }
        }
        // Sau bẫy và thời gian điền: bot lộ ở bước trước thì không tốn lượt gọi Cloudflare.
        if ($this->captcha !== null && !$this->captcha->check($post, $server)) {
            return self::fail(400, 'captcha');
        }

        $errors = $this->rules->validate($post);
        if ($errors !== []) {
            return ['status' => 422, 'body' => ['ok' => false, 'error' => 'invalid', 'fields' => $errors]];
        }

        $s = static fn (string $k): string => is_string($post[$k] ?? null) ? trim($post[$k]) : '';
        $lang = self::lang($post);
        $message = [
            'name' => $s('name'),
            'company' => $s('company'),
            'email' => $s('email'),
            'phone' => $s('phone'),
            'topic' => $s('topic'),
            'message' => str_replace("\r\n", "\n", $s('message')),
            'created_at' => $now->setTimezone(new \DateTimeZone('Asia/Ho_Chi_Minh'))->format(\DATE_ATOM),
            'source' => 'website ' . ($lang === 'vi' ? '/lien-he/' : '/en/contact/'),
            'lang' => $lang,
            'env' => $this->env,
        ];
        $ua = isset($server['HTTP_USER_AGENT']) ? (string) $server['HTTP_USER_AGENT'] : null;
        $message['ref'] = $this->store->insert($message['topic'], $message['email'], $message, $ipHash, $ua, $now);
        $this->notify($message);

        return ['status' => 200, 'body' => ['ok' => true, 'ref' => $message['ref']]];
    }

    /**
     * Thư báo info@ và thư trả lời khách. Ngoài production: cả hai về info@, tiêu đề có [STAGING];
     * không gửi tới địa chỉ khách nhập.
     *
     * @param array<string, string> $m
     */
    private function notify(array $m): void
    {
        $live = $this->env === 'production';
        $tag = $live ? '' : '[' . strtoupper($this->env) . '] ';
        // Thư báo info@ có Reply-To là email khách: bấm Trả lời là trả lời thẳng cho khách.
        $mails = [
            [$this->internalEmail, ContactMails::internal(['topic_label' => $this->rules->topicLabel($m['topic'], 'en')] + $m), $m['email']],
            [$live ? $m['email'] : $this->internalEmail, ContactMails::customer(['topic_label' => $this->rules->topicLabel($m['topic'], $m['lang'])] + $m), null],
        ];
        foreach ($mails as [$to, $mail, $replyTo]) {
            try {
                if (!$this->mailer->send($to, $tag . $mail['subject'], $mail['text'], $mail['html'], $replyTo)) {
                    error_log('wingx contact mail not sent for ' . $m['ref']);
                }
            } catch (\Throwable $e) {
                error_log('wingx contact mail failed for ' . $m['ref'] . ': ' . $e->getMessage());
            }
        }
    }

    /** Ngôn ngữ của trang có form: 'vi' hoặc 'en' (mặc định, kể cả giá trị lạ). */
    public static function lang(array $post): string
    {
        return ($post['lang'] ?? '') === 'vi' ? 'vi' : 'en';
    }

    /** Trang chuyển tới khi form gửi không có JavaScript, theo ngôn ngữ của form (như form báo giá). */
    public static function redirectPath(bool $ok, array $post): string
    {
        if (self::lang($post) === 'vi') {
            return $ok ? '/lien-he/da-gui/' : '/lien-he/loi/';
        }
        return $ok ? '/en/contact/sent/' : '/en/contact/error/';
    }

    /** @param array<string, mixed> $server */
    private function sameOrigin(array $server): bool
    {
        $origin = (string) ($server['HTTP_ORIGIN'] ?? '');
        if ($origin !== '') {
            return $origin === $this->origin;
        }
        $referer = (string) ($server['HTTP_REFERER'] ?? '');
        return $referer !== '' && str_starts_with($referer, $this->origin . '/');
    }

    /** @return array{status: int, body: array<string, mixed>} */
    private static function fail(int $status, string $error): array
    {
        return ['status' => $status, 'body' => ['ok' => false, 'error' => $error]];
    }
}
