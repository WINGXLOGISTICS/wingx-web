<?php

declare(strict_types=1);

namespace Wingx;

interface ApplicantForwarder
{
    /**
     * Gửi hồ sơ và CV sang Apps Script (sheet Applicants, thư mục Drive).
     *
     * @param array<string, mixed> $application
     * @return ?array{cvUrl: string, sheetUrl: string} null nếu không gửi được (gửi lại sau)
     */
    public function send(array $application, string $cvPath): ?array;
}
