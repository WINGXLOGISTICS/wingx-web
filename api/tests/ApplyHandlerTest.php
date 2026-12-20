<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\ApplicantForwarder;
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

final class FakeApplicantForwarder implements ApplicantForwarder
{
    /** @var list<array{array<string, mixed>, string}> */
    public array $sent = [];

    public function __construct(private readonly bool $ok = true)
    {
    }

    public function send(array $application, string $cvPath): ?array
    {
        $this->sent[] = [$application, (string) file_get_contents($cvPath)];
        return $this->ok ? ['cvUrl' => 'https://drive.google.com/file/d/1/view', 'sheetUrl' => 'https://docs.google.com/spreadsheets/d/2'] : null;
    }
}

final class ApplyHandlerTest extends TestCase
{
    private const ORIGIN = 'https://staging.wingx-logistics.vn';

    private MemoryApplicationStore $store;
    private FakeApplicantForwarder $forwarder;
    private FakeMailer $mailer;
    private string $dir;
    private \DateTimeImmutable $now;

    protected function setUp(): void
    {
        $this->store = new MemoryApplicationStore();
        $this->forwarder = new FakeApplicantForwarder();
        $this->mailer = new FakeMailer();
        $this->dir = sys_get_temp_dir() . '/wingx-cv-' . bin2hex(random_bytes(4));
        mkdir($this->dir);
        $this->now = new \DateTimeImmutable('2026-12-20T02:12:00Z');
    }

    protected function tearDown(): void
    {
        array_map('unlink', glob($this->dir . '/*') ?: []);
        rmdir($this->dir);
    }

    private function handler(string $cvDir = '', string $env = 'staging'): ApplyHandler
    {
        return new ApplyHandler(
            ApplyRules::fromFile(__DIR__ . '/../../packages/careers/apply.json'),
            new JobDirectory(
                ['marketing-intern' => 'Marketing Intern'],
                ['legalName' => '', 'address' => ''],
                ['marketing-intern' => 'Thực tập sinh Marketing'],
            ),
            $this->store,
            new CvStorage($cvDir === '' ? $this->dir : $cvDir),
            $this->forwarder,
            $this->mailer,
            'info@wingx-logistics.vn',
            self::ORIGIN,
            'salt',
            $env,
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

    public function testForwardsAndMailsOnStagingToInfoOnly(): void
    {
        $this->handler()->handle(self::post(), self::upload(), self::server(), $this->now);
        [$app, $cv] = $this->forwarder->sent[0];
        self::assertSame('UV-2612-0001', $app['ref']);
        self::assertSame("%PDF-1.7\n1 0 obj\n", $cv);
        self::assertSame([
            ['info@wingx-logistics.vn', '[STAGING] We received your application for Marketing Intern'],
            ['info@wingx-logistics.vn', '[STAGING] [New applicant] Marketing Intern · Nguyen Van A'],
        ], $this->mailer->sent);
    }

    public function testProductionMailsApplicantAndSurvivesForwardFailure(): void
    {
        $this->forwarder = new FakeApplicantForwarder(false);
        $r = $this->handler('', 'production')->handle(self::post(), self::upload(), self::server(), $this->now);
        self::assertTrue($r['body']['ok']);
        self::assertSame('a@example.com', $this->mailer->sent[0][0]);
        self::assertSame('[New applicant] Marketing Intern · Nguyen Van A', $this->mailer->sent[1][1]);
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
        self::assertSame('/en/careers/sent/?id=UV-2612-0001', ApplyHandler::redirectPath(true, 'UV-2612-0001'));
        self::assertSame('/en/careers/sent/', ApplyHandler::redirectPath(true, null));
        self::assertSame('/en/careers/error/', ApplyHandler::redirectPath(false, null));
        // SPEC R15 mục 10: form tiếng Việt quay về trang tiếng Việt.
        self::assertSame('/tuyen-dung/da-gui/?id=UV-2612-0001', ApplyHandler::redirectPath(true, 'UV-2612-0001', 'vi'));
        self::assertSame('/tuyen-dung/loi/', ApplyHandler::redirectPath(false, null, 'vi'));
        self::assertSame('vi', ApplyHandler::lang(['lang' => 'vi']));
        self::assertSame('en', ApplyHandler::lang(['lang' => 'fr']));
        self::assertSame('en', ApplyHandler::lang([]));
    }

    public function testVietnameseFormMailsInVietnameseAndKeepsEnglishTitleForRecruiter(): void
    {
        $this->handler()->handle(self::post(['lang' => 'vi']), self::upload(), self::server(), $this->now);
        $row = $this->store->rows['UV-2612-0001'];
        self::assertSame('vi', $row['lang']);
        self::assertSame('Marketing Intern', $row['job_title']);
        self::assertSame('vi', $this->forwarder->sent[0][0]['lang']);
        self::assertSame('[STAGING] WingX Logistics đã nhận hồ sơ ứng tuyển Thực tập sinh Marketing của bạn', $this->mailer->sent[0][1]);
        self::assertSame('[STAGING] [New applicant] Marketing Intern · Nguyen Van A', $this->mailer->sent[1][1]);
    }

    public function testJobDirectoryFromBuildFile(): void
    {
        $path = $this->dir . '/jobs.json';
        file_put_contents($path, json_encode([
            'jobs' => [['slug' => 'marketing-intern', 'title' => 'Marketing Intern']],
            'org' => ['legalName' => 'WINGX Investment JSC', 'address' => '22C Dong Xoai', 'addressVi' => '22C Đồng Xoài'],
        ]));
        $jobs = JobDirectory::fromFile($path);
        self::assertSame('Marketing Intern', $jobs->title('marketing-intern'));
        // Chưa có tên tiếng Việt thì dùng tên tiếng Anh.
        self::assertSame('Marketing Intern', $jobs->title('marketing-intern', 'vi'));
        self::assertSame('WINGX Investment JSC · 22C Đồng Xoài', $jobs->orgLine('vi'));
        self::assertNull($jobs->title('senior'));
        self::assertSame('WINGX Investment JSC · 22C Dong Xoai', $jobs->orgLine());
        self::assertNull(JobDirectory::fromFile($this->dir . '/khong-co.json')->title('marketing-intern'));
    }

    public function testCvDirFromConfigOrBesideIt(): void
    {
        $config = $this->dir . '/wingx-config.php';
        self::assertSame('/x/cv', CvStorage::dirFor(['cv_dir' => '/x/cv'], $config));
        self::assertSame('', CvStorage::dirFor([], $config)); // chưa có thư mục cv/
        mkdir($this->dir . '/cv');
        self::assertSame($this->dir . '/cv', CvStorage::dirFor([], $config));
        self::assertSame('', CvStorage::dirFor([], ''));
        rmdir($this->dir . '/cv');
    }

    public function testCvPathOnlyForRefs(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        (new CvStorage($this->dir))->path('../../etc/passwd');
    }
}
