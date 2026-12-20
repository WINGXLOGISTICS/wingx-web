<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Xóa hồ sơ ứng tuyển quá 12 tháng từ ngày nộp (SPEC R15 mục 7; Privacy "Job applicants"):
 * dòng trong bảng applications và file CV <mã>.pdf trong cv_dir. Chạy cùng purge.php hằng ngày.
 * Giờ trong bảng là UTC (cùng cách ghi của PdoApplicationStore).
 */
final class ApplicationRetention
{
    public const MONTHS = 12;
    private const FMT = 'Y-m-d H:i:s';

    public function __construct(private readonly \PDO $db, private readonly CvStorage $cvs)
    {
        $this->db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
    }

    /** @return array{applications: int, cv_files: int} */
    public function purge(\DateTimeImmutable $now): array
    {
        $cutoff = $now->modify('-' . self::MONTHS . ' months');
        $q = $this->db->prepare('SELECT ref FROM applications WHERE created_at < ? AND ref IS NOT NULL');
        $q->execute([$cutoff->format(self::FMT)]);
        $refs = array_values(array_filter($q->fetchAll(\PDO::FETCH_COLUMN), 'is_string'));

        // File CV: của hồ sơ quá hạn, hoặc mồ côi (không còn dòng nào) và sửa lần cuối trước mốc.
        $known = array_flip(array_filter($this->db->query('SELECT ref FROM applications')->fetchAll(\PDO::FETCH_COLUMN), 'is_string'));
        $expired = array_flip($refs);
        $files = 0;
        foreach ($this->cvs->files() as $path) {
            $ref = basename($path, '.pdf');
            if (isset($expired[$ref]) || (!isset($known[$ref]) && filemtime($path) < $cutoff->getTimestamp())) {
                unlink($path);
                $files++;
            }
        }

        $rows = 0;
        if ($refs !== []) {
            $in = implode(',', array_fill(0, count($refs), '?'));
            $d = $this->db->prepare("DELETE FROM applications WHERE ref IN ($in)");
            $d->execute($refs);
            $rows = $d->rowCount();
        }
        return ['applications' => $rows, 'cv_files' => $files];
    }
}
