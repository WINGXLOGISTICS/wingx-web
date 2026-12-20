<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Xử lý 1 lần gửi form ứng tuyển (SPEC R15 mục 5, 6). Không đọc biến toàn cục: apply.php truyền
 * $_POST, file CV đã kiểm tra is_uploaded_file, $_SERVER và giờ hiện tại vào.
 * Sau khi lưu: chuyển sang Apps Script (sheet Applicants, Drive) và gửi 2 email (SPEC R15 mục 6).
 * Hai bước này lỗi thì hồ sơ vẫn nằm trong MySQL và thư mục CV, ứng viên vẫn nhận "đã gửi".
 */
final class ApplyHandler
{
    public const MAX_PER_HOUR = 5;
    public const MIN_FILL_MS = 3000;

    public function __construct(
        private readonly ApplyRules $rules,
        private readonly JobDirectory $jobs,
        private readonly ApplicationStore $store,
        private readonly CvStorage $cvs,
        private readonly ApplicantForwarder $forwarder,
        private readonly Mailer $mailer,
        private readonly string $internalEmail,
        private readonly string $origin,
        private readonly string $ipSalt,
        private readonly string $env,
    ) {
    }

    /**
     * @param array<string, mixed> $post
     * @param ?array{path: string, size: int} $cv null khi không có file hoặc tải lên lỗi
     * @param array<string, mixed> $server
     * @return array{status: int, body: array<string, mixed>}
     */
    public function handle(array $post, ?array $cv, array $server, \DateTimeImmutable $now): array
    {
        if (($server['REQUEST_METHOD'] ?? '') !== 'POST') {
            return self::fail(405, 'method');
        }
        // Quá post_max_size thì PHP bỏ hết ô và file: báo file quá lớn thay vì "thiếu ô".
        if ($post === [] && (int) ($server['CONTENT_LENGTH'] ?? 0) > 0) {
            return self::fail(413, 'too_large');
        }
        if (!$this->sameOrigin($server)) {
            return self::fail(403, 'origin');
        }

        $ipHash = hash_hmac('sha256', (string) ($server['REMOTE_ADDR'] ?? '') . '|apply', $this->ipSalt);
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

        $slug = is_string($post['job'] ?? null) ? $post['job'] : '';
        $title = $this->jobs->title($slug);
        if ($title === null) {
            return self::fail(422, 'job');
        }
        $errors = $this->rules->validate($post, $cv === null ? null : $this->rules->cvInfo($cv['path'], $cv['size']));
        if ($errors !== []) {
            return ['status' => 422, 'body' => ['ok' => false, 'error' => 'invalid', 'fields' => $errors]];
        }

        $s = static fn (string $k): string => is_string($post[$k] ?? null) ? trim($post[$k]) : '';
        $local = $now->setTimezone(new \DateTimeZone('Asia/Ho_Chi_Minh'));
        $application = [
            'job_slug' => $slug,
            'job_title' => $title,
            'name' => $s('name'),
            'phone' => $s('phone'),
            'email' => $s('email'),
            'link' => $s('link'),
            'why' => $s('why'),
            'found_via' => $s('found_via'),
            'consent_at' => $local->format(\DATE_ATOM),
            'created_at' => $local->format(\DATE_ATOM),
            'source' => 'website /careers/',
            'lang' => self::lang($post),
            'env' => $this->env,
        ];
        $ua = isset($server['HTTP_USER_AGENT']) ? (string) $server['HTTP_USER_AGENT'] : null;
        $ref = $this->store->insert($slug, $application['email'], $application, $ipHash, $ua, $now);
        try {
            $this->cvs->save($ref, (string) $cv['path']);
        } catch (\Throwable $e) {
            // Không có CV thì hồ sơ vô ích: bỏ dòng, báo lỗi để ứng viên gửi lại hoặc email CV.
            $this->store->delete($ref);
            throw $e;
        }

        $application['ref'] = $ref;
        $links = null;
        try {
            $links = $this->forwarder->send($application, $this->cvs->path($ref));
            if ($links !== null) {
                $this->store->markForwarded($ref, $now);
            }
        } catch (\Throwable $e) {
            error_log('wingx apply forward failed for ' . $ref . ': ' . $e->getMessage());
        }
        $this->notify($application, $links);

        return ['status' => 200, 'body' => ['ok' => true, 'ref' => $ref]];
    }

    /**
     * Email xác nhận cho ứng viên và email báo người tuyển (info@).
     * Ngoài production: cả hai về info@, tiêu đề có [STAGING]; không gửi tới địa chỉ ứng viên thật.
     *
     * @param array<string, string> $application
     * @param ?array{cvUrl: string, sheetUrl: string} $links
     */
    private function notify(array $application, ?array $links): void
    {
        $live = $this->env === 'production';
        $tag = $live ? '' : '[' . strtoupper($this->env) . '] ';
        // Ứng viên nộp ở trang tiếng Việt: email tiếng Việt, tên vị trí tiếng Việt (SPEC R15 mục 10).
        $lang = $application['lang'];
        $forApplicant = ['job_title' => $this->jobs->title($application['job_slug'], $lang) ?? $application['job_title']] + $application;
        $mails = [
            [$live ? $application['email'] : $this->internalEmail, ApplicationMails::applicant($forApplicant, $this->jobs->orgLine($lang), $lang)],
            [$this->internalEmail, ApplicationMails::recruiter($application, $links['cvUrl'] ?? '', $links['sheetUrl'] ?? '')],
        ];
        foreach ($mails as [$to, $m]) {
            try {
                if (!$this->mailer->send($to, $tag . $m['subject'], $m['text'], $m['html'])) {
                    error_log('wingx apply mail not sent for ' . $application['ref']);
                }
            } catch (\Throwable $e) {
                error_log('wingx apply mail failed for ' . $application['ref'] . ': ' . $e->getMessage());
            }
        }
    }

    /** Ngôn ngữ của trang có form: 'vi' hoặc 'en'. */
    public static function lang(array $post): string
    {
        return ($post['lang'] ?? '') === 'vi' ? 'vi' : 'en';
    }

    /** Trang chuyển tới khi form gửi không có JavaScript, theo ngôn ngữ của form. */
    public static function redirectPath(bool $ok, ?string $ref, string $lang = 'en'): string
    {
        [$sent, $error] = $lang === 'vi' ? ['/tuyen-dung/da-gui/', '/tuyen-dung/loi/'] : ['/en/careers/sent/', '/en/careers/error/'];
        if (!$ok) {
            return $error;
        }
        return $ref === null ? $sent : $sent . '?id=' . rawurlencode($ref);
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
