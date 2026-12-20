<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\ApplicationMails;

/** Chữ 2 email theo canvas "WingX Careers" (Email.dc.html), SPEC R15 mục 6, bước 4. */
final class ApplicationMailsTest extends TestCase
{
    /** @return array<string, string> */
    private static function app(array $over = []): array
    {
        return $over + [
            'ref' => 'UV-2612-0418', 'job_title' => 'Marketing Intern', 'name' => 'Nguyễn Minh Anh',
            'phone' => '0901 234 567', 'email' => 'minhanh@example.com', 'link' => '',
            'why' => 'I edit <b>videos</b> in CapCut.', 'found_via' => 'LinkedIn',
            'created_at' => '2026-12-20T09:12:00+07:00',
        ];
    }

    public function testApplicantEmail(): void
    {
        $m = ApplicationMails::applicant(self::app(), 'WINGX Investment JSC · 22C Dong Xoai, Tan Binh Ward, Ho Chi Minh City');
        self::assertSame('We received your application for Marketing Intern', $m['subject']);
        self::assertStringContainsString('Hi Nguyễn Minh Anh,', $m['text']);
        self::assertStringContainsString('Thanks for applying for the Marketing Intern role at WingX Logistics. Your application arrived at 09:12 on 20 Dec 2026.', $m['text']);
        self::assertStringContainsString('UV-2612-0418', $m['text']);
        self::assertStringContainsString('2. If it looks like a fit, we call you for a short phone screen, then set up an interview.', $m['text']);
        self::assertStringContainsString('Just reply to this email and include your application ID.', $m['text']);
        self::assertStringContainsString('We keep applications for 12 months, then delete them.', $m['text']);
        self::assertStringContainsString('WINGX Investment JSC · 22C Dong Xoai', $m['html']);
        self::assertStringContainsString('<b>Marketing Intern</b>', $m['html']);
    }

    /** SPEC R15 mục 10: ứng viên nộp ở trang tiếng Việt nhận email tiếng Việt. */
    public function testApplicantEmailInVietnamese(): void
    {
        $m = ApplicationMails::applicant(self::app(['job_title' => 'Thực tập sinh Marketing']), 'WINGX Investment JSC · 22C Đồng Xoài', 'vi');
        self::assertSame('WingX Logistics đã nhận hồ sơ ứng tuyển Thực tập sinh Marketing của bạn', $m['subject']);
        self::assertStringContainsString('Chào Nguyễn Minh Anh,', $m['text']);
        self::assertStringContainsString('Cảm ơn bạn đã ứng tuyển vị trí Thực tập sinh Marketing tại WingX Logistics. Chúng tôi nhận được hồ sơ lúc 09:12 ngày 20/12/2026.', $m['text']);
        self::assertStringContainsString('Mã hồ sơ: UV-2612-0418', $m['text']);
        self::assertStringContainsString('2. Nếu hồ sơ phù hợp, chúng tôi gọi điện trao đổi ngắn với bạn, rồi hẹn lịch phỏng vấn.', $m['text']);
        self::assertStringContainsString('Hồ sơ được lưu 12 tháng, sau đó được xóa.', $m['text']);
        self::assertStringContainsString('<html lang="vi">', $m['html']);
        self::assertStringNotContainsString('application', $m['text']);
    }

    public function testRecruiterEmailShowsVietnameseLanguage(): void
    {
        $m = ApplicationMails::recruiter(self::app(['lang' => 'vi']), '', '');
        self::assertStringContainsString('Language: Vietnamese', $m['text']);
        self::assertStringNotContainsString('Language:', ApplicationMails::recruiter(self::app(), '', '')['text']);
    }

    public function testApplicantFooterWithoutOrg(): void
    {
        $m = ApplicationMails::applicant(self::app(), '');
        self::assertStringContainsString("\nWe keep applications for 12 months, then delete them.", $m['text']);
        self::assertStringNotContainsString(' ·  · ', $m['html']);
    }

    public function testRecruiterEmailEscapesAndLinks(): void
    {
        $m = ApplicationMails::recruiter(self::app(['link' => 'https://linkedin.com/in/a']), 'https://drive.google.com/file/d/1/view', 'https://docs.google.com/spreadsheets/d/2');
        self::assertSame('[New applicant] Marketing Intern · Nguyễn Minh Anh', $m['subject']);
        self::assertStringContainsString('minhanh@example.com · 0901 234 567', $m['text']);
        self::assertStringContainsString('Heard about us via: LinkedIn', $m['text']);
        self::assertStringContainsString('I edit &lt;b&gt;videos&lt;/b&gt; in CapCut.', $m['html']);
        self::assertStringContainsString('href="https://drive.google.com/file/d/1/view"', $m['html']);
        self::assertStringContainsString('Open applicant sheet', $m['html']);
        self::assertStringContainsString('The CV is not attached to this email.', $m['text']);
    }

    public function testRecruiterEmailWhenDriveFailed(): void
    {
        $m = ApplicationMails::recruiter(self::app(), '', '');
        self::assertStringNotContainsString('Open CV in Drive', $m['html']);
        self::assertStringContainsString('The CV is on the web server', $m['text']);
    }
}
