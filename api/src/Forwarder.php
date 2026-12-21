<?php

declare(strict_types=1);

namespace Wingx;

interface Forwarder
{
    /** @param array<string, mixed> $lead Trả về true nếu Apps Script đã nhận. */
    public function send(array $lead): bool;

    /**
     * Ước tính VND/tháng (chưa VAT) Apps Script tính cho lead vừa gửi, dạng chữ như cột "Ước tính" của sheet
     * (vd "36,000,000"). Rỗng nếu chưa gửi được, lead không tính được giá, hoặc Apps Script bản cũ không trả.
     */
    public function lastEstimate(): string;
}
