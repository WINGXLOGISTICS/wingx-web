<?php

declare(strict_types=1);

namespace Wingx;

interface Mailer
{
    /**
     * Gửi 1 email (bản chữ + bản HTML). Trả về false nếu máy chủ thư không nhận.
     * $replyTo: địa chỉ nhận khi bấm Trả lời; null thì là địa chỉ gửi (info@).
     */
    public function send(string $to, string $subject, string $text, string $html, ?string $replyTo = null): bool;
}
