<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Xóa tin nhắn liên hệ quá 12 tháng từ ngày gửi (SPEC R18 mục 3; Privacy, đoạn form liên hệ).
 * Chạy cùng purge.php hằng ngày. Giờ trong bảng là UTC (cùng cách ghi của PdoContactStore).
 */
final class ContactRetention
{
    public const MONTHS = 12;

    public function __construct(private readonly \PDO $db)
    {
        $this->db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
    }

    /** @return array{contact_messages: int} */
    public function purge(\DateTimeImmutable $now): array
    {
        $d = $this->db->prepare('DELETE FROM contact_messages WHERE created_at < ?');
        $d->execute([$now->modify('-' . self::MONTHS . ' months')->format('Y-m-d H:i:s')]);
        return ['contact_messages' => $d->rowCount()];
    }
}
