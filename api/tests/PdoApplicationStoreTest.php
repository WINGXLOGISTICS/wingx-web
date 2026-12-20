<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\PdoApplicationStore;

/** Chạy migration thật trên MySQL (CI). Không có WINGX_TEST_DSN thì bỏ qua. */
final class PdoApplicationStoreTest extends TestCase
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

    public function testInsertDeleteAndForward(): void
    {
        $store = new PdoApplicationStore($this->db);
        // 31/12 18:00 UTC là 01/01 giờ Việt Nam: mã theo tháng ở Việt Nam.
        $now = new \DateTimeImmutable('2026-12-31 18:00:00', new \DateTimeZone('UTC'));
        self::assertSame(1, $store->recordAttempt('h1', $now, $now->modify('-1 hour')));

        $ref = $store->insert('marketing-intern', 'a@example.com', ['name' => 'Nguyễn Văn A'], 'h1', 'ua', $now);
        self::assertMatchesRegularExpression('/^UV-2701-\d{4}$/', $ref);
        $row = $this->db->query("SELECT * FROM applications WHERE ref = '$ref'")->fetch(\PDO::FETCH_ASSOC);
        self::assertSame('Nguyễn Văn A', json_decode($row['payload'], true)['name']);
        self::assertSame('marketing-intern', $row['job_slug']);
        self::assertNull($row['forwarded_at']);

        $store->markForwarded($ref, $now);
        self::assertNotNull($this->db->query("SELECT forwarded_at FROM applications WHERE ref = '$ref'")->fetchColumn());
        $store->delete($ref);
        self::assertSame(0, (int) $this->db->query('SELECT COUNT(*) FROM applications')->fetchColumn());
    }
}
