<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Gửi thư bằng SMTP của hộp thư trên hosting (hosting tắt mail() của PHP, xem SPEC R5b).
 * Không ghi mật khẩu hay nội dung trả lời có chứa dữ liệu đăng nhập vào log.
 */
final class SmtpMailer implements Mailer
{
    /** @param \Closure(): SmtpConnection $connect */
    public function __construct(
        private readonly \Closure $connect,
        private readonly string $user,
        private readonly string $pass,
        private readonly string $from,
        private readonly string $fromName,
    ) {
    }

    public function send(string $to, string $subject, string $text, string $html, ?string $replyTo = null): bool
    {
        if ($this->pass === '' || filter_var($to, FILTER_VALIDATE_EMAIL) === false || preg_match('/[\r\n]/', $subject . $to)) {
            if ($this->pass === '') {
                error_log('wingx smtp: chưa có smtp_pass trong wingx-config.php');
            }
            return false;
        }
        $c = ($this->connect)();
        try {
            $steps = [
                [null, '220'],
                ['EHLO ' . substr(strrchr($this->from, '@') ?: '@localhost', 1), '250'],
                ['AUTH LOGIN', '334'],
                [base64_encode($this->user), '334'],
                [base64_encode($this->pass), '235'],
                ["MAIL FROM:<{$this->from}>", '250'],
                ["RCPT TO:<$to>", '25'],
                ['DATA', '354'],
            ];
            foreach ($steps as $i => [$cmd, $want]) {
                if ($cmd !== null) {
                    $c->write($cmd . "\r\n");
                }
                $reply = $c->readReply();
                if (!str_starts_with($reply, $want)) {
                    // Không log câu trả lời của bước gửi tên/mật khẩu.
                    error_log('wingx smtp: bước ' . $i . ' bị từ chối: ' . ($i >= 3 && $i <= 4 ? substr($reply, 0, 3) : substr($reply, 0, 200)));
                    return false;
                }
            }
            $c->write($this->message($to, $subject, $text, $html, $this->replyTo($replyTo)) . "\r\n.\r\n");
            $ok = str_starts_with($c->readReply(), '250');
            $c->write("QUIT\r\n");
            $c->readReply();
            return $ok;
        } finally {
            $c->close();
        }
    }

    /** Bỏ CR/LF (chống chèn header) rồi kiểm tra; không hợp lệ thì dùng địa chỉ gửi. */
    private function replyTo(?string $replyTo): string
    {
        $clean = preg_replace('/[\r\n]+/', '', (string) $replyTo) ?? '';
        if ($clean !== (string) $replyTo || filter_var($clean, FILTER_VALIDATE_EMAIL) === false) {
            return $this->from;
        }
        return $clean;
    }

    private function message(string $to, string $subject, string $text, string $html, string $replyTo): string
    {
        $domain = substr(strrchr($this->from, '@') ?: '@localhost', 1);
        $boundary = 'wx' . bin2hex(random_bytes(12));
        $headers = [
            'Date: ' . date(DATE_RFC2822),
            'From: ' . self::encode($this->fromName) . " <{$this->from}>",
            "To: $to",
            "Reply-To: $replyTo",
            'Subject: ' . self::encode($subject),
            'Message-ID: <' . bin2hex(random_bytes(16)) . "@$domain>",
            'MIME-Version: 1.0',
            "Content-Type: multipart/alternative; boundary=\"$boundary\"",
        ];
        $body = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($text))
            . "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($html))
            . "--$boundary--";
        // base64 không có dòng bắt đầu bằng ".", nên không cần nhân đôi dấu chấm.
        return implode("\r\n", $headers) . "\r\n\r\n" . $body;
    }

    private static function encode(string $s): string
    {
        return '=?UTF-8?B?' . base64_encode($s) . '?=';
    }
}
