<?php

declare(strict_types=1);

namespace Wingx;

interface LeadStore
{
    /** Ghi 1 lần gửi và trả về số lần gửi của IP này từ $since (tính cả lần này). */
    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int;

    /** @param array<string, mixed> $payload Lưu lead, trả về mã yêu cầu WX-<năm>-<số>. */
    public function insert(string $service, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string;

    public function markForwarded(string $ref, \DateTimeImmutable $now): void;
}
