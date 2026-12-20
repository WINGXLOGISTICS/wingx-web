<?php

declare(strict_types=1);

namespace Wingx;

interface ApplicationStore
{
    /** Ghi 1 lần gửi form và trả về số lần gửi của IP này từ $since (tính cả lần này). */
    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int;

    /** @param array<string, mixed> $payload Lưu hồ sơ, trả về mã UV-<yymm>-<số>. */
    public function insert(string $jobSlug, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string;

    /** Bỏ hồ sơ khi không lưu được CV, để không còn dòng thiếu file. */
    public function delete(string $ref): void;

    public function markForwarded(string $ref, \DateTimeImmutable $now): void;
}
