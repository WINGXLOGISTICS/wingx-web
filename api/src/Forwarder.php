<?php

declare(strict_types=1);

namespace Wingx;

interface Forwarder
{
    /** @param array<string, mixed> $lead Trả về true nếu Apps Script đã nhận. */
    public function send(array $lead): bool;
}
