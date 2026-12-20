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
     * @param array{legalName: string, address: string, addressVi?: string} $org pháp nhân cho chân email
     * @param array<string, string> $titlesVi slug => tên vị trí tiếng Việt (SPEC R15 mục 10)
     */
    public function __construct(
        private readonly array $titles,
        private readonly array $org = ['legalName' => '', 'address' => ''],
        private readonly array $titlesVi = [],
    ) {
    }

    public static function fromFile(string $path): self
    {
        $data = is_file($path) ? json_decode((string) file_get_contents($path), true) : null;
        $titles = [];
        $titlesVi = [];
        foreach (is_array($data['jobs'] ?? null) ? $data['jobs'] : [] as $job) {
            if (is_string($job['slug'] ?? null) && is_string($job['title'] ?? null)) {
                $titles[$job['slug']] = $job['title'];
                if (is_string($job['titleVi'] ?? null) && $job['titleVi'] !== '') {
                    $titlesVi[$job['slug']] = $job['titleVi'];
                }
            }
        }
        $org = is_array($data['org'] ?? null) ? $data['org'] : [];
        $str = static fn (string $k): string => is_string($org[$k] ?? null) ? $org[$k] : '';
        return new self($titles, [
            'legalName' => $str('legalName'),
            'address' => $str('address'),
            'addressVi' => $str('addressVi'),
        ], $titlesVi);
    }

    /** Tên vị trí nếu đang mở, null nếu không có. Bản 'vi' chưa có tên tiếng Việt thì dùng tên tiếng Anh. */
    public function title(string $slug, string $lang = 'en'): ?string
    {
        if (!isset($this->titles[$slug])) {
            return null;
        }
        return $lang === 'vi' ? ($this->titlesVi[$slug] ?? $this->titles[$slug]) : $this->titles[$slug];
    }

    /** Dòng pháp nhân và địa chỉ, ví dụ "WINGX Investment JSC · 22C Dong Xoai, …"; rỗng nếu Sanity chưa có. */
    public function orgLine(string $lang = 'en'): string
    {
        $address = $lang === 'vi' && ($this->org['addressVi'] ?? '') !== '' ? $this->org['addressVi'] : $this->org['address'];
        return implode(' · ', array_filter([$this->org['legalName'], $address], static fn ($v) => $v !== ''));
    }
}
