<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Wingx\ContactRules;

/** Chạy chung bộ ca với Vitest (packages/contact/contact-cases.json). SPEC R18 mục 3. */
final class ContactRulesTest extends TestCase
{
    private const ROOT = __DIR__ . '/../../packages/contact/';

    /** @return iterable<string, array{array<string, string>, list<string>}> */
    public static function cases(): iterable
    {
        $data = json_decode((string) file_get_contents(self::ROOT . 'contact-cases.json'), true, 16, JSON_THROW_ON_ERROR);
        foreach ($data['cases'] as $c) {
            $all = array_merge($data['base'], $c['set']);
            foreach ($all as $k => $v) {
                $v = preg_replace_callback('/LONG(\d+)/', fn ($m) => str_repeat('x', (int) $m[1]), $v, 1);
                $all[$k] = preg_replace_callback('/WIDE(\d+)/', fn ($m) => str_repeat('ệ', (int) $m[1]), $v, 1);
            }
            yield $c['name'] => [$all, $c['errors']];
        }
    }

    /**
     * @param array<string, string> $input
     * @param list<string> $errors
     */
    #[DataProvider('cases')]
    public function testSharedCase(array $input, array $errors): void
    {
        self::assertSame($errors, ContactRules::fromFile(self::ROOT . 'contact.json')->validate($input));
    }

    public function testNonStringFieldsCountAsEmpty(): void
    {
        $rules = ContactRules::fromFile(self::ROOT . 'contact.json');
        self::assertSame(['name', 'email', 'topic', 'message'], $rules->validate(['name' => ['x'], 'topic' => ['quote']]));
    }

    public function testTopicLabels(): void
    {
        $rules = ContactRules::fromFile(self::ROOT . 'contact.json');
        self::assertSame('Hỗ trợ đơn hàng', $rules->topicLabel('order-support', 'vi'));
        self::assertSame('Partnership', $rules->topicLabel('partnership', 'en'));
        self::assertSame('la', $rules->topicLabel('la', 'en'));
    }
}
