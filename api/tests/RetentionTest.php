<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\Retention;

/**
 * SPEC R8 Đợt 3, mục 3: xóa lead quá 24 tháng từ lần liên hệ cuối, lượt gửi form quá 1 ngày.
 * Chạy trên MySQL thật như PdoLeadStoreTest. Không có WINGX_TEST_DSN thì bỏ qua.
 */
final class RetentionTest extends TestCase
{
    private \PDO $db;

    protected function setUp(): void
    {
        $dsn = getenv('WINGX_TEST_DSN');
        if (!$dsn) {
            self::markTestSkipped('Không có MySQL thử (WINGX_TEST_DSN)');
        }
        $this->db = new \PDO($dsn, (string) getenv('WINGX_TEST_USER'), (string) getenv('WINGX_TEST_PASS'));
        $this->db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
        $this->db->exec('DROP TABLE IF EXISTS leads, lead_attempts, quote_sends, applications, contact_messages');
        foreach (glob(__DIR__ . '/../../db/migrations/*.sql') ?: [] as $file) {
            $this->db->exec((string) file_get_contents($file));
        }
    }

    private function lead(string $ref, string $createdAt): void
    {
        $this->db->prepare(
            "INSERT INTO leads (ref, service, email, payload, consent_at, ip_hash, created_at)
             VALUES (?, 'warehouse', 'a@a.vn', '{}', ?, 'h', ?)"
        )->execute([$ref, $createdAt, $createdAt]);
    }

    private function send(string $ref, string $sentAt): void
    {
        $this->db->prepare(
            "INSERT INTO quote_sends (ref, sent_to, sent_by, subject, body_text, body_html, sent_at)
             VALUES (?, 'a@a.vn', 'sales', 's', 't', 'h', ?)"
        )->execute([$ref, $sentAt]);
    }

    /** @return list<string> */
    private function col(string $sql): array
    {
        return array_map('strval', $this->db->query($sql)->fetchAll(\PDO::FETCH_COLUMN));
    }

    public function testPurgeByLastContact(): void
    {
        $this->lead('WX-2026-0001', '2026-12-01 02:00:00'); // quá hạn, chưa gửi báo giá
        $this->lead('WX-2026-0002', '2026-12-01 02:00:00'); // gửi báo giá 2027-06: còn hạn
        $this->send('WX-2026-0002', '2027-06-01 02:00:00');
        $this->lead('WX-2026-0003', '2026-11-01 02:00:00'); // gửi báo giá 2026-11-02: quá hạn
        $this->send('WX-2026-0003', '2026-11-02 02:00:00');
        $this->lead('WX-2027-0004', '2027-01-05 02:00:00'); // còn hạn
        $this->db->exec("INSERT INTO lead_attempts (ip_hash, created_at) VALUES
            ('old', '2028-12-16 02:00:00'), ('new', '2028-12-17 23:00:00')");

        $done = (new Retention($this->db))->purge(new \DateTimeImmutable('2028-12-18 03:00:00'));

        self::assertSame(['leads' => 2, 'quote_sends' => 1, 'lead_attempts' => 1], $done);
        self::assertSame(['WX-2026-0002', 'WX-2027-0004'], $this->col('SELECT ref FROM leads ORDER BY ref'));
        self::assertSame(['WX-2026-0002'], $this->col('SELECT ref FROM quote_sends'));
        self::assertSame(['new'], $this->col('SELECT ip_hash FROM lead_attempts'));
    }

    public function testNothingToPurge(): void
    {
        $this->lead('WX-2026-0001', '2026-12-18 02:00:00');
        $done = (new Retention($this->db))->purge(new \DateTimeImmutable('2026-12-18 03:00:00'));
        self::assertSame(['leads' => 0, 'quote_sends' => 0, 'lead_attempts' => 0], $done);
    }
}
