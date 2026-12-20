<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Vị trí đang mở, đọc từ api/jobs.json (web sinh ra lúc build từ Sanity, cùng lúc với trang /careers/).
 * Vị trí đóng thì lần build sau mất khỏi file, form của vị trí đó không còn nhận hồ sơ.
 */
final class JobDirectory
{
    /** @param array<string, string> $titles slug => tên vị trí */
    public function __construct(private readonly array $titles)
    {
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
        return new self($titles);
    }

    /** Tên vị trí nếu đang mở, null nếu không có. */
    public function title(string $slug): ?string
    {
        return $this->titles[$slug] ?? null;
    }
}
