<?php

declare(strict_types=1);

namespace Wingx;

interface Mailer
{
    /** Gửi 1 email (bản chữ + bản HTML). Trả về false nếu máy chủ thư không nhận. */
    public function send(string $to, string $subject, string $text, string $html): bool;
}
