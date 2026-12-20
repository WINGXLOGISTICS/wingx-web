<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Kiểm tra form liên hệ phía máy chủ (SPEC R18 mục 3). Làm đúng như packages/contact/src/contact.ts;
 * cả hai chạy chung bộ ca packages/contact/contact-cases.json.
 */
final class ContactRules
{
    public const FIELDS = ['name', 'company', 'email', 'phone', 'topic', 'message'];

    /** @param array{topics: list<array{value: string, en: string, vi: string}>, nameMax: int, companyMax: int, messageMax: int} $rules */
    public function __construct(private readonly array $rules)
    {
    }

    public static function fromFile(string $path): self
    {
        return new self(json_decode((string) file_get_contents($path), true, 16, JSON_THROW_ON_ERROR));
    }

    /** Tên chủ đề theo ngôn ngữ ('vi' hoặc 'en'); giá trị lạ thì trả nguyên. */
    public function topicLabel(string $value, string $lang): string
    {
        foreach ($this->rules['topics'] as $t) {
            if ($t['value'] === $value) {
                return $t[$lang === 'vi' ? 'vi' : 'en'];
            }
        }
        return $value;
    }

    /**
     * @param array<string, mixed> $input
     * @return list<string> các ô sai theo FIELDS; rỗng là hợp lệ
     */
    public function validate(array $input): array
    {
        $s = static fn (string $k): string => is_string($input[$k] ?? null) ? trim($input[$k]) : '';
        $len = static fn (string $v): int => mb_strlen($v, 'UTF-8');
        $bad = [];
        if ($s('name') === '' || $len($s('name')) > $this->rules['nameMax']) {
            $bad[] = 'name';
        }
        if ($len($s('company')) > $this->rules['companyMax']) {
            $bad[] = 'company';
        }
        $email = $s('email');
        if (strlen($email) > 200 || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u', $email)) {
            $bad[] = 'email';
        }
        $phone = $s('phone');
        if ($phone !== '' && !preg_match('/^\+?\d{8,15}$/', (string) preg_replace('/[\s.\-()]/', '', $phone))) {
            $bad[] = 'phone';
        }
        if (!in_array($s('topic'), array_column($this->rules['topics'], 'value'), true)) {
            $bad[] = 'topic';
        }
        if ($s('message') === '' || $len($s('message')) > $this->rules['messageMax']) {
            $bad[] = 'message';
        }
        return $bad;
    }
}
