<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Wingx\QuoteRules;

/** Chạy chung bộ ca với Vitest (packages/quote/cases.json). */
final class QuoteRulesTest extends TestCase
{
    private const ROOT = __DIR__ . '/../../packages/quote/';

    /** @return iterable<string, array{array<string, mixed>, list<string>}> */
    public static function cases(): iterable
    {
        $data = json_decode((string) file_get_contents(self::ROOT . 'cases.json'), true, 16, JSON_THROW_ON_ERROR);
        foreach ($data['cases'] as $c) {
            $input = [];
            foreach ($c['use'] as $part) {
                $input = array_merge($input, $data['base'][$part]);
            }
            $input = array_merge($input, $c['set']);
            foreach ($input as $k => $v) {
                if (is_string($v) && preg_match('/^LONG(\d+)$/', $v, $m)) {
                    $input[$k] = str_repeat('x', (int) $m[1]);
                }
            }
            yield $c['name'] => [$input, $c['errors']];
        }
    }

    /** @param array<string, mixed> $input @param list<string> $errors */
    #[DataProvider('cases')]
    public function testSharedCase(array $input, array $errors): void
    {
        $rules = QuoteRules::fromFile(self::ROOT . 'options.json');
        self::assertSame($errors, $rules->validate($input));
    }

    public function testIgnoresUnselectedPart(): void
    {
        $rules = QuoteRules::fromFile(self::ROOT . 'options.json');
        $input = [
            'service' => 'warehouse', 'wh_unit' => 'm2', 'wh_qty' => '200', 'wh_months' => '6',
            'wh_cargo' => 'General cargo', 'wh_services' => 'Storage only', 'name' => 'Tran B',
            'company' => 'B Co', 'phone' => '0903456218', 'email' => 'b@b.vn', 'channel' => 'Email',
            'consent' => 'yes', 'tr' => ['Express'], 'need' => '',
        ];
        self::assertSame([], $rules->validate($input));
    }
}
