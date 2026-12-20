<?php

declare(strict_types=1);

namespace Wingx;

interface ContactStore
{
    /** Ghi 1 lần gửi form và trả về số lần gửi của IP này từ $since (tính cả lần này). */
    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int;

    /** @param array<string, mixed> $payload Lưu tin nhắn, trả về mã LH-<yymm>-<số>. */
    public function insert(string $topic, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string;
}
