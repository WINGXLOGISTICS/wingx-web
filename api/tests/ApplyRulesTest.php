<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Wingx\ApplyRules;

/** Chạy chung bộ ca với Vitest (packages/careers/apply-cases.json). */
final class ApplyRulesTest extends TestCase
{
    private const ROOT = __DIR__ . '/../../packages/careers/';

    /** @return iterable<string, array{array<string, string>, ?array{size: int, head: string}, list<string>}> */
    public static function cases(): iterable
    {
        $data = json_decode((string) file_get_contents(self::ROOT . 'apply-cases.json'), true, 16, JSON_THROW_ON_ERROR);
        foreach ($data['cases'] as $c) {
            $all = array_merge($data['base'], $c['set']);
            $cv = $all['cv'] ?? null;
            unset($all['cv']);
            foreach ($all as $k => $v) {
                $v = preg_replace_callback('/LONG(\d+)/', fn ($m) => str_repeat('x', (int) $m[1]), $v, 1);
                $all[$k] = preg_replace_callback('/WIDE(\d+)/', fn ($m) => str_repeat('ệ', (int) $m[1]), $v, 1);
            }
            yield $c['name'] => [$all, $cv, $c['errors']];
        }
    }

    /**
     * @param array<string, string> $input
     * @param ?array{size: int, head: string} $cv
     * @param list<string> $errors
     */
    #[DataProvider('cases')]
    public function testSharedCase(array $input, ?array $cv, array $errors): void
    {
        self::assertSame($errors, ApplyRules::fromFile(self::ROOT . 'apply.json')->validate($input, $cv));
    }

    public function testReadsPdfHeadFromFile(): void
    {
        $rules = ApplyRules::fromFile(self::ROOT . 'apply.json');
        $pdf = tempnam(sys_get_temp_dir(), 'cv');
        file_put_contents($pdf, "%PDF-1.7\n%âãÏÓ\n");
        self::assertSame(['size' => filesize($pdf), 'head' => '%PDF-1.7'], $rules->cvInfo($pdf, (int) filesize($pdf)));
        self::assertNull($rules->cvInfo(sys_get_temp_dir() . '/khong-co-file', 10));
        unlink($pdf);
    }

    public function testFoundViaList(): void
    {
        $rules = ApplyRules::fromFile(self::ROOT . 'apply.json');
        self::assertContains('LinkedIn', $rules->foundVia());
        self::assertSame(5242880, $rules->cvMaxBytes());
    }
}
