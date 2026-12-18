<?php

declare(strict_types=1);

namespace Wingx;

/** Kết nối SMTP qua TLS ngay từ đầu (cổng 465), có kiểm tra chứng chỉ. */
final class TlsSmtpConnection implements SmtpConnection
{
    /** @var resource */
    private $stream;

    public function __construct(string $host, int $port, int $timeout = 20)
    {
        $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $host]]);
        $stream = @stream_socket_client("ssl://$host:$port", $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT, $ctx);
        if ($stream === false) {
            throw new \RuntimeException("SMTP: không kết nối được $host:$port ($errno $errstr)");
        }
        stream_set_timeout($stream, $timeout);
        $this->stream = $stream;
    }

    public function readReply(): string
    {
        $reply = '';
        while (($line = fgets($this->stream, 1024)) !== false) {
            $reply .= $line;
            // Dòng cuối của câu trả lời có dấu cách sau mã 3 số.
            if (strlen($line) < 4 || $line[3] === ' ') {
                break;
            }
        }
        return rtrim($reply);
    }

    public function write(string $data): void
    {
        fwrite($this->stream, $data);
    }

    public function close(): void
    {
        fclose($this->stream);
    }
}
