<?php

declare(strict_types=1);

namespace Wingx;

/**
 * Kiểm tra form báo giá phía máy chủ. Làm đúng như packages/quote/src/validate.ts;
 * cả hai chạy chung bộ ca packages/quote/cases.json.
 */
final class QuoteRules
{
    public const FIELD_ORDER = [
        'service', 'cargo', 'special', 'wh_unit', 'wh_qty', 'wh_months', 'wh_cargo', 'wh_services', 'wh_movein',
        'wh_warehouse', 'wh_notes', 'tr', 'fcl_route', 'fcl_size', 'fcl_qty', 'lcl_route',
        'lcl_vol', 'lcl_qty', 'ftl_to', 'ftl_truck', 'ftl_trips', 'ltl_route', 'ltl_load',
        'tr_date', 'tr_start', 'tr_volume', 'need', 'aio_customs', 'aio_haulage', 'aio_port', 'name', 'department',
        'company', 'phone', 'email', 'channel', 'consent',
    ];

    private const MAX_TEXT = 1500;

    /** @param array<string, list<string>> $options nội dung packages/quote/options.json */
    public function __construct(private readonly array $options)
    {
    }

    public static function fromFile(string $path): self
    {
        $json = json_decode((string) file_get_contents($path), true, 16, JSON_THROW_ON_ERROR);
        return new self($json);
    }

    /** @return list<string> danh sách $key trong options.json (rỗng nếu không có) */
    public function list(string $key): array
    {
        return $this->options[$key] ?? [];
    }

    /** Giá trị có nằm trong danh sách $key của options.json không. */
    public function isOption(string $key, string $value): bool
    {
        return in_array($value, $this->options[$key] ?? [], true);
    }

    /** Dịch vụ có phần kho (danh sách service_warehouse trong options.json). */
    public function needsWarehouse(string $service): bool
    {
        return $this->isOption('service_warehouse', $service);
    }

    /** Dịch vụ có phần vận tải (danh sách service_transport trong options.json). */
    public function needsTransport(string $service): bool
    {
        return $this->isOption('service_transport', $service);
    }

    /** Dịch vụ hỏi thêm hải quan, kéo container từ cảng (service_aio, SPEC R18 mục 9b). */
    public function needsAio(string $service): bool
    {
        return $this->isOption('service_aio', $service);
    }

    /**
     * @param array<string, mixed> $input
     * @return list<string> các ô sai theo FIELD_ORDER; rỗng là hợp lệ
     */
    public function validate(array $input): array
    {
        $bad = [];
        $s = static fn (string $k): string => is_string($input[$k] ?? null) ? self::trim($input[$k]) : '';
        $list = static function (string $k) use ($input): array {
            $v = $input[$k] ?? null;
            if (is_string($v)) {
                return $v === '' ? [] : [$v];
            }
            return is_array($v) ? array_values(array_filter($v, 'is_string')) : [];
        };
        $oneOf = fn (string $v, string $key): bool => in_array($v, $this->options[$key], true);
        $route = fn (string $from, string $to): bool =>
            $oneOf($from, 'city') && $oneOf($to, 'city') && $from !== $to;

        $service = $s('service');
        if (!$oneOf($service, 'service')) {
            $bad[] = 'service';
        }

        if ($this->needsWarehouse($service)) {
            if (!$oneOf($s('wh_unit'), 'wh_unit')) $bad[] = 'wh_unit';
            if (!self::posInt($s('wh_qty'), 1_000_000)) $bad[] = 'wh_qty';
            if (!self::posInt($s('wh_months'), 120)) $bad[] = 'wh_months';
            if ($service === 'warehouse' && !$oneOf($s('wh_cargo'), 'wh_cargo')) $bad[] = 'wh_cargo';
            if (!$oneOf($s('wh_services'), 'wh_services')) $bad[] = 'wh_services';
            if (!self::optDate($s('wh_movein'))) $bad[] = 'wh_movein';
            if (!preg_match('/^([a-z0-9-]{1,60})?$/', $s('wh_warehouse'))) $bad[] = 'wh_warehouse';
            if (self::len($s('wh_notes')) > self::MAX_TEXT) $bad[] = 'wh_notes';
        }

        if ($this->needsTransport($service)) {
            $tr = $list('tr');
            if ($tr === [] || array_diff($tr, $this->options['tr']) !== []) $bad[] = 'tr';
            if (in_array('FCL', $tr, true)) {
                if (!$route($s('fcl_from'), $s('fcl_to'))) $bad[] = 'fcl_route';
                if (!$oneOf($s('fcl_size'), 'fcl_size')) $bad[] = 'fcl_size';
                if (!self::optInt($s('fcl_qty'))) $bad[] = 'fcl_qty';
            }
            if (in_array('LCL', $tr, true)) {
                if (!$route($s('lcl_from'), $s('lcl_to'))) $bad[] = 'lcl_route';
                $n = self::len($s('lcl_vol'));
                if ($n < 1 || $n > 100) $bad[] = 'lcl_vol';
                if (!self::optInt($s('lcl_qty'))) $bad[] = 'lcl_qty';
            }
            if (in_array('FTL', $tr, true)) {
                if (!$oneOf($s('ftl_to'), 'ftl_to')) $bad[] = 'ftl_to';
                if (!$oneOf($s('ftl_truck'), 'ftl_truck')) $bad[] = 'ftl_truck';
                if (!self::optInt($s('ftl_trips'))) $bad[] = 'ftl_trips';
            }
            if (in_array('LTL', $tr, true)) {
                if (!$oneOf($s('ltl_route'), 'ltl_route')) $bad[] = 'ltl_route';
                $n = self::len($s('ltl_load'));
                if ($n < 2 || $n > 100) $bad[] = 'ltl_load';
            }
            if (!self::optDate($s('tr_date'))) $bad[] = 'tr_date';
            if (!$oneOf($s('tr_start'), 'tr_start')) $bad[] = 'tr_start';
            if (!$oneOf($s('tr_volume'), 'tr_volume')) $bad[] = 'tr_volume';

            $cargo = $list('cargo');
            if (
                $cargo === []
                || array_diff($cargo, $this->options['cargo']) !== []
                || (in_array('Other', $cargo, true) && self::len($s('cargo_other')) < 2)
            ) {
                $bad[] = 'cargo';
            }
            if (array_diff($list('special'), $this->options['special']) !== []) $bad[] = 'special';
            $n = self::len($s('need'));
            if ($n < 10 || $n > self::MAX_TEXT) $bad[] = 'need';
        }

        if ($this->needsAio($service)) {
            // Ô tick: không gửi (client cũ) hoặc rỗng là không cần, "yes" là cần.
            if (!in_array($s('aio_customs'), ['', 'yes'], true)) $bad[] = 'aio_customs';
            if (!in_array($s('aio_haulage'), ['', 'yes'], true)) $bad[] = 'aio_haulage';
            if ($s('aio_port') !== '' && !$oneOf($s('aio_port'), 'aio_port')) $bad[] = 'aio_port';
        }

        $n = self::len($s('name'));
        if ($n < 2 || $n > 100) $bad[] = 'name';
        if ($s('department') !== '' && !$oneOf($s('department'), 'department')) $bad[] = 'department';
        $n = self::len($s('company'));
        if ($n < 2 || $n > 200) $bad[] = 'company';
        if (!self::isVnMobile($s('phone'))) $bad[] = 'phone';
        if (!self::isEmail($s('email'))) $bad[] = 'email';
        if (!$oneOf($s('channel'), 'channel')) $bad[] = 'channel';
        if ($s('consent') !== 'yes') $bad[] = 'consent';

        return array_values(array_filter(self::FIELD_ORDER, static fn ($f) => in_array($f, $bad, true)));
    }

    public static function isVnMobile(string $v): bool
    {
        return (bool) preg_match('/^(0|\+?84)(3|5|7|8|9)\d{8}$/', (string) preg_replace('/[\s.\-()]/', '', $v));
    }

    public static function isEmail(string $v): bool
    {
        return self::len($v) <= 200 && (bool) preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u', $v);
    }

    private static function trim(string $v): string
    {
        // Giống String.prototype.trim: bỏ khoảng trắng Unicode hai đầu.
        return (string) preg_replace('/^[\s\x{FEFF}\x{A0}]+|[\s\x{FEFF}\x{A0}]+$/u', '', $v);
    }

    private static function len(string $v): int
    {
        // Độ dài theo đơn vị UTF-16, như .length trong JavaScript.
        return intdiv(strlen((string) mb_convert_encoding($v, 'UTF-16LE', 'UTF-8')), 2);
    }

    private static function posInt(string $v, int $max): bool
    {
        return (bool) preg_match('/^\d+$/', $v) && (int) $v >= 1 && (int) $v <= $max;
    }

    private static function optInt(string $v): bool
    {
        return $v === '' || self::posInt($v, 100000);
    }

    private static function optDate(string $v): bool
    {
        return $v === '' || (bool) preg_match('/^\d{4}-\d{2}-\d{2}$/', $v);
    }
}
