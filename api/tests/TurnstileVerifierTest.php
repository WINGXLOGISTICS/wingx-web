<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;
use Wingx\TurnstileVerifier;

/** Thay cURL: ghi lại lần gọi, trả câu trả lời dựng sẵn (không gọi mạng). */
final class FakeSiteverify
{
    /** @var list<array{string, array<string, string>}> */
    public array $calls = [];

    public function __construct(private readonly ?string $reply, private readonly bool $throw = false)
    {
    }

    /** @param array<string, string> $fields */
    public function __invoke(string $url, array $fields): ?string
    {
        $this->calls[] = [$url, $fields];
        if ($this->throw) {
            throw new \RuntimeException('timeout');
        }
        return $this->reply;
    }
}

final class TurnstileVerifierTest extends TestCase
{
    public function testWithoutSecretSkipsAndNeverCallsCloudflare(): void
    {
        $http = new FakeSiteverify('{"success":false}');
        $v = new TurnstileVerifier('', $http);

        self::assertFalse($v->enabled());
        self::assertTrue($v->check([], ['REMOTE_ADDR' => '1.2.3.4']));
        self::assertTrue($v->verify(null, ''));
        self::assertSame([], $http->calls);
    }

    public function testSendsSecretTokenAndIpToSiteverify(): void
    {
        $http = new FakeSiteverify('{"success":true,"hostname":"wingx-logistics.vn"}');
        $v = new TurnstileVerifier('0x-secret', $http);

        self::assertTrue($v->enabled());
        self::assertTrue($v->check(['cf-turnstile-response' => 'tok-123'], ['REMOTE_ADDR' => '1.2.3.4']));
        self::assertSame(
            [[TurnstileVerifier::URL, ['secret' => '0x-secret', 'response' => 'tok-123', 'remoteip' => '1.2.3.4']]],
            $http->calls,
        );
        self::assertSame('https://challenges.cloudflare.com/turnstile/v0/siteverify', TurnstileVerifier::URL);
    }

    public function testMissingOrOddTokenIsRejectedWithoutCallingCloudflare(): void
    {
        $http = new FakeSiteverify('{"success":true}');
        $v = new TurnstileVerifier('0x-secret', $http);

        self::assertFalse($v->check([], ['REMOTE_ADDR' => '1.2.3.4']));
        self::assertFalse($v->check(['cf-turnstile-response' => ''], []));
        self::assertFalse($v->check(['cf-turnstile-response' => ['a']], []));
        self::assertFalse($v->check(['cf-turnstile-response' => str_repeat('a', 2049)], []));
        self::assertSame([], $http->calls);
    }

    public function testInvalidTokenIsRejected(): void
    {
        $v = new TurnstileVerifier('0x-secret', new FakeSiteverify('{"success":false,"error-codes":["invalid-input-response"]}'));
        self::assertFalse($v->check(['cf-turnstile-response' => 'used'], ['REMOTE_ADDR' => '1.2.3.4']));
    }

    public function testCloudflareDownOrGarbageIsRejected(): void
    {
        $post = ['cf-turnstile-response' => 'tok'];
        self::assertFalse((new TurnstileVerifier('s', new FakeSiteverify(null)))->check($post, []));
        self::assertFalse((new TurnstileVerifier('s', new FakeSiteverify('<html>')))->check($post, []));
        self::assertFalse((new TurnstileVerifier('s', new FakeSiteverify('{"success":"yes"}')))->check($post, []));
        self::assertFalse((new TurnstileVerifier('s', new FakeSiteverify(null, true)))->check($post, []));
    }

    public function testNoIpMeansNoRemoteipField(): void
    {
        $http = new FakeSiteverify('{"success":true}');
        (new TurnstileVerifier('s', $http))->check(['cf-turnstile-response' => 'tok'], []);
        self::assertSame(['secret' => 's', 'response' => 'tok'], $http->calls[0][1]);
    }
}
