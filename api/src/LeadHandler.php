<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Xử lý 1 lần gửi form báo giá. Không đọc biến toàn cục: lead.php truyền $_POST, $_SERVER và giờ hiện tại vào.
 */
final class LeadHandler
{
    public const MAX_PER_HOUR = 5;
    public const MIN_FILL_MS = 3000;

    /** Các ô được lưu; ô khác trong $_POST bị bỏ. */
    private const KEEP = [
        'service', 'wh_unit', 'wh_qty', 'wh_months', 'wh_cargo', 'wh_services', 'wh_movein',
        'wh_warehouse', 'wh_notes', 'tr', 'fcl_from', 'fcl_to', 'fcl_size', 'fcl_qty', 'lcl_from',
        'lcl_to', 'lcl_vol', 'lcl_qty', 'ftl_to', 'ftl_truck', 'ftl_trips', 'ltl_route', 'ltl_load',
        'tr_date', 'tr_start', 'tr_volume', 'cargo', 'cargo_other', 'special', 'need', 'aio_customs',
        'aio_haulage', 'aio_port', 'name',
        'department', 'company', 'phone', 'email', 'channel', 'found_via',
    ];

    public function __construct(
        private readonly QuoteRules $rules,
        private readonly LeadStore $store,
        private readonly Forwarder $forwarder,
        private readonly string $origin,
        private readonly string $ipSalt,
        private readonly string $env,
        /** Captcha Turnstile (SPEC R18 mục 10); null hoặc khóa rỗng thì bỏ qua. */
        private readonly ?TurnstileVerifier $captcha = null,
        /** Gửi thư báo lead mới cho info@; null thì không gửi. */
        private readonly ?Mailer $mailer = null,
        private readonly string $internalEmail = 'info@wingx-logistics.vn',
        /** Địa chỉ dashboard "Duyệt báo giá" (ô dashboard_url trong cấu hình); rỗng thì thư không có nút. */
        private readonly string $dashboardUrl = '',
    ) {
    }

    /**
     * @param array<string, mixed> $post
     * @param array<string, mixed> $server
     * @return array{status: int, body: array<string, mixed>}
     */
    public function handle(array $post, array $server, \DateTimeImmutable $now): array
    {
        if (($server['REQUEST_METHOD'] ?? '') !== 'POST') {
            return self::fail(405, 'method');
        }
        if (!$this->sameOrigin($server)) {
            return self::fail(403, 'origin');
        }

        $ipHash = hash_hmac('sha256', (string) ($server['REMOTE_ADDR'] ?? ''), $this->ipSalt);
        $count = $this->store->recordAttempt($ipHash, $now, $now->modify('-1 hour'));
        if ($count > self::MAX_PER_HOUR) {
            return self::fail(429, 'rate');
        }

        // Ô ẩn: người không thấy, bot hay điền. Trả lời như đã nhận để bot không thử cách khác.
        if (trim((string) ($post['website'] ?? '')) !== '') {
            return ['status' => 200, 'body' => ['ok' => true, 'ref' => null]];
        }
        $started = $post['started_at'] ?? '';
        if (is_string($started) && preg_match('/^\d{10,16}$/', $started)) {
            $elapsed = (int) $now->format('Uv') - (int) $started;
            if ($elapsed >= 0 && $elapsed < self::MIN_FILL_MS) {
                return self::fail(429, 'too_fast');
            }
        }
        // Sau bẫy và thời gian điền: bot lộ ở bước trước thì không tốn lượt gọi Cloudflare.
        if ($this->captcha !== null && !$this->captcha->check($post, $server)) {
            return self::fail(400, 'captcha');
        }

        $errors = $this->rules->validate($post);
        if ($errors !== []) {
            return ['status' => 422, 'body' => ['ok' => false, 'error' => 'invalid', 'fields' => $errors]];
        }

        $lead = [];
        foreach (self::KEEP as $k) {
            $v = $post[$k] ?? null;
            if (is_string($v)) {
                $lead[$k] = trim($v);
            } elseif (is_array($v)) {
                $lead[$k] = array_values(array_filter($v, 'is_string'));
            }
        }
        $lead = $this->onlySelected($lead);
        // Ô không bắt buộc (SPEC R10, mục 5): giá trị ngoài danh sách lưu rỗng, không báo lỗi.
        $found = is_string($lead['found_via'] ?? null) ? $lead['found_via'] : '';
        $lead['found_via'] = $this->rules->isOption('found_via', $found) ? $found : '';
        // SPEC R12 Đợt 1: nguồn của khách; giá trị không hợp lệ lưu rỗng, không báo lỗi.
        $lead += LeadSource::clean($post, $this->rules->list('source_fields'));
        $local = $now->setTimezone(new \DateTimeZone('Asia/Ho_Chi_Minh'));
        $lead['consent_at'] = $local->format(\DATE_ATOM);
        $lead['created_at'] = $local->format(\DATE_ATOM);
        $lead['source'] = 'website /quote/';
        // SPEC R14 mục 6: form tiếng Anh hay tiếng Việt; email báo giá gửi theo ngôn ngữ này.
        $lead['lang'] = self::lang($post);
        $lead['env'] = $this->env;

        $ref = $this->store->insert(
            (string) $lead['service'],
            (string) $lead['email'],
            $lead,
            $ipHash,
            isset($server['HTTP_USER_AGENT']) ? (string) $server['HTTP_USER_AGENT'] : null,
            $now,
        );
        $lead['ref'] = $ref;

        try {
            if ($this->forwarder->send($lead)) {
                $this->store->markForwarded($ref, $now);
            }
        } catch (\Throwable $e) {
            // Lead đã nằm trong MySQL; gửi lại sau.
            error_log('wingx lead forward failed for ' . $ref . ': ' . $e->getMessage());
        }
        $this->notify($lead);

        return ['status' => 200, 'body' => ['ok' => true, 'ref' => $ref]];
    }

    /**
     * Thư báo lead mới cho info@, Reply-To là email khách. Ngoài production tiêu đề có [STAGING] (như thư liên hệ).
     * Thư lỗi thì chỉ ghi log: lead đã nằm trong MySQL, khách vẫn nhận "đã gửi".
     *
     * @param array<string, mixed> $lead
     */
    private function notify(array $lead): void
    {
        if ($this->mailer === null) {
            return;
        }
        $ref = (string) $lead['ref'];
        try {
            $mail = LeadMails::internal($lead, $this->forwarder->lastEstimate(), $this->dashboardUrl);
            $tag = $this->env === 'production' ? '' : '[' . strtoupper($this->env) . '] ';
            $email = is_string($lead['email'] ?? null) ? $lead['email'] : '';
            if (!$this->mailer->send($this->internalEmail, $tag . $mail['subject'], $mail['text'], $mail['html'], $email !== '' ? $email : null)) {
                error_log('wingx lead mail not sent for ' . $ref);
            }
        } catch (\Throwable $e) {
            error_log('wingx lead mail failed for ' . $ref . ': ' . $e->getMessage());
        }
    }

    /** Ngôn ngữ của form: 'vi' hoặc 'en' (mặc định, kể cả giá trị lạ). */
    private static function lang(array $post): string
    {
        return ($post['lang'] ?? '') === 'vi' ? 'vi' : 'en';
    }

    /** Trang chuyển tới khi form gửi không có JavaScript, theo ngôn ngữ của form (SPEC R14; R18 mục 2: bản Việt ở gốc, bản Anh dưới /en/). */
    public static function redirectPath(bool $ok, array $post): string
    {
        if (self::lang($post) === 'vi') {
            return $ok ? '/bao-gia/da-gui/' : '/bao-gia/loi/';
        }
        return $ok ? '/en/quote/sent/' : '/en/quote/error/';
    }

    /**
     * Form không có JavaScript gửi cả ô của phần bị ẩn: chỉ giữ ô thuộc dịch vụ đã chọn.
     *
     * @param array<string, mixed> $lead
     * @return array<string, mixed>
     */
    private function onlySelected(array $lead): array
    {
        $service = (string) ($lead['service'] ?? '');
        $tr = $this->rules->needsTransport($service) ? (array) ($lead['tr'] ?? []) : [];
        $groups = [
            'wh_' => $this->rules->needsWarehouse($service),
            'fcl_' => in_array('FCL', $tr, true),
            'lcl_' => in_array('LCL', $tr, true),
            'ftl_' => in_array('FTL', $tr, true),
            'ltl_' => in_array('LTL', $tr, true),
        ];
        foreach (array_keys($lead) as $k) {
            foreach ($groups as $prefix => $keep) {
                if (!$keep && str_starts_with($k, $prefix)) {
                    unset($lead[$k]);
                }
            }
        }
        // Có phần vận tải thì loại hàng hỏi ở đó, không hỏi wh_cargo.
        if ($this->rules->needsTransport($service)) {
            unset($lead['wh_cargo']);
        }
        if (!$this->rules->needsTransport($service)) {
            foreach (['tr', 'tr_date', 'tr_start', 'tr_volume', 'cargo', 'cargo_other', 'special', 'need'] as $k) {
                unset($lead[$k]);
            }
        } elseif (!in_array('Other', (array) ($lead['cargo'] ?? []), true)) {
            unset($lead['cargo_other']);
        }
        // SPEC R18 mục 9b: chỉ trọn gói. Client cũ không gửi thì rỗng; bỏ tick kéo container thì bỏ cảng.
        if ($this->rules->needsAio($service)) {
            $lead['aio_customs'] = ($lead['aio_customs'] ?? '') === 'yes' ? 'yes' : '';
            $lead['aio_haulage'] = ($lead['aio_haulage'] ?? '') === 'yes' ? 'yes' : '';
            $port = $lead['aio_port'] ?? '';
            $lead['aio_port'] = $lead['aio_haulage'] === 'yes' && is_string($port) ? $port : '';
        } else {
            unset($lead['aio_customs'], $lead['aio_haulage'], $lead['aio_port']);
        }
        return $lead;
    }

    /** @param array<string, mixed> $server */
    private function sameOrigin(array $server): bool
    {
        $origin = (string) ($server['HTTP_ORIGIN'] ?? '');
        if ($origin !== '') {
            return $origin === $this->origin;
        }
        $referer = (string) ($server['HTTP_REFERER'] ?? '');
        return $referer !== '' && str_starts_with($referer, $this->origin . '/');
    }

    /** @return array{status: int, body: array<string, mixed>} */
    private static function fail(int $status, string $error): array
    {
        return ['status' => $status, 'body' => ['ok' => false, 'error' => $error]];
    }
}
