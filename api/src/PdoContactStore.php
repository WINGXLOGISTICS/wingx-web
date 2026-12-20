<?php

declare(strict_types=1);

namespace Wingx;

/** Bảng contact_messages (db/migrations/005_contact_messages.sql). Giờ lưu UTC như các bảng khác. */
final class PdoContactStore implements ContactStore
{
    private const FMT = 'Y-m-d H:i:s';

    public function __construct(private readonly \PDO $db)
    {
        $this->db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
    }

    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int
    {
        // Cùng bảng lead_attempts; IP băm khác khóa (ContactHandler) nên các form đếm riêng.
        return (new PdoLeadStore($this->db))->recordAttempt($ipHash, $now, $since);
    }

    public function insert(string $topic, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string
    {
        $this->db->beginTransaction();
        try {
            $this->db->prepare(
                'INSERT INTO contact_messages (topic, email, payload, ip_hash, user_agent, created_at)
                 VALUES (?, ?, ?, ?, ?, ?)'
            )->execute([
                $topic,
                $email,
                json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
                $ipHash,
                $userAgent === null ? null : mb_substr($userAgent, 0, 300),
                $now->format(self::FMT),
            ]);
            $id = (int) $this->db->lastInsertId();
            $month = $now->setTimezone(new \DateTimeZone('Asia/Ho_Chi_Minh'))->format('ym');
            $ref = sprintf('LH-%s-%04d', $month, $id);
            $this->db->prepare('UPDATE contact_messages SET ref = ? WHERE id = ?')->execute([$ref, $id]);
            $this->db->commit();
            return $ref;
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}
