<?php

declare(strict_types=1);

namespace Wingx;

/** Gửi bằng mail() của hosting (cPanel ký DKIM, SPF cho tên miền). Không cần mật khẩu hộp thư. */
final class NativeMailer implements Mailer
{
    public function __construct(private readonly string $from, private readonly string $fromName)
    {
    }

    public function send(string $to, string $subject, string $text, string $html): bool
    {
        $boundary = 'wx' . bin2hex(random_bytes(12));
        $headers = [
            'From' => self::encode($this->fromName) . ' <' . $this->from . '>',
            'Reply-To' => $this->from,
            'MIME-Version' => '1.0',
            'Content-Type' => 'multipart/alternative; boundary="' . $boundary . '"',
        ];
        $body = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($text))
            . "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($html))
            . "--$boundary--\r\n";
        return mail($to, self::encode($subject), $body, $headers, '-f' . $this->from);
    }

    private static function encode(string $s): string
    {
        return mb_encode_mimeheader($s, 'UTF-8', 'B', "\r\n");
    }
}
