<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\SmtpConnection;
use Wingx\SmtpMailer;

/** Máy chủ SMTP giả: trả lời theo kịch bản, ghi lại mọi dòng client gửi. */
final class FakeSmtp implements SmtpConnection
{
    /** @var list<string> */
    public array $sent = [];
    public bool $closed = false;

    /** @param list<string> $replies */
    public function __construct(private array $replies)
    {
    }

    public function readReply(): string
    {
        return array_shift($this->replies) ?? '';
    }

    public function write(string $data): void
    {
        $this->sent[] = $data;
    }

    public function close(): void
    {
        $this->closed = true;
    }
}

final class SmtpMailerTest extends TestCase
{
    private const OK = ['220 mail ready', "250-mail\r\n250 AUTH LOGIN PLAIN", '334 VXNlcm5hbWU6', '334 UGFzc3dvcmQ6', '235 ok', '250 ok', '250 ok', '354 go', '250 queued', '221 bye'];

    private function mailer(FakeSmtp $fake, string $pass = 'p@ss'): SmtpMailer
    {
        return new SmtpMailer(static fn () => $fake, 'info@wingx-logistics.vn', $pass, 'info@wingx-logistics.vn', 'WingX Logistics');
    }

    public function testSendsFullConversation(): void
    {
        $fake = new FakeSmtp(self::OK);
        self::assertTrue($this->mailer($fake)->send('b@btrading.vn', 'Báo giá WX-2026-0004', "Hi B\n.\nbye", '<p>Hi B</p>'));
        $cmds = array_map(static fn ($l) => strtok($l, "\r"), $fake->sent);
        self::assertSame('EHLO wingx-logistics.vn', $cmds[0]);
        self::assertSame('AUTH LOGIN', $cmds[1]);
        self::assertSame(base64_encode('info@wingx-logistics.vn'), $cmds[2]);
        self::assertSame(base64_encode('p@ss'), $cmds[3]);
        self::assertSame('MAIL FROM:<info@wingx-logistics.vn>', $cmds[4]);
        self::assertSame('RCPT TO:<b@btrading.vn>', $cmds[5]);
        self::assertSame('DATA', $cmds[6]);
        $data = $fake->sent[7];
        self::assertStringContainsString("To: b@btrading.vn\r\n", $data);
        self::assertStringContainsString('Subject: =?UTF-8?B?', $data);
        self::assertStringContainsString('Content-Type: multipart/alternative;', $data);
        self::assertStringContainsString("Message-ID: <", $data);
        self::assertStringEndsWith("\r\n.\r\n", $data);
        self::assertStringContainsString(base64_encode('<p>Hi B</p>'), $data);
        self::assertSame('QUIT', $cmds[8]);
        self::assertTrue($fake->closed);
    }

    public function testRejectedLoginFails(): void
    {
        $fake = new FakeSmtp(['220 ready', '250 ok', '334 a', '334 b', '535 bad credentials']);
        self::assertFalse($this->mailer($fake)->send('b@btrading.vn', 'S', 't', 'h'));
        self::assertNotContains('DATA', array_map(static fn ($l) => strtok($l, "\r"), $fake->sent));
        self::assertTrue($fake->closed);
    }

    public function testRejectedRecipientFails(): void
    {
        $replies = self::OK;
        $replies[6] = '550 no such user';
        self::assertFalse($this->mailer(new FakeSmtp($replies))->send('x@nowhere.test', 'S', 't', 'h'));
    }

    public function testEmptyPasswordNeverConnects(): void
    {
        $connected = false;
        $m = new SmtpMailer(static function () use (&$connected) {
            $connected = true;
            return new FakeSmtp([]);
        }, 'info@wingx-logistics.vn', '', 'info@wingx-logistics.vn', 'WingX');
        self::assertFalse($m->send('b@btrading.vn', 'S', 't', 'h'));
        self::assertFalse($connected);
    }

    public function testReplyToDefaultsToSender(): void
    {
        $fake = new FakeSmtp(self::OK);
        self::assertTrue($this->mailer($fake)->send('b@btrading.vn', 'S', 't', 'h'));
        self::assertStringContainsString("Reply-To: info@wingx-logistics.vn\r\n", $fake->sent[7]);
    }

    public function testReplyToCustomer(): void
    {
        $fake = new FakeSmtp(self::OK);
        self::assertTrue($this->mailer($fake)->send('info@wingx-logistics.vn', 'S', 't', 'h', 'a@example.com'));
        self::assertStringContainsString("Reply-To: a@example.com\r\n", $fake->sent[7]);
        self::assertStringNotContainsString('Reply-To: info@', $fake->sent[7]);
    }

    public function testReplyToStripsLineBreaks(): void
    {
        // Ô email đã được kiểm tra trước, nhưng vẫn bỏ CR/LF để không chèn được header.
        $fake = new FakeSmtp(self::OK);
        self::assertTrue($this->mailer($fake)->send('info@wingx-logistics.vn', 'S', 't', 'h', "a@example.com\r\nBcc: x@y.z"));
        $headers = explode("\r\n\r\n", $fake->sent[7], 2)[0];
        self::assertStringNotContainsString("\r\nBcc:", $headers);
        self::assertStringContainsString("Reply-To: info@wingx-logistics.vn\r\n", $headers);
    }

    public function testReplyToInvalidFallsBackToSender(): void
    {
        $fake = new FakeSmtp(self::OK);
        self::assertTrue($this->mailer($fake)->send('info@wingx-logistics.vn', 'S', 't', 'h', 'not an email'));
        self::assertStringContainsString("Reply-To: info@wingx-logistics.vn\r\n", $fake->sent[7]);
    }

    public function testNoHeaderInjection(): void
    {
        $fake = new FakeSmtp(self::OK);
        self::assertFalse($this->mailer($fake)->send("b@b.vn\r\nBcc: x@y.z", 'S', 't', 'h'));
        self::assertSame([], $fake->sent);
    }
}
