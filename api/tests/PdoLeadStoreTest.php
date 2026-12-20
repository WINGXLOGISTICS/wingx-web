<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\PdoLeadStore;
use Wingx\PdoQuoteSendStore;

/** Chạy migration thật trên MySQL (CI có dịch vụ MySQL). Không có biến WINGX_TEST_DSN thì bỏ qua. */
final class PdoLeadStoreTest extends TestCase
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
        $this->db->exec('DROP TABLE IF EXISTS leads, lead_attempts, quote_sends, applications');
        foreach (glob(__DIR__ . '/../../db/migrations/*.sql') ?: [] as $file) {
            $this->db->exec((string) file_get_contents($file));
        }
    }

    public function testInsertCountAndForward(): void
    {
        $store = new PdoLeadStore($this->db);
        $now = new \DateTimeImmutable('2026-12-18 03:00:00');

        self::assertSame(1, $store->recordAttempt('h1', $now, $now->modify('-1 hour')));
        self::assertSame(2, $store->recordAttempt('h1', $now, $now->modify('-1 hour')));
        self::assertSame(1, $store->recordAttempt('h1', $now->modify('+2 hours'), $now->modify('+1 hour')));

        $ref = $store->insert('warehouse', 'b@b.vn', ['name' => 'Trần Thị B'], 'h1', 'ua', $now);
        self::assertMatchesRegularExpression('/^WX-2026-\d{4}$/', $ref);
        $row = $this->db->query("SELECT * FROM leads WHERE ref = '$ref'")->fetch(\PDO::FETCH_ASSOC);
        self::assertSame('Trần Thị B', json_decode($row['payload'], true)['name']);
        self::assertNull($row['forwarded_at']);

        $store->markForwarded($ref, $now);
        self::assertNotNull($this->db->query("SELECT forwarded_at FROM leads WHERE ref = '$ref'")->fetchColumn());
    }

    public function testQuoteSends(): void
    {
        $now = new \DateTimeImmutable('2026-12-18 03:00:00');
        $ref = (new PdoLeadStore($this->db))->insert('warehouse', 'b@b.vn', ['name' => 'B'], 'h1', null, $now);
        $sends = new PdoQuoteSendStore($this->db);
        self::assertSame('b@b.vn', $sends->leadEmail($ref));
        self::assertNull($sends->leadEmail('WX-2026-9999'));
        self::assertSame(0, $sends->sendCount($ref));
        $sends->recordSend($ref, 'b@b.vn', 'sales@wingx-logistics.vn', 'Tiêu đề', 'chữ', '<p>html</p>', $now);
        self::assertSame(1, $sends->sendCount($ref));
    }
}
