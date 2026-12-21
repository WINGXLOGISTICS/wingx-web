<?php

declare(strict_types=1);

namespace Wingx\Tests;

use PHPUnit\Framework\TestCase;

/**
 * Hosting không chạy composer: lead.php, contact.php... chỉ có các class mà bootstrap.php nạp tay.
 * PHPUnit dùng autoload của composer nên không thấy class bị quên (lỗi thật 21/12/2026: thiếu
 * LeadSource, mọi form báo giá hợp lệ trả lỗi "server"). Ca này nạp bootstrap.php trong một tiến trình
 * PHP riêng, không autoload, rồi kiểm tra mọi file trong api/src đều đã được nạp.
 */
final class BootstrapTest extends TestCase
{
    public function testBootstrapLoadsEveryClassInSrcWithoutComposer(): void
    {
        $api = dirname(__DIR__);
        $classes = array_map(
            static fn (string $f): string => 'Wingx\\' . basename($f, '.php'),
            glob($api . '/src/*.php') ?: [],
        );
        self::assertNotEmpty($classes);

        $code = 'require ' . var_export($api . '/bootstrap.php', true) . ';'
            . '$missing = [];'
            . 'foreach (' . var_export($classes, true) . ' as $c) {'
            . ' if (!class_exists($c, false) && !interface_exists($c, false) && !trait_exists($c, false)) { $missing[] = $c; }'
            . '}'
            . 'echo json_encode($missing);';
        $cmd = escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg($code) . ' 2>&1';
        exec($cmd, $out, $status);
        $text = implode("\n", $out);

        self::assertSame(0, $status, $text);
        self::assertSame([], json_decode($text, true), 'bootstrap.php chưa nạp: ' . $text);
    }
}
