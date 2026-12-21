<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\LeadMails;

/** Thư báo lead báo giá mới cho info@. */
final class LeadMailsTest extends TestCase
{
    /** @return array<string, mixed> */
    private static function lead(array $over = []): array
    {
        return $over + [
            'ref' => 'WX-2026-0042', 'service' => 'warehouse', 'wh_unit' => 'm2', 'wh_qty' => '200', 'wh_months' => '6',
            'wh_cargo' => 'General cargo', 'wh_services' => 'Storage only', 'wh_movein' => '',
            'wh_warehouse' => 'song-than-3', 'wh_notes' => 'Need <racking> soon', 'name' => 'Tran Thi B',
            'department' => '', 'company' => 'B Trading', 'phone' => '0903 456 218',
            'email' => 'b@btrading.vn', 'channel' => 'Email', 'lang' => 'vi',
        ];
    }

    public function testSubjectUsesCompanyThenName(): void
    {
        self::assertSame('[New lead] WX-2026-0042 · B Trading', LeadMails::internal(self::lead())['subject']);
        self::assertSame('[New lead] WX-2026-0042 · Tran Thi B', LeadMails::internal(self::lead(['company' => '']))['subject']);
    }

    public function testSummaryRows(): void
    {
        $m = LeadMails::internal(self::lead(), '400,000', '');
        self::assertStringContainsString('Reference: WX-2026-0042', $m['text']);
        self::assertStringContainsString('Service: Warehouse only', $m['text']);
        self::assertStringContainsString('Company: B Trading', $m['text']);
        self::assertStringContainsString('Phone: 0903 456 218', $m['text']);
        self::assertStringContainsString('Language: Vietnamese', $m['text']);
        self::assertStringContainsString('Warehouse: 200 m², 6 months, song-than-3, Storage only', $m['text']);
        self::assertStringContainsString('Cargo: General cargo', $m['text']);
        self::assertStringContainsString('Notes: Need <racking> soon', $m['text']);
        self::assertStringContainsString('Estimate: 400,000 VND/month, excl. VAT', $m['text']);
        self::assertStringContainsString('Reply to this email to answer the customer (b@btrading.vn).', $m['text']);
        // Ô trống không có dòng; chữ khách nhập được thoát trong HTML.
        self::assertStringNotContainsString('Department:', $m['text']);
        self::assertStringContainsString('Need &lt;racking&gt; soon', $m['html']);
        self::assertStringNotContainsString('<racking>', $m['html']);
    }

    public function testNoEstimateNoRow(): void
    {
        $m = LeadMails::internal(self::lead());
        self::assertStringNotContainsString('Estimate', $m['text']);
        self::assertStringNotContainsString('Estimate', $m['html']);
    }

    public function testDashboardButtonOnlyWhenConfigured(): void
    {
        $without = LeadMails::internal(self::lead());
        self::assertStringNotContainsString('Mở dashboard duyệt báo giá', $without['text']);
        self::assertStringNotContainsString('Mở dashboard duyệt báo giá', $without['html']);

        $url = 'https://script.google.com/macros/s/abc/exec?a=1&b=2';
        $with = LeadMails::internal(self::lead(), '', $url);
        self::assertStringContainsString('Mở dashboard duyệt báo giá: ' . $url, $with['text']);
        self::assertStringContainsString('href="https://script.google.com/macros/s/abc/exec?a=1&amp;b=2"', $with['html']);
        self::assertStringContainsString('>Mở dashboard duyệt báo giá</a>', $with['html']);
    }

    public function testTransportAndAllInOne(): void
    {
        $m = LeadMails::internal([
            'ref' => 'WX-2026-0043', 'service' => 'all-in-one', 'name' => 'Le C', 'email' => '',
            'wh_unit' => 'pallet', 'wh_qty' => '30', 'wh_months' => '3', 'wh_warehouse' => '',
            'tr' => ['FCL', 'FTL'], 'fcl_from' => 'Cat Lai', 'fcl_to' => 'Binh Duong', 'fcl_size' => "40'", 'fcl_qty' => '4',
            'ftl_to' => 'Ha Noi', 'ftl_truck' => '5 tons', 'ftl_trips' => '', 'tr_date' => '2027-01-10',
            'cargo' => ['Electronics', 'Other'], 'cargo_other' => 'Spare parts',
            'aio_customs' => 'yes', 'aio_haulage' => 'yes', 'aio_port' => 'Cat Lai', 'need' => 'Weekly runs',
        ]);
        self::assertSame('[New lead] WX-2026-0043 · Le C', $m['subject']);
        self::assertStringContainsString('Service: All in one', $m['text']);
        self::assertStringContainsString('Warehouse: 30 pallet, 3 months, no warehouse picked', $m['text']);
        self::assertStringContainsString("Transport: FCL Cat Lai → Binh Duong, 40', 4/month\nFTL → Ha Noi, 5 tons\n2027-01-10", $m['text']);
        self::assertStringContainsString('Cargo: Electronics, Other; Spare parts', $m['text']);
        self::assertStringContainsString('Also needs: customs clearance; container haulage from port (Cat Lai)', $m['text']);
        self::assertStringContainsString('Notes: Weekly runs', $m['text']);
        self::assertStringContainsString('The customer left no email address.', $m['text']);
    }

    public function testLongNotesAreShortened(): void
    {
        $m = LeadMails::internal(self::lead(['wh_notes' => str_repeat('a', 1000)]));
        self::assertStringContainsString('Notes: ' . str_repeat('a', 400) . '…', $m['text']);
        self::assertStringNotContainsString(str_repeat('a', 401), $m['text']);
    }
}
