<?php

declare(strict_types=1);

namespace Wingx;

final class PdoLeadStore implements LeadStore
{
    private const FMT = 'Y-m-d H:i:s';

    public function __construct(private readonly \PDO $db)
    {
        $this->db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
    }

    public function recordAttempt(string $ipHash, \DateTimeImmutable $now, \DateTimeImmutable $since): int
    {
        $this->db->prepare('INSERT INTO lead_attempts (ip_hash, created_at) VALUES (?, ?)')
            ->execute([$ipHash, $now->format(self::FMT)]);
        $q = $this->db->prepare('SELECT COUNT(*) FROM lead_attempts WHERE ip_hash = ? AND created_at > ?');
        $q->execute([$ipHash, $since->format(self::FMT)]);
        return (int) $q->fetchColumn();
    }

    public function insert(string $service, string $email, array $payload, string $ipHash, ?string $userAgent, \DateTimeImmutable $now): string
    {
        $this->db->beginTransaction();
        try {
            $this->db->prepare(
                'INSERT INTO leads (service, email, payload, consent_at, ip_hash, user_agent, created_at,
                 aio_customs, aio_haulage, aio_port)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            )->execute([
                $service,
                $email,
                json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
                $now->format(self::FMT),
                $ipHash,
                $userAgent === null ? null : mb_substr($userAgent, 0, 300),
                $now->format(self::FMT),
                // SPEC R18 mục 9b: thiếu ô (dịch vụ khác, client cũ) thì 0 và NULL.
                ($payload['aio_customs'] ?? '') === 'yes' ? 1 : 0,
                ($payload['aio_haulage'] ?? '') === 'yes' ? 1 : 0,
                is_string($payload['aio_port'] ?? null) && $payload['aio_port'] !== '' ? mb_substr($payload['aio_port'], 0, 40) : null,
            ]);
            $id = (int) $this->db->lastInsertId();
            $ref = sprintf('WX-%s-%04d', $now->format('Y'), $id);
            $this->db->prepare('UPDATE leads SET ref = ? WHERE id = ?')->execute([$ref, $id]);
            $this->db->commit();
            return $ref;
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function markForwarded(string $ref, \DateTimeImmutable $now): void
    {
        $this->db->prepare('UPDATE leads SET forwarded_at = ? WHERE ref = ?')
            ->execute([$now->format(self::FMT), $ref]);
    }
}
