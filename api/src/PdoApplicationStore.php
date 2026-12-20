<?php

declare(strict_types=1);

namespace Wingx;

final class PdoApplicationStore implements ApplicationStore
{
    private const FMT = 'Y-m-d H:i:s';

    public function __construct(private readonly \PDO $db)
    {
        $this->db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
    }

    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int
    {
        // Cùng bảng với form báo giá; IP băm khác khóa (ApplyHandler) nên hai form đếm riêng.
        return (new PdoLeadStore($this->db))->recordAttempt($ipHash, $now, $since);
    }

    public function insert(string $jobSlug, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string
    {
        $this->db->beginTransaction();
        try {
            $this->db->prepare(
                'INSERT INTO applications (job_slug, email, payload, consent_at, ip_hash, user_agent, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            )->execute([
                $jobSlug,
                $email,
                json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
                $now->format(self::FMT),
                $ipHash,
                $userAgent === null ? null : mb_substr($userAgent, 0, 300),
                $now->format(self::FMT),
            ]);
            $id = (int) $this->db->lastInsertId();
            $month = $now->setTimezone(new \DateTimeZone('Asia/Ho_Chi_Minh'))->format('ym');
            $ref = sprintf('UV-%s-%04d', $month, $id);
            $this->db->prepare('UPDATE applications SET ref = ? WHERE id = ?')->execute([$ref, $id]);
            $this->db->commit();
            return $ref;
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function delete(string $ref): void
    {
        $this->db->prepare('DELETE FROM applications WHERE ref = ?')->execute([$ref]);
    }

    public function markForwarded(string $ref, \DateTimeImmutable $now): void
    {
        $this->db->prepare('UPDATE applications SET forwarded_at = ? WHERE ref = ?')
            ->execute([$now->format(self::FMT), $ref]);
    }
}
