<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Thư báo lead báo giá mới cho info@ (người trực info@ không phải chờ tới giờ mở dashboard).
 * Chữ tiếng Anh như thư báo tin nhắn liên hệ và ứng viên; riêng nút mở dashboard bằng tiếng Việt.
 * Chỉ dựng nội dung; LeadHandler gửi qua Mailer.
 */
final class LeadMails
{
    private const MONO = "font-family:'JetBrains Mono',Consolas,monospace";
    private const MUTED = 'color:#4A5170';
    private const BUTTON = 'Mở dashboard duyệt báo giá';
    /** Ghi chú khách nhập dài thì cắt bớt: đủ để biết khách cần gì, bản đầy đủ nằm trong sheet. */
    private const NOTE_MAX = 400;

    private const SERVICES = [
        'warehouse' => 'Warehouse only',
        'transport' => 'Transport only',
        'all-in-one' => 'All in one',
        'warehouse-transport' => 'Warehouse + transport',
    ];

    /**
     * @param array<string, mixed> $lead lead đã lưu, kèm 'ref'
     * @param string $estimate ước tính VND/tháng (chưa VAT) từ Apps Script; rỗng thì không có dòng này
     * @param string $dashboardUrl địa chỉ dashboard "Duyệt báo giá"; rỗng thì không có nút
     * @return array{subject: string, text: string, html: string}
     */
    public static function internal(array $lead, string $estimate = '', string $dashboardUrl = ''): array
    {
        $s = static fn (string $k): string => self::str($lead[$k] ?? '');
        $service = $s('service');
        $rows = array_filter([
            'Reference' => $s('ref'),
            'Service' => self::SERVICES[$service] ?? $service,
            'Company' => $s('company'),
            'Name' => $s('name'),
            'Department' => $s('department'),
            'Email' => $s('email'),
            'Phone' => $s('phone'),
            'Preferred channel' => $s('channel'),
            'Language' => $s('lang') === 'vi' ? 'Vietnamese' : 'English',
            'Warehouse' => self::warehouse($lead),
            'Transport' => self::transport($lead),
            'Cargo' => implode('; ', array_filter([$s('wh_cargo'), $s('cargo'), $s('cargo_other'), $s('special')], static fn ($v) => $v !== '')),
            'Also needs' => self::aio($lead),
            'Notes' => self::short(implode("\n", array_filter([$s('wh_notes'), $s('need')], static fn ($v) => $v !== ''))),
            'Estimate' => $estimate !== '' ? $estimate . ' VND/month, excl. VAT' : '',
        ], static fn ($v) => $v !== '');

        $who = $s('company') !== '' ? $s('company') : $s('name');
        $subject = '[New lead] ' . $s('ref') . ' · ' . $who;
        $email = $s('email');

        $text = implode("\n", [
            ...array_map(static fn ($k, $v) => "$k: $v", array_keys($rows), $rows),
            '',
            ...($dashboardUrl !== '' ? [self::BUTTON . ': ' . $dashboardUrl, ''] : []),
            $email !== '' ? 'Reply to this email to answer the customer (' . $email . ').' : 'The customer left no email address.',
        ]);

        $e = ApplicationMails::e(...);
        $cell = 'padding:8px 0;border-bottom:1px solid #E4E4E7';
        $table = '';
        foreach ($rows as $k => $v) {
            $table .= '<tr><th scope="row" style="text-align:left;font-weight:500;' . self::MUTED . ';' . $cell . ';width:140px;vertical-align:top">' . $e($k) . '</th>'
                . '<td style="' . $cell . ';white-space:pre-wrap' . ($k === 'Reference' ? ';' . self::MONO : '') . '">' . $e($v) . '</td></tr>';
        }
        $button = $dashboardUrl !== ''
            ? '<div style="margin-top:24px"><a href="' . $e($dashboardUrl) . '" style="display:inline-block;padding:12px 18px;background:#C43A0E;color:#FFFFFF;font-weight:600;text-decoration:none;border-radius:8px">' . $e(self::BUTTON) . '</a></div>'
            : '';
        $html = ApplicationMails::shell(
            '<table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">' . $table . '</table>'
            . $button
            . '<p style="margin:20px 0 0;font-size:13px;' . self::MUTED . '">'
            . $e($email !== '' ? 'Reply to this email to answer the customer.' : 'The customer left no email address.') . '</p>',
            '',
        );
        return ['subject' => $subject, 'text' => $text, 'html' => $html];
    }

    /** @param array<string, mixed> $lead */
    private static function warehouse(array $lead): string
    {
        $qty = self::str($lead['wh_qty'] ?? '');
        if ($qty === '' && !isset($lead['wh_unit'])) {
            return '';
        }
        $unit = self::str($lead['wh_unit'] ?? '') === 'pallet' ? 'pallet' : 'm²';
        $months = self::str($lead['wh_months'] ?? '');
        return implode(', ', array_filter([
            trim($qty . ' ' . $unit) . ($months !== '' ? ', ' . $months . ' months' : ''),
            self::str($lead['wh_warehouse'] ?? '') !== '' ? self::str($lead['wh_warehouse']) : 'no warehouse picked',
            self::str($lead['wh_services'] ?? ''),
            self::str($lead['wh_movein'] ?? '') !== '' ? 'move in ' . self::str($lead['wh_movein']) : '',
        ], static fn ($v) => $v !== ''));
    }

    /** @param array<string, mixed> $lead */
    private static function transport(array $lead): string
    {
        $s = static fn (string $k): string => self::str($lead[$k] ?? '');
        $join = static fn (string ...$parts): string => implode(', ', array_filter($parts, static fn ($v) => $v !== ''));
        $route = static fn (string $from, string $to): string => implode(' → ', array_filter([$from, $to], static fn ($v) => $v !== ''));
        $lines = [];
        foreach ((array) ($lead['tr'] ?? []) as $mode) {
            $lines[] = match ($mode) {
                'FCL' => $join(trim('FCL ' . $route($s('fcl_from'), $s('fcl_to'))), $s('fcl_size'), $s('fcl_qty') !== '' ? $s('fcl_qty') . '/month' : ''),
                'LCL' => $join(trim('LCL ' . $route($s('lcl_from'), $s('lcl_to'))), $s('lcl_vol'), $s('lcl_qty') !== '' ? $s('lcl_qty') . '/month' : ''),
                'FTL' => $join('FTL' . ($s('ftl_to') !== '' ? ' → ' . $s('ftl_to') : ''), $s('ftl_truck'), $s('ftl_trips') !== '' ? $s('ftl_trips') . ' trips/month' : ''),
                'LTL' => $join(trim('LTL ' . $s('ltl_route')), $s('ltl_load')),
                default => self::str($mode),
            };
        }
        $when = $join($s('tr_date'), $s('tr_start'), $s('tr_volume'));
        if ($when !== '') {
            $lines[] = $when;
        }
        return implode("\n", $lines);
    }

    /** @param array<string, mixed> $lead */
    private static function aio(array $lead): string
    {
        $needs = [];
        if (($lead['aio_customs'] ?? '') === 'yes') {
            $needs[] = 'customs clearance';
        }
        if (($lead['aio_haulage'] ?? '') === 'yes') {
            $port = self::str($lead['aio_port'] ?? '');
            $needs[] = 'container haulage from port' . ($port !== '' ? ' (' . $port . ')' : '');
        }
        return implode('; ', $needs);
    }

    private static function short(string $v): string
    {
        return mb_strlen($v) > self::NOTE_MAX ? rtrim(mb_substr($v, 0, self::NOTE_MAX)) . '…' : $v;
    }

    private static function str(mixed $v): string
    {
        if (is_array($v)) {
            return implode(', ', array_filter($v, 'is_string'));
        }
        return is_scalar($v) ? trim((string) $v) : '';
    }
}
