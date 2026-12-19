<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Wingx\LeadSource;
use Wingx\QuoteRules;

/** Chạy chung bộ ca với Vitest (packages/quote/source-cases.json). SPEC R12 Đợt 1. */
final class LeadSourceTest extends TestCase
{
    private const ROOT = __DIR__ . '/../../packages/quote/';

    private static function expand(mixed $v): mixed
    {
        if (is_string($v) && preg_match('#^(/?)LONG(\d+)$#', $v, $m)) {
            return $m[1] . str_repeat('x', (int) $m[2]);
        }
        return $v;
    }

    /** @return iterable<string, array{array<string, mixed>, array<string, string>}> */
    public static function cases(): iterable
    {
        $data = json_decode((string) file_get_contents(self::ROOT . 'source-cases.json'), true, 16, JSON_THROW_ON_ERROR);
        $fields = QuoteRules::fromFile(self::ROOT . 'options.json')->list('source_fields');
        foreach ($data['cases'] as $c) {
            $in = array_map(self::expand(...), $c['in']);
            $out = array_fill_keys($fields, '');
            foreach ($c['out'] as $k => $v) {
                $out[$k] = self::expand($v);
            }
            yield $c['name'] => [$in, $out];
        }
    }

    /** @param array<string, mixed> $in @param array<string, string> $out */
    #[DataProvider('cases')]
    public function testSharedCase(array $in, array $out): void
    {
        $fields = QuoteRules::fromFile(self::ROOT . 'options.json')->list('source_fields');
        self::assertSame($out, LeadSource::clean($in, $fields));
    }
}
