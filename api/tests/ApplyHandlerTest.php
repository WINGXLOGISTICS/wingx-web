<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\ApplicationStore;
use Wingx\ApplyHandler;
use Wingx\ApplyRules;
use Wingx\CvStorage;
use Wingx\JobDirectory;

final class MemoryApplicationStore implements ApplicationStore
{
    /** @var list<array{string, \DateTimeImmutable}> */
    public array $attempts = [];
    /** @var array<string, array<string, mixed>> */
    public array $rows = [];

    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int
    {
        $this->attempts[] = [$ipHash, $now];
        return count(array_filter($this->attempts, static fn ($a) => $a[0] === $ipHash && $a[1] > $since));
    }

    public function insert(string $jobSlug, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string
    {
        $ref = sprintf('UV-2612-%04d', count($this->rows) + 1);
        $this->rows[$ref] = $payload;
        return $ref;
    }

    public function delete(string $ref): void
    {
        unset($this->rows[$ref]);
    }

    public function markForwarded(string $ref, \DateTimeImmutable $now): void
    {
    }
}

final class ApplyHandlerTest extends TestCase
{
    private const ORIGIN = 'https://staging.wingx-logistics.vn';

    private MemoryApplicationStore $store;
    private string $dir;
    private \DateTimeImmutable $now;

    protected function setUp(): void
    {
        $this->store = new MemoryApplicationStore();
        $this->dir = sys_get_temp_dir() . '/wingx-cv-' . bin2hex(random_bytes(4));
        mkdir($this->dir);
        $this->now = new \DateTimeImmutable('2026-12-20T02:12:00Z');
    }

    protected function tearDown(): void
    {
        array_map('unlink', glob($this->dir . '/*') ?: []);
        rmdir($this->dir);
    }

    private function handler(string $cvDir = ''): ApplyHandler
    {
        return new ApplyHandler(
            ApplyRules::fromFile(__DIR__ . '/../../packages/careers/apply.json'),
            new JobDirectory(['marketing-intern' => 'Marketing Intern']),
            $this->store,
            new CvStorage($cvDir === '' ? $this->dir : $cvDir),
            self::ORIGIN,
            'salt',
            'staging',
        );
    }

    /** @return array{path: string, size: int} */
    private static function upload(string $bytes = "%PDF-1.7\n1 0 obj\n"): array
    {
        $path = (string) tempnam(sys_get_temp_dir(), 'up');
        file_put_contents($path, $bytes);
        return ['path' => $path, 'size' => strlen($bytes)];
    }

    /** @return array<string, string> */
    private static function post(array $over = []): array
    {
        return $over + [
            'job' => 'marketing-intern', 'name' => ' Nguyen Van A ', 'phone' => '0903456218',
            'email' => 'a@example.com', 'link' => '', 'why' => 'I like logistics.',
            'found_via' => 'LinkedIn', 'consent' => 'yes', 'website' => '', 'started_at' => '',
        ];
    }

    /** @return array<string, string> */
    private static function server(array $over = []): array
    {
        return $over + ['REQUEST_METHOD' => 'POST', 'HTTP_ORIGIN' => self::ORIGIN, 'REMOTE_ADDR' => '1.2.3.4', 'CONTENT_LENGTH' => '2000'];
    }

    public function testSavesApplicationAndCv(): void
    {
        $r = $this->handler()->handle(self::post(), self::upload(), self::server(), $this->now);
        self::assertSame(['ok' => true, 'ref' => 'UV-2612-0001'], $r['body']);
        $row = $this->store->rows['UV-2612-0001'];
        self::assertSame('Marketing Intern', $row['job_title']);
        self::assertSame('Nguyen Van A', $row['name']);
        self::assertSame('2026-12-20T09:12:00+07:00', $row['consent_at']);
        self::assertSame("%PDF-1.7\n1 0 obj\n", file_get_contents($this->dir . '/UV-2612-0001.pdf'));
        self::assertArrayNotHasKey('website', $row);
    }

    public function testRejectsRenamedFileAndClosedJob(): void
    {
        $r = $this->handler()->handle(self::post(), self::upload("PK\x03\x04zip"), self::server(), $this->now);
        self::assertSame(['ok' => false, 'error' => 'invalid', 'fields' => ['cv']], $r['body']);
        $r = $this->handler()->handle(self::post(['job' => 'old-role']), self::upload(), self::server(), $this->now);
        self::assertSame(['ok' => false, 'error' => 'job'], $r['body']);
        $r = $this->handler()->handle(self::post(), null, self::server(), $this->now);
        self::assertSame(['cv'], $r['body']['fields']);
        self::assertSame([], $this->store->rows);
    }

    public function testTooLargeOriginRateAndHoneypot(): void
    {
        self::assertSame('too_large', $this->handler()->handle([], null, self::server(['CONTENT_LENGTH' => '9000000']), $this->now)['body']['error']);
        self::assertSame(403, $this->handler()->handle(self::post(), self::upload(), self::server(['HTTP_ORIGIN' => 'https://evil.example']), $this->now)['status']);
        self::assertSame(405, $this->handler()->handle(self::post(), null, self::server(['REQUEST_METHOD' => 'GET']), $this->now)['status']);

        $bot = $this->handler()->handle(self::post(['website' => 'x']), self::upload(), self::server(), $this->now);
        self::assertSame(['ok' => true, 'ref' => null], $bot['body']);
        self::assertSame([], $this->store->rows);

        $fast = self::post(['started_at' => (string) ((int) $this->now->format('Uv') - 1000)]);
        self::assertSame('too_fast', $this->handler()->handle($fast, self::upload(), self::server(), $this->now)['body']['error']);

        for ($i = 0; $i < 3; $i++) {
            $this->handler()->handle(self::post(['website' => 'x']), null, self::server(), $this->now);
        }
        self::assertSame(429, $this->handler()->handle(self::post(), self::upload(), self::server(), $this->now)['status']);
    }

    public function testDropsRowWhenCvCannotBeStored(): void
    {
        try {
            $this->handler('/khong/co/thu-muc')->handle(self::post(), self::upload(), self::server(), $this->now);
            self::fail('phải báo lỗi');
        } catch (\RuntimeException) {
            self::assertSame([], $this->store->rows);
        }
    }

    public function testRedirectPath(): void
    {
        self::assertSame('/careers/sent/?id=UV-2612-0001', ApplyHandler::redirectPath(true, 'UV-2612-0001'));
        self::assertSame('/careers/sent/', ApplyHandler::redirectPath(true, null));
        self::assertSame('/careers/error/', ApplyHandler::redirectPath(false, null));
    }

    public function testCvPathOnlyForRefs(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        (new CvStorage($this->dir))->path('../../etc/passwd');
    }
}
