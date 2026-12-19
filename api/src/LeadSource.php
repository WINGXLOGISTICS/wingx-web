<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Lọc ô nguồn của lead (SPEC R12 Đợt 1). Làm đúng như packages/quote/src/source.ts;
 * cả hai chạy chung bộ ca packages/quote/source-cases.json.
 */
final class LeadSource
{
    private const MAX = 100;
    private const UTM = '/^[A-Za-z0-9._-]+$/';
    private const PATH = '#^/(?!/)[A-Za-z0-9/._~%-]*$#';
    private const HOST = '/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/';

    /**
     * @param array<string, mixed> $post
     * @param list<string> $fields danh sách source_fields trong options.json
     * @return array<string, string> đủ mọi ô trong $fields; giá trị không hợp lệ là chuỗi rỗng
     */
    public static function clean(array $post, array $fields): array
    {
        $out = [];
        foreach ($fields as $f) {
            $out[$f] = self::one($f, $post[$f] ?? null);
        }
        return $out;
    }

    private static function one(string $field, mixed $raw): string
    {
        if (!is_string($raw)) {
            return '';
        }
        $v = trim($raw);
        if ($field === 'landing_page') {
            $v = preg_split('/[?#]/', $v)[0] ?? '';
        }
        if ($field === 'referrer_host') {
            $v = strtolower($v);
        }
        $v = substr($v, 0, self::MAX);
        $rule = match ($field) {
            'landing_page' => self::PATH,
            'referrer_host' => self::HOST,
            default => self::UTM,
        };
        return preg_match($rule, $v) === 1 ? $v : '';
    }
}
