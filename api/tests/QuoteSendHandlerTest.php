<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\Mailer;
use Wingx\QuoteSendHandler;
use Wingx\QuoteSendStore;

final class MemorySendStore implements QuoteSendStore
{
    /** @var list<array<string, string>> */
    public array $sends = [];

    /** @param array<string, string> $leads */
    public function __construct(private readonly array $leads)
    {
    }

    public function leadEmail(string $ref): ?string
    {
        return $this->leads[$ref] ?? null;
    }

    public function sendCount(string $ref): int
    {
        return count(array_filter($this->sends, static fn ($s) => $s['ref'] === $ref));
    }

    public function recordSend(string $ref, string $to, string $by, string $subject, string $text, string $html, \DateTimeImmutable $now): void
    {
        $this->sends[] = compact('ref', 'to', 'by', 'subject');
    }
}

final class FakeMailer implements Mailer
{
    /** @var list<array{string, string}> */
    public array $sent = [];

    public function __construct(private readonly bool $ok = true)
    {
    }

    public function send(string $to, string $subject, string $text, string $html, ?string $replyTo = null): bool
    {
        $this->sent[] = [$to, $subject];
        return $this->ok;
    }
}

final class QuoteSendHandlerTest extends TestCase
{
    private const REQ = [
        'secret' => 's3cret',
        'ref' => 'WX-2026-0004',
        'subject' => 'Your WingX Logistics warehouse quote, WX-2026-0004',
        'text' => 'Hi B',
        'html' => '<p>Hi B</p>',
        'sent_by' => 'sales@wingx-logistics.vn',
    ];

    private function make(string $env = 'production', bool $mailOk = true): array
    {
        $store = new MemorySendStore(['WX-2026-0004' => 'b@btrading.vn']);
        $mailer = new FakeMailer($mailOk);
        $h = new QuoteSendHandler($store, $mailer, 's3cret', $env, 'info@wingx-logistics.vn');
        return [$h, $store, $mailer];
    }

    private function now(): \DateTimeImmutable
    {
        return new \DateTimeImmutable('2026-12-18 04:00:00');
    }

    public function testSendsToLeadEmailAndRecords(): void
    {
        [$h, $store, $mailer] = $this->make();
        $r = $h->handle('POST', self::REQ + ['to' => 'attacker@evil.test'], $this->now());
        self::assertSame(200, $r['status']);
        self::assertSame([['b@btrading.vn', self::REQ['subject']]], $mailer->sent);
        self::assertSame('sales@wingx-logistics.vn', $store->sends[0]['by']);
    }

    public function testStagingGoesToInternalWithPrefix(): void
    {
        [$h, , $mailer] = $this->make('staging');
        $r = $h->handle('POST', self::REQ, $this->now());
        self::assertSame(200, $r['status']);
        self::assertSame('info@wingx-logistics.vn', $mailer->sent[0][0]);
        self::assertStringStartsWith('[STAGING] ', $mailer->sent[0][1]);
    }

    public function testWrongSecretMethodOrInput(): void
    {
        [$h, , $mailer] = $this->make();
        self::assertSame(403, $h->handle('POST', ['secret' => 'x'] + self::REQ, $this->now())['status']);
        self::assertSame(405, $h->handle('GET', self::REQ, $this->now())['status']);
        self::assertSame(422, $h->handle('POST', ['subject' => "a\r\nBcc: x@y.z"] + self::REQ, $this->now())['status']);
        self::assertSame(422, $h->handle('POST', ['sent_by' => 'nope'] + self::REQ, $this->now())['status']);
        self::assertSame(404, $h->handle('POST', ['ref' => 'WX-2026-9999'] + self::REQ, $this->now())['status']);
        self::assertSame([], $mailer->sent);
    }

    public function testEmptyConfiguredSecretRejectsAll(): void
    {
        $h = new QuoteSendHandler(new MemorySendStore([]), new FakeMailer(), '', 'production', 'info@wingx-logistics.vn');
        self::assertSame(403, $h->handle('POST', ['secret' => ''] + self::REQ, $this->now())['status']);
    }

    public function testSecondSendNeedsResend(): void
    {
        [$h, $store] = $this->make();
        $h->handle('POST', self::REQ, $this->now());
        self::assertSame(409, $h->handle('POST', self::REQ, $this->now())['status']);
        self::assertSame(200, $h->handle('POST', ['resend' => true] + self::REQ, $this->now())['status']);
        self::assertCount(2, $store->sends);
    }

    public function testMailFailureIsNotRecorded(): void
    {
        [$h, $store] = $this->make('production', false);
        self::assertSame(502, $h->handle('POST', self::REQ, $this->now())['status']);
        self::assertSame([], $store->sends);
    }
}
