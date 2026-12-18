<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Gửi email báo giá cho khách theo yêu cầu của dashboard (Apps Script).
 * Người nhận luôn là email khách của lead trong MySQL, không lấy từ yêu cầu.
 * Staging: gửi về hộp thư nội bộ, tiêu đề có [STAGING].
 */
final class QuoteSendHandler
{
    public function __construct(
        private readonly QuoteSendStore $store,
        private readonly Mailer $mailer,
        private readonly string $secret,
        private readonly string $env,
        private readonly string $internalEmail,
    ) {
    }

    /**
     * @param array<string, mixed> $req {secret, ref, subject, text, html, sent_by, resend?}
     * @return array{status: int, body: array<string, mixed>}
     */
    public function handle(string $method, array $req, \DateTimeImmutable $now): array
    {
        if ($method !== 'POST') {
            return self::fail(405, 'method');
        }
        $secret = $req['secret'] ?? '';
        if ($this->secret === '' || !is_string($secret) || !hash_equals($this->secret, $secret)) {
            return self::fail(403, 'forbidden');
        }
        $ref = self::str($req, 'ref');
        $subject = self::str($req, 'subject');
        $text = self::str($req, 'text');
        $html = self::str($req, 'html');
        $by = self::str($req, 'sent_by');
        if (
            !preg_match('/^WX-\d{4}-\d{4,}$/', $ref) || $subject === '' || mb_strlen($subject) > 250
            || $text === '' || $html === '' || filter_var($by, FILTER_VALIDATE_EMAIL) === false
            || preg_match('/[\r\n]/', $subject)
        ) {
            return self::fail(422, 'invalid');
        }
        $to = $this->store->leadEmail($ref);
        if ($to === null || filter_var($to, FILTER_VALIDATE_EMAIL) === false) {
            return self::fail(404, 'lead');
        }
        if ($this->store->sendCount($ref) > 0 && ($req['resend'] ?? false) !== true) {
            return self::fail(409, 'already_sent');
        }
        if ($this->env !== 'production') {
            $to = $this->internalEmail;
            $subject = '[' . strtoupper($this->env) . '] ' . $subject;
        }
        if (!$this->mailer->send($to, $subject, $text, $html)) {
            return self::fail(502, 'mail');
        }
        $this->store->recordSend($ref, $to, $by, $subject, $text, $html, $now);
        return ['status' => 200, 'body' => ['ok' => true, 'sent_to' => $to, 'sent_at' => $now->format(\DATE_ATOM)]];
    }

    /** @param array<string, mixed> $req */
    private static function str(array $req, string $k): string
    {
        $v = $req[$k] ?? '';
        return is_string($v) ? trim($v) : '';
    }

    /** @return array{status: int, body: array<string, mixed>} */
    private static function fail(int $status, string $error): array
    {
        return ['status' => $status, 'body' => ['ok' => false, 'error' => $error]];
    }
}
