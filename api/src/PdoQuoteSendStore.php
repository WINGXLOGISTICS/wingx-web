<?php

declare(strict_types=1);

namespace Wingx;

final class PdoQuoteSendStore implements QuoteSendStore
{
    public function __construct(private readonly \PDO $db)
    {
        $this->db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
    }

    public function leadEmail(string $ref): ?string
    {
        $q = $this->db->prepare('SELECT email FROM leads WHERE ref = ?');
        $q->execute([$ref]);
        $email = $q->fetchColumn();
        return is_string($email) ? $email : null;
    }

    public function sendCount(string $ref): int
    {
        $q = $this->db->prepare('SELECT COUNT(*) FROM quote_sends WHERE ref = ?');
        $q->execute([$ref]);
        return (int) $q->fetchColumn();
    }

    public function recordSend(string $ref, string $to, string $by, string $subject, string $text, string $html, \DateTimeImmutable $now): void
    {
        $this->db->prepare(
            'INSERT INTO quote_sends (ref, sent_to, sent_by, subject, body_text, body_html, sent_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )->execute([$ref, $to, $by, $subject, $text, $html, $now->format('Y-m-d H:i:s')]);
    }
}
