<?php

declare(strict_types=1);

namespace Wingx;

/** Cất file CV vào thư mục ngoài public_html (cấu hình cv_dir), tên <mã hồ sơ>.pdf. */
final class CvStorage
{
    public function __construct(private readonly string $dir)
    {
    }

    public function path(string $ref): string
    {
        if (!preg_match('/^UV-\d{4}-\d{4,}$/', $ref)) {
            throw new \InvalidArgumentException('Mã hồ sơ sai: ' . $ref);
        }
        return rtrim($this->dir, '/') . '/' . $ref . '.pdf';
    }

    /** Chuyển file tải lên (đã kiểm tra is_uploaded_file ở apply.php) vào thư mục CV. */
    public function save(string $ref, string $tmpPath): void
    {
        if ($this->dir === '' || !is_dir($this->dir)) {
            throw new \RuntimeException('cv_dir chưa đặt hoặc không có thư mục');
        }
        $target = $this->path($ref);
        if (!rename($tmpPath, $target)) {
            throw new \RuntimeException('Không cất được CV ' . $ref);
        }
        chmod($target, 0600);
    }

    public function delete(string $ref): void
    {
        $path = $this->path($ref);
        if (is_file($path)) {
            unlink($path);
        }
    }

    /** @return list<string> mọi file CV trong thư mục (để xóa file mồ côi quá hạn). */
    public function files(): array
    {
        return $this->dir === '' ? [] : (glob(rtrim($this->dir, '/') . '/UV-*.pdf') ?: []);
    }

    /**
     * Thư mục CV của môi trường: 'cv_dir' trong cấu hình nếu có, không thì thư mục cv/ cạnh file
     * cấu hình (ngoài public_html; scripts/deploy.sh tạo với quyền 700). Chưa có thư mục thì trả ''.
     */
    public static function dirFor(array $config, string $configPath): string
    {
        $dir = (string) ($config['cv_dir'] ?? '');
        if ($dir !== '') {
            return $dir;
        }
        $beside = dirname($configPath) . '/cv';
        return $configPath !== '' && is_dir($beside) ? $beside : '';
    }
}
