<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\ApplicationRetention;
use Wingx\CvStorage;

/** SPEC R15 mục 7: hồ sơ thử quá 12 tháng (đổi ngày trong test) bị xóa ở MySQL và thư mục CV. Cần MySQL (CI). */
final class ApplicationRetentionTest extends TestCase
{
    private \PDO $db;
    private string $dir;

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
        $this->dir = sys_get_temp_dir() . '/wingx-cv-' . bin2hex(random_bytes(4));
        mkdir($this->dir);
    }

    protected function tearDown(): void
    {
        if (isset($this->dir)) {
            array_map('unlink', glob($this->dir . '/*') ?: []);
            rmdir($this->dir);
        }
    }

    private function application(string $ref, string $createdAt): void
    {
        $this->db->prepare(
            "INSERT INTO applications (ref, job_slug, email, payload, consent_at, ip_hash, created_at)
             VALUES (?, 'marketing-intern', 'a@a.vn', '{}', ?, 'h', ?)"
        )->execute([$ref, $createdAt, $createdAt]);
        file_put_contents($this->dir . "/$ref.pdf", '%PDF-1.7');
    }

    public function testDeletesRowsAndCvFilesOlderThan12Months(): void
    {
        $this->application('UV-2612-0001', '2026-12-20 02:00:00'); // quá hạn
        $this->application('UV-2612-0002', '2026-12-22 02:00:00'); // còn hạn
        // File mồ côi (không còn dòng) sửa lần cuối hơn 12 tháng trước.
        file_put_contents($this->dir . '/UV-2611-0009.pdf', '%PDF-1.7');
        touch($this->dir . '/UV-2611-0009.pdf', strtotime('2026-11-01 00:00:00 UTC'));

        $done = (new ApplicationRetention($this->db, new CvStorage($this->dir)))
            ->purge(new \DateTimeImmutable('2027-12-21 03:00:00', new \DateTimeZone('UTC')));

        self::assertSame(['applications' => 1, 'cv_files' => 2], $done);
        self::assertSame(['UV-2612-0002'], $this->db->query('SELECT ref FROM applications')->fetchAll(\PDO::FETCH_COLUMN));
        self::assertSame([$this->dir . '/UV-2612-0002.pdf'], glob($this->dir . '/*.pdf'));
    }

    public function testNoCvDirStillDeletesRows(): void
    {
        $this->application('UV-2612-0001', '2026-12-20 02:00:00');
        $done = (new ApplicationRetention($this->db, new CvStorage('')))
            ->purge(new \DateTimeImmutable('2027-12-21 03:00:00', new \DateTimeZone('UTC')));
        self::assertSame(['applications' => 1, 'cv_files' => 0], $done);
    }
}
