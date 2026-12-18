<?php

declare(strict_types=1);

namespace Wingx;

interface QuoteSendStore
{
    /** Email khách của lead, null nếu không có lead này. */
    public function leadEmail(string $ref): ?string;

    public function sendCount(string $ref): int;

    public function recordSend(string $ref, string $to, string $by, string $subject, string $text, string $html, \DateTimeImmutable $now): void;
}
