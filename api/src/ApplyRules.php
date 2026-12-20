<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Kiểm tra form ứng tuyển phía máy chủ (SPEC R15 mục 5). Làm đúng như packages/careers/src/apply.ts;
 * cả hai chạy chung bộ ca packages/careers/apply-cases.json.
 */
final class ApplyRules
{
    public const FIELDS = ['name', 'phone', 'email', 'cv', 'link', 'why', 'found_via', 'consent'];

    /** @param array{foundVia: list<string>, cvMaxBytes: int, nameMax: int, linkMax: int, whyMax: int} $rules */
    public function __construct(private readonly array $rules)
    {
    }

    public static function fromFile(string $path): self
    {
        return new self(json_decode((string) file_get_contents($path), true, 16, JSON_THROW_ON_ERROR));
    }

    /** @return list<string> */
    public function foundVia(): array
    {
        return $this->rules['foundVia'];
    }

    public function cvMaxBytes(): int
    {
        return (int) $this->rules['cvMaxBytes'];
    }

    /**
     * Đọc cỡ và 8 byte đầu của file tải lên. null nếu không đọc được.
     *
     * @return ?array{size: int, head: string}
     */
    public function cvInfo(string $path, int $size): ?array
    {
        if ($path === '' || !is_file($path)) {
            return null;
        }
        $f = fopen($path, 'rb');
        if ($f === false) {
            return null;
        }
        $head = (string) fread($f, 8);
        fclose($f);
        return ['size' => $size, 'head' => $head];
    }

    /**
     * @param array<string, mixed> $input
     * @param ?array{size: int, head: string} $cv
     * @return list<string> các ô sai theo FIELDS; rỗng là hợp lệ
     */
    public function validate(array $input, ?array $cv): array
    {
        $s = static fn (string $k): string => is_string($input[$k] ?? null) ? trim($input[$k]) : '';
        $len = static fn (string $v): int => mb_strlen($v, 'UTF-8');
        $bad = [];
        if ($s('name') === '' || $len($s('name')) > $this->rules['nameMax']) {
            $bad[] = 'name';
        }
        if (!preg_match('/^\+?\d{8,15}$/', (string) preg_replace('/[\s.\-()]/', '', $s('phone')))) {
            $bad[] = 'phone';
        }
        $email = $s('email');
        if (strlen($email) > 200 || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u', $email)) {
            $bad[] = 'email';
        }
        if ($this->cvProblem($cv) !== null) {
            $bad[] = 'cv';
        }
        $link = $s('link');
        if ($link !== '' && (strlen($link) > $this->rules['linkMax']
            || !preg_match('~^https?://[^\s/?#]+\.[^\s/?#]{2,}([/?#]\S*)?$~i', $link))) {
            $bad[] = 'link';
        }
        if ($len($s('why')) > $this->rules['whyMax']) {
            $bad[] = 'why';
        }
        if (!in_array($s('found_via'), $this->rules['foundVia'], true)) {
            $bad[] = 'found_via';
        }
        if ($s('consent') !== 'yes') {
            $bad[] = 'consent';
        }
        return $bad;
    }

    /** @param ?array{size: int, head: string} $cv */
    public function cvProblem(?array $cv): ?string
    {
        if ($cv === null || $cv['size'] <= 0) {
            return 'missing';
        }
        if ($cv['size'] > $this->rules['cvMaxBytes']) {
            return 'size';
        }
        return str_starts_with($cv['head'], '%PDF-') ? null : 'type';
    }
}
