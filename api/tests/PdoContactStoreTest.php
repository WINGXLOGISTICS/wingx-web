<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\ContactRetention;
use Wingx\PdoContactStore;

/**
 * Bảng contact_messages (migration 005_contact_messages.sql) và xóa sau 12 tháng (SPEC R18 mục 3).
 * Chạy migration thật trên MySQL (CI). Không có WINGX_TEST_DSN thì bỏ qua.
 */
final class PdoContactStoreTest extends TestCase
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

    public function testInsert(): void
    {
        $store = new PdoContactStore($this->db);
        // 31/12 18:00 UTC là 01/01 giờ Việt Nam: mã theo tháng ở Việt Nam.
        $now = new \DateTimeImmutable('2026-12-31 18:00:00', new \DateTimeZone('UTC'));
        self::assertSame(1, $store->recordAttempt('h1', $now, $now->modify('-1 hour')));
        self::assertSame(2, $store->recordAttempt('h1', $now, $now->modify('-1 hour')));

        $ref = $store->insert('quote', 'a@example.com', ['name' => 'Nguyễn Văn A', 'message' => 'Chào'], 'h1', str_repeat('u', 400), $now);
        self::assertMatchesRegularExpression('/^LH-2701-\d{4}$/', $ref);
        $row = $this->db->query("SELECT * FROM contact_messages WHERE ref = '$ref'")->fetch(\PDO::FETCH_ASSOC);
        self::assertSame('Nguyễn Văn A', json_decode($row['payload'], true)['name']);
        self::assertSame('quote', $row['topic']);
        self::assertSame('a@example.com', $row['email']);
        self::assertSame(300, strlen((string) $row['user_agent']));
        self::assertSame('2026-12-31 18:00:00', $row['created_at']);
    }

    public function testPurgeAfterTwelveMonths(): void
    {
        $store = new PdoContactStore($this->db);
        $store->insert('quote', 'old@a.vn', [], 'h', null, new \DateTimeImmutable('2025-12-01 02:00:00', new \DateTimeZone('UTC')));
        $store->insert('other', 'new@a.vn', [], 'h', null, new \DateTimeImmutable('2026-01-02 02:00:00', new \DateTimeZone('UTC')));

        $done = (new ContactRetention($this->db))->purge(new \DateTimeImmutable('2027-01-01 00:00:00', new \DateTimeZone('UTC')));

        self::assertSame(['contact_messages' => 1], $done);
        self::assertSame(['new@a.vn'], $this->db->query('SELECT email FROM contact_messages')->fetchAll(\PDO::FETCH_COLUMN));
    }
}
