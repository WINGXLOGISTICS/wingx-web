<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Xóa dữ liệu quá hạn (SPEC R8 Đợt 3, mục 3; trang Privacy, "How long we keep it"):
 * - lead và báo giá đã gửi: 24 tháng từ lần liên hệ cuối (lúc nhận form hoặc lần gửi báo giá cuối);
 * - lượt gửi form (IP băm, chỉ để chặn gửi quá nhiều): 1 ngày.
 * Giờ lưu trong bảng là UTC (cùng cách ghi của PdoLeadStore).
 */
final class Retention
{
    public const LEAD_MONTHS = 24;
    public const ATTEMPT_DAYS = 1;
    private const FMT = 'Y-m-d H:i:s';

    public function __construct(private readonly \PDO $db)
    {
        $this->db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
    }

    /** @return array{leads: int, quote_sends: int, lead_attempts: int} */
    public function purge(\DateTimeImmutable $now): array
    {
        $leadCutoff = $now->modify('-' . self::LEAD_MONTHS . ' months')->format(self::FMT);
        $attemptCutoff = $now->modify('-' . self::ATTEMPT_DAYS . ' days')->format(self::FMT);

        $this->db->beginTransaction();
        try {
            $q = $this->db->prepare(
                'SELECT l.ref FROM leads l
                 LEFT JOIN (SELECT ref, MAX(sent_at) AS last_sent FROM quote_sends GROUP BY ref) s ON s.ref = l.ref
                 WHERE GREATEST(l.created_at, COALESCE(s.last_sent, l.created_at)) < ?'
            );
            $q->execute([$leadCutoff]);
            $refs = array_values(array_filter($q->fetchAll(\PDO::FETCH_COLUMN), 'is_string'));

            $sends = 0;
            $leads = 0;
            if ($refs !== []) {
                $in = implode(',', array_fill(0, count($refs), '?'));
                $d = $this->db->prepare("DELETE FROM quote_sends WHERE ref IN ($in)");
                $d->execute($refs);
                $sends = $d->rowCount();
                $d = $this->db->prepare("DELETE FROM leads WHERE ref IN ($in)");
                $d->execute($refs);
                $leads = $d->rowCount();
            }
            $d = $this->db->prepare('DELETE FROM lead_attempts WHERE created_at < ?');
            $d->execute([$attemptCutoff]);
            $attempts = $d->rowCount();

            $this->db->commit();
            return ['leads' => $leads, 'quote_sends' => $sends, 'lead_attempts' => $attempts];
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}
