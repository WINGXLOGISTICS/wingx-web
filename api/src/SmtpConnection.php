<?php

declare(strict_types=1);

namespace Wingx;

interface SmtpConnection
{
    /** Đọc 1 câu trả lời đầy đủ (kể cả nhiều dòng "250-..."). Rỗng nếu mất kết nối. */
    public function readReply(): string;

    public function write(string $data): void;

    public function close(): void;
}
