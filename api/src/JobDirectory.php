<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Vị trí đang mở, đọc từ api/jobs.json (web sinh ra lúc build từ Sanity, cùng lúc với trang /careers/).
 * Vị trí đóng thì lần build sau mất khỏi file, form của vị trí đó không còn nhận hồ sơ.
 */
final class JobDirectory
{
    /**
     * @param array<string, string> $titles slug => tên vị trí
     * @param array{legalName: string, address: string} $org pháp nhân cho chân email
     */
    public function __construct(
        private readonly array $titles,
        private readonly array $org = ['legalName' => '', 'address' => ''],
    ) {
    }

    public static function fromFile(string $path): self
    {
        $data = is_file($path) ? json_decode((string) file_get_contents($path), true) : null;
        $titles = [];
        foreach (is_array($data['jobs'] ?? null) ? $data['jobs'] : [] as $job) {
            if (is_string($job['slug'] ?? null) && is_string($job['title'] ?? null)) {
                $titles[$job['slug']] = $job['title'];
            }
        }
        $org = is_array($data['org'] ?? null) ? $data['org'] : [];
        return new self($titles, [
            'legalName' => is_string($org['legalName'] ?? null) ? $org['legalName'] : '',
            'address' => is_string($org['address'] ?? null) ? $org['address'] : '',
        ]);
    }

    /** Tên vị trí nếu đang mở, null nếu không có. */
    public function title(string $slug): ?string
    {
        return $this->titles[$slug] ?? null;
    }

    /** Dòng pháp nhân và địa chỉ, ví dụ "WINGX Investment JSC · 22C Dong Xoai, …"; rỗng nếu Sanity chưa có. */
    public function orgLine(): string
    {
        return implode(' · ', array_filter([$this->org['legalName'], $this->org['address']], static fn ($v) => $v !== ''));
    }
}
