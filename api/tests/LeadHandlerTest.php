<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\Forwarder;
use Wingx\LeadHandler;
use Wingx\LeadStore;
use Wingx\Mailer;
use Wingx\QuoteRules;
use Wingx\TurnstileVerifier;

final class MemoryStore implements LeadStore
{
    /** @var list<array{string, \DateTimeImmutable}> */
    public array $attempts = [];
    /** @var array<string, array<string, mixed>> */
    public array $leads = [];
    /** @var list<string> */
    public array $forwarded = [];

    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int
    {
        $this->attempts[] = [$ipHash, $now];
        return count(array_filter($this->attempts, static fn ($a) => $a[0] === $ipHash && $a[1] > $since));
    }

    public function insert(string $service, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string
    {
        $ref = sprintf('WX-%s-%04d', $now->format('Y'), count($this->leads) + 1);
        $this->leads[$ref] = $payload;
        return $ref;
    }

    public function markForwarded(string $ref, \DateTimeImmutable $now): void
    {
        $this->forwarded[] = $ref;
    }
}

final class FakeForwarder implements Forwarder
{
    /** @var list<array<string, mixed>> */
    public array $sent = [];

    public function __construct(private readonly bool $ok = true, private readonly bool $throw = false, private readonly string $estimate = '')
    {
    }

    public function send(array $lead): bool
    {
        if ($this->throw) {
            throw new \RuntimeException('down');
        }
        $this->sent[] = $lead;
        return $this->ok;
    }

    public function lastEstimate(): string
    {
        return $this->ok && !$this->throw ? $this->estimate : '';
    }
}

final class LeadHandlerTest extends TestCase
{
    private const ORIGIN = 'https://staging.wingx-logistics.vn';

    private MemoryStore $store;
    private FakeForwarder $forwarder;
    private \DateTimeImmutable $now;

    protected function setUp(): void
    {
        $this->store = new MemoryStore();
        $this->forwarder = new FakeForwarder();
        $this->now = new \DateTimeImmutable('2026-12-18T03:00:00Z');
    }

    private function handler(?FakeForwarder $f = null, ?TurnstileVerifier $captcha = null, ?Mailer $mailer = null, string $env = 'staging', string $dashboardUrl = ''): LeadHandler
    {
        return new LeadHandler(
            QuoteRules::fromFile(__DIR__ . '/../../packages/quote/options.json'),
            $this->store,
            $f ?? $this->forwarder,
            self::ORIGIN,
            'salt',
            $env,
            $captcha,
            $mailer,
            'info@wingx-logistics.vn',
            $dashboardUrl,
        );
    }

    /** @return array<string, mixed> */
    private function post(array $extra = []): array
    {
        return array_merge([
            'service' => 'warehouse', 'wh_unit' => 'm2', 'wh_qty' => '200', 'wh_months' => '6',
            'wh_cargo' => 'General cargo', 'wh_services' => 'Storage only', 'wh_movein' => '',
            'wh_warehouse' => 'song-than-3', 'wh_notes' => '', 'name' => ' Tran Thi B ',
            'department' => '', 'company' => 'B Trading', 'phone' => '0903 456 218',
            'email' => 'b@btrading.vn', 'channel' => 'Email', 'consent' => 'yes', 'website' => '',
            'started_at' => (string) ((int) $this->now->format('Uv') - 60_000), 'evil' => 'x',
        ], $extra);
    }

    /** @return array<string, mixed> */
    private function server(array $extra = []): array
    {
        return array_merge([
            'REQUEST_METHOD' => 'POST', 'HTTP_ORIGIN' => self::ORIGIN, 'REMOTE_ADDR' => '1.2.3.4',
            'HTTP_USER_AGENT' => 'test',
        ], $extra);
    }

    public function testStoresAndForwardsValidLead(): void
    {
        $r = $this->handler()->handle($this->post(), $this->server(), $this->now);

        self::assertSame(200, $r['status']);
        self::assertSame(['ok' => true, 'ref' => 'WX-2026-0001'], $r['body']);
        $lead = $this->store->leads['WX-2026-0001'];
        self::assertSame('Tran Thi B', $lead['name']);
        self::assertSame('2026-12-18T10:00:00+07:00', $lead['consent_at']);
        self::assertSame('staging', $lead['env']);
        self::assertArrayNotHasKey('evil', $lead);
        self::assertArrayNotHasKey('website', $lead);
        self::assertSame('WX-2026-0001', $this->forwarder->sent[0]['ref']);
        self::assertSame(['WX-2026-0001'], $this->store->forwarded);
    }

    public function testKeepsLeadWhenAppsScriptFails(): void
    {
        foreach ([new FakeForwarder(false), new FakeForwarder(true, true)] as $f) {
            $this->store = new MemoryStore();
            $r = $this->handler($f)->handle($this->post(), $this->server(), $this->now);
            self::assertSame(200, $r['status']);
            self::assertCount(1, $this->store->leads);
            self::assertSame([], $this->store->forwarded);
        }
    }

    public function testRejectsInvalidFields(): void
    {
        $r = $this->handler()->handle($this->post(['phone' => '123', 'consent' => '']), $this->server(), $this->now);
        self::assertSame(422, $r['status']);
        self::assertSame(['phone', 'consent'], $r['body']['fields']);
        self::assertSame([], $this->store->leads);
    }

    public function testOnlyPostFromOwnSite(): void
    {
        $h = $this->handler();
        self::assertSame(405, $h->handle($this->post(), $this->server(['REQUEST_METHOD' => 'GET']), $this->now)['status']);
        self::assertSame(403, $h->handle($this->post(), $this->server(['HTTP_ORIGIN' => 'https://evil.example']), $this->now)['status']);
        $noOrigin = $this->server();
        unset($noOrigin['HTTP_ORIGIN']);
        self::assertSame(403, $h->handle($this->post(), $noOrigin, $this->now)['status']);
        $noOrigin['HTTP_REFERER'] = self::ORIGIN . '/quote/';
        self::assertSame(200, $h->handle($this->post(), $noOrigin, $this->now)['status']);
    }

    public function testHoneypotLooksAcceptedButStoresNothing(): void
    {
        $r = $this->handler()->handle($this->post(['website' => 'http://spam']), $this->server(), $this->now);
        self::assertSame(['ok' => true, 'ref' => null], $r['body']);
        self::assertSame([], $this->store->leads);
        self::assertSame([], $this->forwarder->sent);
    }

    public function testTooFastIsRejected(): void
    {
        $started = (string) ((int) $this->now->format('Uv') - 1500);
        $r = $this->handler()->handle($this->post(['started_at' => $started]), $this->server(), $this->now);
        self::assertSame(['ok' => false, 'error' => 'too_fast'], $r['body']);
        // Không có started_at (trình duyệt tắt JavaScript) thì vẫn nhận.
        $post = $this->post();
        unset($post['started_at']);
        self::assertSame(200, $this->handler()->handle($post, $this->server(), $this->now)['status']);
    }

    public function testFivePerHourPerIp(): void
    {
        $h = $this->handler();
        for ($i = 0; $i < 5; $i++) {
            self::assertSame(200, $h->handle($this->post(), $this->server(), $this->now)['status']);
        }
        self::assertSame(429, $h->handle($this->post(), $this->server(), $this->now)['status']);
        // IP khác vẫn gửi được; 1 giờ sau IP cũ gửi lại được.
        self::assertSame(200, $h->handle($this->post(), $this->server(['REMOTE_ADDR' => '5.6.7.8']), $this->now)['status']);
        self::assertSame(200, $h->handle($this->post(), $this->server(), $this->now->modify('+61 minutes'))['status']);
        // IP không lưu dạng thô.
        self::assertNotContains('1.2.3.4', array_column($this->store->attempts, 0));
    }

    public function testKeepsOnlyFieldsOfChosenService(): void
    {
        // Form tắt JavaScript gửi cả ô vận tải bị ẩn.
        $post = $this->post([
            'tr' => ['FCL'], 'fcl_from' => 'Hanoi', 'lcl_vol' => '6', 'need' => 'hidden text', 'cargo' => ['Other'],
        ]);
        $this->handler()->handle($post, $this->server(), $this->now);
        $lead = $this->store->leads['WX-2026-0001'];
        foreach (['tr', 'fcl_from', 'lcl_vol', 'need', 'cargo'] as $k) {
            self::assertArrayNotHasKey($k, $lead);
        }
        self::assertSame('200', $lead['wh_qty']);

        $both = $this->post([
            'service' => 'all-in-one', 'tr' => ['FCL'], 'fcl_from' => 'Ho Chi Minh City', 'fcl_to' => 'Hanoi',
            'fcl_size' => '40ft', 'fcl_qty' => '', 'lcl_vol' => '6', 'tr_start' => 'This month',
            'tr_volume' => 'Not sure yet', 'need' => 'Electronics every week', 'cargo' => ['Dry food or F&B'],
            'cargo_other' => 'x', 'special' => [],
        ]);
        $r = $this->handler()->handle($both, $this->server(['REMOTE_ADDR' => '9.9.9.9']), $this->now);
        self::assertSame(200, $r['status'], json_encode($r['body']));
        $lead = $this->store->leads['WX-2026-0002'];
        self::assertSame('Hanoi', $lead['fcl_to']);
        self::assertArrayNotHasKey('lcl_vol', $lead);
        self::assertArrayNotHasKey('wh_cargo', $lead);
        self::assertArrayNotHasKey('cargo_other', $lead);
        self::assertSame('200', $lead['wh_qty']);

        // SPEC R18 mục 11: Kho + vận tải giữ phần kho và phần vận tải như All in one.
        $whTr = array_merge($both, ['service' => 'warehouse-transport']);
        $r = $this->handler()->handle($whTr, $this->server(['REMOTE_ADDR' => '9.9.9.8']), $this->now);
        self::assertSame(200, $r['status'], json_encode($r['body']));
        $lead = $this->store->leads['WX-2026-0003'];
        self::assertSame('warehouse-transport', $lead['service']);
        self::assertSame('Hanoi', $lead['fcl_to']);
        self::assertSame('200', $lead['wh_qty']);
        self::assertArrayNotHasKey('wh_cargo', $lead);
    }

    /** SPEC R18 mục 9b (Nhi thêm 20/12/2026): trọn gói hỏi thêm hải quan và kéo container từ cảng. */
    public function testAllInOneCustomsAndHaulage(): void
    {
        $aio = $this->post([
            'service' => 'all-in-one', 'tr' => ['FCL'], 'fcl_from' => 'Ho Chi Minh City', 'fcl_to' => 'Hanoi',
            'fcl_size' => '40ft', 'tr_start' => 'This month', 'tr_volume' => 'Not sure yet',
            'need' => 'Electronics every week', 'cargo' => ['Dry food or F&B'], 'special' => [],
        ]);

        $this->handler()->handle(
            $aio + ['aio_customs' => 'yes', 'aio_haulage' => 'yes', 'aio_port' => 'Cái Mép – Thị Vải'],
            $this->server(),
            $this->now,
        );
        $lead = $this->store->leads['WX-2026-0001'];
        self::assertSame('yes', $lead['aio_customs']);
        self::assertSame('yes', $lead['aio_haulage']);
        self::assertSame('Cái Mép – Thị Vải', $lead['aio_port']);
        self::assertSame('yes', $this->forwarder->sent[0]['aio_haulage']);

        // Client cũ không gửi các ô mới: mặc định rỗng (không cần).
        $this->handler()->handle($aio, $this->server(['REMOTE_ADDR' => '9.9.9.1']), $this->now);
        $lead = $this->store->leads['WX-2026-0002'];
        self::assertSame('', $lead['aio_customs']);
        self::assertSame('', $lead['aio_haulage']);
        self::assertSame('', $lead['aio_port']);

        // Bỏ tick kéo container nhưng ô cảng (đang ẩn) vẫn gửi giá trị: không lưu cảng.
        $this->handler()->handle($aio + ['aio_port' => 'Cát Lái'], $this->server(['REMOTE_ADDR' => '9.9.9.2']), $this->now);
        self::assertSame('', $this->store->leads['WX-2026-0003']['aio_port']);

        // Cảng ngoài danh sách: báo lỗi ô aio_port.
        $r = $this->handler()->handle(
            $aio + ['aio_haulage' => 'yes', 'aio_port' => 'Vung Tau'],
            $this->server(['REMOTE_ADDR' => '9.9.9.3']),
            $this->now,
        );
        self::assertSame(422, $r['status']);
        self::assertSame(['aio_port'], $r['body']['fields']);

        // Dịch vụ khác: không lưu các ô này.
        $this->handler()->handle(
            $this->post(['aio_customs' => 'yes', 'aio_haulage' => 'yes', 'aio_port' => 'Cát Lái']),
            $this->server(['REMOTE_ADDR' => '9.9.9.4']),
            $this->now,
        );
        $lead = $this->store->leads['WX-2026-0004'];
        foreach (['aio_customs', 'aio_haulage', 'aio_port'] as $k) {
            self::assertArrayNotHasKey($k, $lead);
        }
    }

    public function testStoresLanguageOfTheForm(): void
    {
        // SPEC R14 mục 6: lead ghi trang khách gửi là tiếng Anh hay tiếng Việt; giá trị lạ là en.
        $this->handler()->handle($this->post(['lang' => 'vi']), $this->server(), $this->now);
        self::assertSame('vi', $this->store->leads['WX-2026-0001']['lang']);
        self::assertSame('vi', $this->forwarder->sent[0]['lang']);

        $this->handler()->handle($this->post(['lang' => 'fr']), $this->server(['REMOTE_ADDR' => '7.7.7.7']), $this->now);
        self::assertSame('en', $this->store->leads['WX-2026-0002']['lang']);

        $this->handler()->handle($this->post(), $this->server(['REMOTE_ADDR' => '8.8.8.8']), $this->now);
        self::assertSame('en', $this->store->leads['WX-2026-0003']['lang']);
    }

    public function testRedirectFollowsLanguage(): void
    {
        // Không có JavaScript: chuyển về trang đã gửi / lỗi cùng ngôn ngữ với form.
        self::assertSame('/en/quote/sent/', LeadHandler::redirectPath(true, []));
        self::assertSame('/en/quote/error/', LeadHandler::redirectPath(false, ['lang' => 'en']));
        self::assertSame('/bao-gia/da-gui/', LeadHandler::redirectPath(true, ['lang' => 'vi']));
        self::assertSame('/bao-gia/loi/', LeadHandler::redirectPath(false, ['lang' => 'vi']));
        self::assertSame('/en/quote/sent/', LeadHandler::redirectPath(true, ['lang' => ['vi']]));
    }

    public function testKeepsFoundViaOnlyFromList(): void
    {
        // SPEC R10, mục 5: ô không bắt buộc; giá trị ngoài danh sách lưu rỗng, không báo lỗi.
        $r = $this->handler()->handle(
            $this->post(['found_via' => 'ChatGPT or another AI assistant']),
            $this->server(),
            $this->now,
        );
        self::assertSame(200, $r['status']);
        self::assertSame('ChatGPT or another AI assistant', $this->store->leads['WX-2026-0001']['found_via']);
        self::assertSame('website /quote/', $this->store->leads['WX-2026-0001']['source']);

        $r = $this->handler()->handle(
            $this->post(['found_via' => '<script>']),
            $this->server(['REMOTE_ADDR' => '5.5.5.5']),
            $this->now,
        );
        self::assertSame(200, $r['status']);
        self::assertSame('', $this->store->leads['WX-2026-0002']['found_via']);

        $this->handler()->handle($this->post(), $this->server(['REMOTE_ADDR' => '6.6.6.6']), $this->now);
        self::assertSame('', $this->store->leads['WX-2026-0003']['found_via']);
    }

    public function testStoresLeadSource(): void
    {
        // SPEC R12 Đợt 1: ô nguồn không bắt buộc; giá trị lạ lưu rỗng, không báo lỗi.
        $r = $this->handler()->handle(
            $this->post([
                'utm_source' => 'linkedin', 'utm_medium' => 'social', 'utm_campaign' => 'tet-2027',
                'landing_page' => '/warehouse/?a=1', 'referrer_host' => 'ChatGPT.com',
            ]),
            $this->server(),
            $this->now,
        );
        self::assertSame(200, $r['status']);
        $lead = $this->store->leads['WX-2026-0001'];
        self::assertSame('linkedin', $lead['utm_source']);
        self::assertSame('social', $lead['utm_medium']);
        self::assertSame('tet-2027', $lead['utm_campaign']);
        self::assertSame('/warehouse/', $lead['landing_page']);
        self::assertSame('chatgpt.com', $lead['referrer_host']);
        self::assertSame('linkedin', $this->forwarder->sent[0]['utm_source']);

        $r = $this->handler()->handle(
            $this->post(['utm_source' => '<script>', 'landing_page' => 'https://evil.example/']),
            $this->server(['REMOTE_ADDR' => '7.7.7.7']),
            $this->now,
        );
        self::assertSame(200, $r['status']);
        $lead = $this->store->leads['WX-2026-0002'];
        self::assertSame('', $lead['utm_source']);
        self::assertSame('', $lead['landing_page']);

        // Không gửi ô nào (tắt JavaScript): vẫn nhận, các ô rỗng.
        $this->handler()->handle($this->post(), $this->server(['REMOTE_ADDR' => '8.8.8.8']), $this->now);
        self::assertSame('', $this->store->leads['WX-2026-0003']['referrer_host']);
    }

    // SPEC R18 mục 10: có khóa bí mật thì bắt buộc mã Turnstile đúng.
    public function testCaptchaRequiredWhenSecretConfigured(): void
    {
        $http = new FakeSiteverify('{"success":false}');
        $h = $this->handler(null, new TurnstileVerifier('0x-secret', $http));

        $missing = $h->handle($this->post(), $this->server(), $this->now);
        self::assertSame(400, $missing['status']);
        self::assertSame(['ok' => false, 'error' => 'captcha'], $missing['body']);

        $wrong = $h->handle($this->post(['cf-turnstile-response' => 'bad']), $this->server(), $this->now);
        self::assertSame(400, $wrong['status']);
        self::assertSame('1.2.3.4', $http->calls[0][1]['remoteip']);
        self::assertSame([], $this->store->leads);
        self::assertSame([], $this->forwarder->sent);
    }

    public function testValidCaptchaIsAcceptedAndNotStored(): void
    {
        $h = $this->handler(null, new TurnstileVerifier('0x-secret', new FakeSiteverify('{"success":true}')));
        $r = $h->handle($this->post(['cf-turnstile-response' => 'tok']), $this->server(), $this->now);

        self::assertSame(200, $r['status']);
        self::assertArrayNotHasKey('cf-turnstile-response', $this->store->leads['WX-2026-0001']);
    }

    public function testNoSecretSkipsCaptcha(): void
    {
        $http = new FakeSiteverify('{"success":false}');
        $r = $this->handler(null, new TurnstileVerifier('', $http))->handle($this->post(), $this->server(), $this->now);
        self::assertSame(200, $r['status']);
        self::assertSame([], $http->calls);
    }

    public function testHoneypotAndTooFastStillApplyWithCaptcha(): void
    {
        $http = new FakeSiteverify('{"success":true}');
        $h = $this->handler(null, new TurnstileVerifier('0x-secret', $http));
        $trap = $h->handle($this->post(['website' => 'x', 'cf-turnstile-response' => 'tok']), $this->server(), $this->now);
        self::assertSame(['ok' => true, 'ref' => null], $trap['body']);
        $fast = $this->post(['cf-turnstile-response' => 'tok', 'started_at' => (string) ((int) $this->now->format('Uv') - 500)]);
        self::assertSame('too_fast', $h->handle($fast, $this->server(), $this->now)['body']['error']);
        // Bẫy chặn trước, không tốn lượt gọi Cloudflare.
        self::assertSame([], $http->calls);
        self::assertSame([], $this->store->leads);
    }

    public function testMailsInfoAboutNewLead(): void
    {
        $mailer = new RecordingMailer();
        $f = new FakeForwarder(true, false, '400,000');
        $url = 'https://script.google.com/macros/s/x/exec';
        $r = $this->handler($f, null, $mailer, 'staging', $url)->handle($this->post(), $this->server(), $this->now);

        self::assertSame(['ok' => true, 'ref' => 'WX-2026-0001'], $r['body']);
        self::assertCount(1, $mailer->sent);
        $m = $mailer->sent[0];
        self::assertSame('info@wingx-logistics.vn', $m['to']);
        self::assertSame('[STAGING] [New lead] WX-2026-0001 · B Trading', $m['subject']);
        // Bấm Trả lời là trả lời thẳng cho khách.
        self::assertSame('b@btrading.vn', $m['replyTo']);
        self::assertStringContainsString('Estimate: 400,000 VND/month, excl. VAT', $m['text']);
        self::assertStringContainsString('Mở dashboard duyệt báo giá: ' . $url, $m['text']);
    }

    public function testProductionSubjectHasNoTag(): void
    {
        $mailer = new RecordingMailer();
        $this->handler(null, null, $mailer, 'production')->handle($this->post(), $this->server(), $this->now);
        self::assertSame('[New lead] WX-2026-0001 · B Trading', $mailer->sent[0]['subject']);
        self::assertStringNotContainsString('Mở dashboard', $mailer->sent[0]['html']);
    }

    public function testMailWithoutAppsScriptHasNoEstimate(): void
    {
        $mailer = new RecordingMailer();
        $this->handler(new FakeForwarder(false, false, '400,000'), null, $mailer)->handle($this->post(), $this->server(), $this->now);
        self::assertCount(1, $mailer->sent);
        self::assertStringNotContainsString('Estimate', $mailer->sent[0]['text']);
    }

    public function testMailFailureDoesNotFailLead(): void
    {
        foreach ([new RecordingMailer(false), new RecordingMailer(true, true)] as $mailer) {
            $this->store = new MemoryStore();
            $r = $this->handler(null, null, $mailer)->handle($this->post(), $this->server(), $this->now);
            self::assertSame(200, $r['status']);
            self::assertSame(['ok' => true, 'ref' => 'WX-2026-0001'], $r['body']);
            self::assertCount(1, $this->store->leads);
        }
    }

    public function testNoMailForRejectedOrTrappedLead(): void
    {
        $mailer = new RecordingMailer();
        $h = $this->handler(null, null, $mailer);
        $h->handle($this->post(['name' => '']), $this->server(), $this->now);
        $h->handle($this->post(['website' => 'x']), $this->server(), $this->now);
        self::assertSame([], $mailer->sent);
    }
}
