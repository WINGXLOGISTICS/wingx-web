<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\ContactHandler;
use Wingx\ContactRules;
use Wingx\ContactStore;
use Wingx\Mailer;
use Wingx\TurnstileVerifier;

final class MemoryContactStore implements ContactStore
{
    /** @var list<array{string, \DateTimeImmutable}> */
    public array $attempts = [];
    /** @var array<string, array<string, mixed>> */
    public array $rows = [];
    /** @var list<string> */
    public array $topics = [];

    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int
    {
        $this->attempts[] = [$ipHash, $now];
        return count(array_filter($this->attempts, static fn ($a) => $a[0] === $ipHash && $a[1] > $since));
    }

    public function insert(string $topic, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string
    {
        $ref = sprintf('LH-2612-%04d', count($this->rows) + 1);
        $this->rows[$ref] = $payload;
        $this->topics[] = $topic;
        return $ref;
    }
}

/** Ghi lại cả nội dung thư để kiểm tra chữ. */
final class RecordingMailer implements Mailer
{
    /** @var list<array{to: string, subject: string, text: string, html: string, replyTo: ?string}> */
    public array $sent = [];

    public function __construct(private readonly bool $ok = true, private readonly bool $throw = false)
    {
    }

    public function send(string $to, string $subject, string $text, string $html, ?string $replyTo = null): bool
    {
        if ($this->throw) {
            throw new \RuntimeException('smtp down');
        }
        $this->sent[] = ['to' => $to, 'subject' => $subject, 'text' => $text, 'html' => $html, 'replyTo' => $replyTo];
        return $this->ok;
    }
}

/** SPEC R18 mục 3 và 10: form "Cần hỗ trợ?" ở trang Liên hệ, gửi tới api/contact.php. */
final class ContactHandlerTest extends TestCase
{
    private const ORIGIN = 'https://staging.wingx-logistics.vn';
    private const INFO = 'info@wingx-logistics.vn';

    private MemoryContactStore $store;
    private RecordingMailer $mailer;
    private \DateTimeImmutable $now;

    protected function setUp(): void
    {
        $this->store = new MemoryContactStore();
        $this->mailer = new RecordingMailer();
        $this->now = new \DateTimeImmutable('2026-12-20T02:12:00Z');
    }

    private function handler(string $env = 'staging', ?TurnstileVerifier $captcha = null, ?Mailer $mailer = null): ContactHandler
    {
        return new ContactHandler(
            ContactRules::fromFile(__DIR__ . '/../../packages/contact/contact.json'),
            $this->store,
            $mailer ?? $this->mailer,
            self::INFO,
            self::ORIGIN,
            'salt',
            $env,
            $captcha,
        );
    }

    /** @return array<string, string> */
    private static function post(array $over = []): array
    {
        return $over + [
            'name' => ' Nguyễn Văn A ', 'company' => 'Công ty ABC', 'email' => 'a@example.com',
            'phone' => '0903 456 218', 'topic' => 'order-support', 'message' => "Đơn WX-123 chưa giao.\nNhờ kiểm tra giúp.",
            'lang' => 'vi', 'website' => '', 'started_at' => '',
        ];
    }

    /** @return array<string, string> */
    private static function server(array $over = []): array
    {
        return $over + ['REQUEST_METHOD' => 'POST', 'HTTP_ORIGIN' => self::ORIGIN, 'REMOTE_ADDR' => '1.2.3.4', 'HTTP_USER_AGENT' => 'ua'];
    }

    public function testValidMessageIsStoredAndMailed(): void
    {
        $r = $this->handler()->handle(self::post(), self::server(), $this->now);

        self::assertSame(200, $r['status']);
        self::assertSame(['ok' => true, 'ref' => 'LH-2612-0001'], $r['body']);
        $row = $this->store->rows['LH-2612-0001'];
        self::assertSame('Nguyễn Văn A', $row['name']);
        self::assertSame('Công ty ABC', $row['company']);
        self::assertSame('0903 456 218', $row['phone']);
        self::assertSame("Đơn WX-123 chưa giao.\nNhờ kiểm tra giúp.", $row['message']);
        self::assertSame('vi', $row['lang']);
        self::assertSame('staging', $row['env']);
        self::assertSame('2026-12-20T09:12:00+07:00', $row['created_at']);
        self::assertSame(['order-support'], $this->store->topics);
        // Ô bẫy, thời điểm mở form, mã captcha không được lưu.
        self::assertArrayNotHasKey('website', $row);
        self::assertArrayNotHasKey('started_at', $row);
        self::assertArrayNotHasKey('cf-turnstile-response', $row);
    }

    public function testMissingFieldsAreRejected(): void
    {
        $r = $this->handler()->handle(self::post(['name' => '', 'message' => ' ', 'topic' => '']), self::server(), $this->now);

        self::assertSame(422, $r['status']);
        self::assertSame(['ok' => false, 'error' => 'invalid', 'fields' => ['name', 'topic', 'message']], $r['body']);
        self::assertSame([], $this->store->rows);
        self::assertSame([], $this->mailer->sent);
    }

    public function testBadEmailIsRejected(): void
    {
        $r = $this->handler()->handle(self::post(['email' => 'a@example']), self::server(), $this->now);
        self::assertSame(['email'], $r['body']['fields']);
        self::assertSame([], $this->mailer->sent);
    }

    public function testOptionalFieldsMayBeEmpty(): void
    {
        $r = $this->handler()->handle(self::post(['company' => '', 'phone' => '']), self::server(), $this->now);
        self::assertSame(200, $r['status']);
        self::assertSame('', $this->store->rows['LH-2612-0001']['company']);
    }

    public function testMethodAndOrigin(): void
    {
        self::assertSame(405, $this->handler()->handle(self::post(), self::server(['REQUEST_METHOD' => 'GET']), $this->now)['status']);
        self::assertSame(403, $this->handler()->handle(self::post(), self::server(['HTTP_ORIGIN' => 'https://evil.example']), $this->now)['status']);
        $ref = self::server(['HTTP_REFERER' => self::ORIGIN . '/lien-he/']);
        unset($ref['HTTP_ORIGIN']);
        self::assertSame(200, $this->handler()->handle(self::post(), $ref, $this->now)['status']);
    }

    public function testRateLimitPerIp(): void
    {
        $h = $this->handler();
        for ($i = 0; $i < ContactHandler::MAX_PER_HOUR; $i++) {
            self::assertSame(200, $h->handle(self::post(), self::server(), $this->now)['status']);
        }
        self::assertSame(['ok' => false, 'error' => 'rate'], $h->handle(self::post(), self::server(), $this->now)['body']);
        self::assertSame(200, $h->handle(self::post(), self::server(['REMOTE_ADDR' => '5.6.7.8']), $this->now)['status']);
        // IP băm khác khóa với form báo giá và ứng tuyển, nên ba form đếm riêng trong lead_attempts.
        self::assertNotSame(hash_hmac('sha256', '1.2.3.4', 'salt'), $this->store->attempts[0][0]);
    }

    public function testHoneypotLooksAcceptedButDropsMessage(): void
    {
        $r = $this->handler()->handle(self::post(['website' => 'http://spam']), self::server(), $this->now);
        self::assertSame(['ok' => true, 'ref' => null], $r['body']);
        self::assertSame([], $this->store->rows);
        self::assertSame([], $this->mailer->sent);
    }

    public function testTooFast(): void
    {
        $started = (string) ((int) $this->now->format('Uv') - 1000);
        $r = $this->handler()->handle(self::post(['started_at' => $started]), self::server(), $this->now);
        self::assertSame(['ok' => false, 'error' => 'too_fast'], $r['body']);
    }

    // SPEC R18 mục 10: có khóa bí mật thì bắt buộc mã Turnstile đúng.
    public function testCaptchaFailIsRejected(): void
    {
        $http = new FakeSiteverify('{"success":false}');
        $h = $this->handler('staging', new TurnstileVerifier('0x-secret', $http));

        $missing = $h->handle(self::post(), self::server(), $this->now);
        self::assertSame(400, $missing['status']);
        self::assertSame(['ok' => false, 'error' => 'captcha'], $missing['body']);
        $wrong = $h->handle(self::post(['cf-turnstile-response' => 'bad']), self::server(), $this->now);
        self::assertSame('captcha', $wrong['body']['error']);
        self::assertSame('bad', $http->calls[0][1]['response']);
        self::assertSame([], $this->store->rows);
        self::assertSame([], $this->mailer->sent);
    }

    public function testCaptchaPass(): void
    {
        $h = $this->handler('staging', new TurnstileVerifier('0x-secret', new FakeSiteverify('{"success":true}')));
        $r = $h->handle(self::post(['cf-turnstile-response' => 'tok']), self::server(), $this->now);
        self::assertSame(200, $r['status']);
    }

    public function testHoneypotCheckedBeforeCaptcha(): void
    {
        $http = new FakeSiteverify('{"success":true}');
        $this->handler('staging', new TurnstileVerifier('0x-secret', $http))
            ->handle(self::post(['website' => 'x', 'cf-turnstile-response' => 'tok']), self::server(), $this->now);
        self::assertSame([], $http->calls);
    }

    public function testStagingSendsBothMailsToInfoWithTag(): void
    {
        $this->handler()->handle(self::post(), self::server(), $this->now);

        self::assertCount(2, $this->mailer->sent);
        [$internal, $ack] = $this->mailer->sent;
        self::assertSame(self::INFO, $internal['to']);
        self::assertStringStartsWith('[STAGING] ', $internal['subject']);
        self::assertStringContainsString('Order support', $internal['subject']);
        self::assertStringContainsString('Nguyễn Văn A', $internal['subject']);
        self::assertStringContainsString("Đơn WX-123 chưa giao.\nNhờ kiểm tra giúp.", $internal['text']);
        self::assertStringContainsString('a@example.com', $internal['text']);
        self::assertStringContainsString('LH-2612-0001', $internal['text']);
        // Bấm Trả lời trong hộp thư info@ là trả lời thẳng cho khách.
        self::assertSame('a@example.com', $internal['replyTo']);
        self::assertNull($ack['replyTo']);
        // Ngoài production, thư cho khách cũng về info@, không gửi tới địa chỉ khách nhập.
        self::assertSame(self::INFO, $ack['to']);
        self::assertStringStartsWith('[STAGING] ', $ack['subject']);
    }

    public function testProductionAcknowledgesCustomerInTheirLanguage(): void
    {
        $this->handler('production')->handle(self::post(), self::server(), $this->now);
        $ack = $this->mailer->sent[1];
        self::assertSame('a@example.com', $ack['to']);
        self::assertStringNotContainsString('[', $ack['subject']);
        self::assertStringContainsString('WingX sẽ liên hệ lại sớm nhất có thể', $ack['text']);
        self::assertStringContainsString('WingX sẽ liên hệ lại sớm nhất có thể', $ack['html']);
        self::assertStringContainsString('LH-2612-0001', $ack['text']);
        self::assertStringContainsString('Hỗ trợ đơn hàng', $ack['text']);
        // Không nhắc lại nội dung khách nhập: thư tự động không thành kênh gửi chữ lạ tới người khác.
        self::assertStringNotContainsString('WX-123', $ack['text'] . $ack['html']);

        $this->mailer->sent = [];
        $this->handler('production')->handle(self::post(['lang' => 'en', 'email' => 'b@example.com']), self::server(['REMOTE_ADDR' => '9.9.9.9']), $this->now);
        $en = $this->mailer->sent[1];
        self::assertSame('b@example.com', $en['to']);
        self::assertStringContainsString('WingX will get back to you as soon as possible', $en['text']);
        self::assertStringContainsString('Order support', $en['text']);
    }

    public function testMailFailureStillAcceptsMessage(): void
    {
        $r = $this->handler('staging', null, new RecordingMailer(true, true))->handle(self::post(), self::server(), $this->now);
        self::assertSame(200, $r['status']);
        self::assertArrayHasKey('LH-2612-0001', $this->store->rows);
    }

    public function testEmailHtmlIsEscaped(): void
    {
        $this->handler()->handle(self::post(['name' => '<b>A</b>', 'message' => '<script>x</script>']), self::server(), $this->now);
        foreach ($this->mailer->sent as $m) {
            self::assertStringNotContainsString('<script>', $m['html']);
            self::assertStringNotContainsString('<b>A</b>', $m['html']);
        }
    }

    public function testRedirectPathByLanguage(): void
    {
        self::assertSame('/lien-he/da-gui/', ContactHandler::redirectPath(true, ['lang' => 'vi']));
        self::assertSame('/lien-he/loi/', ContactHandler::redirectPath(false, ['lang' => 'vi']));
        self::assertSame('/en/contact/sent/', ContactHandler::redirectPath(true, ['lang' => 'en']));
        self::assertSame('/en/contact/error/', ContactHandler::redirectPath(false, []));
    }
}
