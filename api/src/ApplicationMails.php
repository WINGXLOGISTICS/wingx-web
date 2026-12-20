<?php

declare(strict_types=1);

namespace Wingx;

/**
 * 2 email sau khi nhận hồ sơ (SPEC R15 mục 6, bước 4), chữ theo canvas Email.dc.html.
 * Chỉ dựng nội dung; ApplyHandler gửi qua Mailer.
 */
final class ApplicationMails
{
    private const MONO = "font-family:'JetBrains Mono',Consolas,monospace";
    private const MUTED = 'color:#4A5170';

    /** Chữ email xác nhận theo ngôn ngữ của trang ứng viên nộp (SPEC R15 mục 6, mục 10). */
    private const APPLICANT = [
        'en' => [
            'subject' => 'We received your application for %s',
            'hi' => 'Hi %s,',
            'intro' => 'Thanks for applying for the %s role at WingX Logistics. Your application arrived at %s.',
            'id' => 'Application ID',
            'next' => 'What happens next',
            'steps' => [
                'We read your CV and your note.',
                'If it looks like a fit, we call you for a short phone screen, then set up an interview.',
                'Either way, you will hear back from us by email.',
            ],
            'reply' => 'Need to update your application or ask something? Just reply to this email and include your application ID.',
            'keep' => 'We keep applications for 12 months, then delete them.',
            'team' => 'The WingX Logistics hiring team',
        ],
        'vi' => [
            'subject' => 'WingX Logistics đã nhận hồ sơ ứng tuyển %s của bạn',
            'hi' => 'Chào %s,',
            'intro' => 'Cảm ơn bạn đã ứng tuyển vị trí %s tại WingX Logistics. Chúng tôi nhận được hồ sơ lúc %s.',
            'id' => 'Mã hồ sơ',
            'next' => 'Các bước tiếp theo',
            'steps' => [
                'Chúng tôi đọc CV và lời giới thiệu của bạn.',
                'Nếu hồ sơ phù hợp, chúng tôi gọi điện trao đổi ngắn với bạn, rồi hẹn lịch phỏng vấn.',
                'Dù kết quả thế nào, bạn đều nhận được phản hồi qua email.',
            ],
            'reply' => 'Cần cập nhật hồ sơ hoặc muốn hỏi thêm? Bạn chỉ cần trả lời email này, kèm mã hồ sơ.',
            'keep' => 'Hồ sơ được lưu 12 tháng, sau đó được xóa.',
            'team' => 'Đội ngũ tuyển dụng WingX Logistics',
        ],
    ];

    /**
     * Email xác nhận cho ứng viên, bằng tiếng Anh hoặc tiếng Việt ($lang).
     *
     * @param array<string, string> $a
     * @return array{subject: string, text: string, html: string}
     */
    public static function applicant(array $a, string $orgLine, string $lang = 'en'): array
    {
        $lang = $lang === 'vi' ? 'vi' : 'en';
        $t = self::APPLICANT[$lang];
        $role = $a['job_title'] ?? '';
        $at = new \DateTimeImmutable($a['created_at'] ?? 'now');
        $when = $lang === 'vi'
            ? $at->format('H:i') . ' ngày ' . $at->format('d/m/Y')
            : $at->format('H:i') . ' on ' . $at->format('j M Y');
        $intro = sprintf($t['intro'], $role, $when);
        $steps = $t['steps'];
        $footer = implode(' · ', array_filter([$orgLine, $t['keep']], static fn ($v) => $v !== ''));
        $hi = sprintf($t['hi'], $a['name'] ?? '');

        $text = implode("\n", [
            $hi, '', $intro, '', $t['id'] . ': ' . ($a['ref'] ?? ''), '', $t['next'],
            ...array_map(static fn ($s, $i) => ($i + 1) . '. ' . $s, $steps, array_keys($steps)),
            '', $t['reply'], '', $t['team'], '', '--', $footer,
        ]);

        $e = self::e(...);
        $introHtml = sprintf($e($t['intro']), '<b>' . $e($role) . '</b>', $e($when));
        $stepsHtml = '';
        foreach ($steps as $i => $s) {
            $stepsHtml .= '<p style="margin:0 0 6px">' . ($i + 1) . '. ' . $e($s) . '</p>';
        }
        $html = self::shell(
            '<p>' . $e($hi) . '</p><p>' . $introHtml . '</p>'
            . '<div style="background:#F4F3EF;border-radius:8px;padding:14px 16px;margin:0 0 16px">'
            . '<span style="display:block;font-size:13px;' . self::MUTED . '">' . $e($t['id']) . '</span>'
            . '<span style="display:block;' . self::MONO . ';font-size:18px;margin-top:2px">' . $e($a['ref'] ?? '') . '</span></div>'
            . '<p><b>' . $e($t['next']) . '</b></p>' . $stepsHtml
            . '<p style="margin-top:14px">' . $e($t['reply']) . '</p><p style="margin:0">' . $e($t['team']) . '</p>',
            '<div style="padding:16px 24px;background:#0E1430;color:#C4CDF4;font-size:12px;line-height:1.5">' . $e($footer) . '</div>',
            $lang,
        );
        return ['subject' => sprintf($t['subject'], $role), 'text' => $text, 'html' => $html];
    }

    /**
     * Email báo ứng viên mới cho người tuyển (info@). CV không đính kèm.
     *
     * @param array<string, string> $a
     * @return array{subject: string, text: string, html: string}
     */
    public static function recruiter(array $a, string $cvUrl, string $sheetUrl): array
    {
        $contact = implode(' · ', array_filter([$a['email'] ?? '', $a['phone'] ?? ''], static fn ($v) => $v !== ''));
        $rows = [
            'Application ID' => $a['ref'] ?? '',
            'Role' => $a['job_title'] ?? '',
            'Name' => $a['name'] ?? '',
            'Contact' => $contact,
            'Portfolio or LinkedIn' => $a['link'] ?? '',
            'Heard about us via' => $a['found_via'] ?? '',
            'Why a fit' => $a['why'] ?? '',
            // Ứng viên nộp ở trang tiếng Việt: email xác nhận đã gửi bằng tiếng Việt.
            'Language' => ($a['lang'] ?? '') === 'vi' ? 'Vietnamese' : '',
        ];
        $rows = array_filter($rows, static fn ($v) => $v !== '');
        $note = $cvUrl !== ''
            ? 'The CV is not attached to this email. Only people with access to the Drive folder can open it.'
            : 'The CV is not attached to this email. The CV is on the web server; it reaches the Drive folder once the sheet is back up.';

        $text = implode("\n", [
            ...array_map(static fn ($k, $v) => "$k: $v", array_keys($rows), $rows),
            '',
            ...($cvUrl !== '' ? ['Open CV in Drive: ' . $cvUrl] : []),
            ...($sheetUrl !== '' ? ['Open applicant sheet: ' . $sheetUrl] : []),
            '',
            $note,
        ]);

        $e = self::e(...);
        $cell = 'padding:8px 0;border-bottom:1px solid #E4E4E7';
        $table = '';
        foreach ($rows as $k => $v) {
            $table .= '<tr><th scope="row" style="text-align:left;font-weight:500;' . self::MUTED . ';' . $cell . ';width:140px;vertical-align:top">' . $e($k) . '</th>'
                . '<td style="' . $cell . ($k === 'Application ID' ? ';' . self::MONO : '') . '">' . $e($v) . '</td></tr>';
        }
        $buttons = '';
        if ($cvUrl !== '') {
            $buttons .= '<a href="' . $e($cvUrl) . '" style="display:inline-block;padding:12px 18px;margin:0 12px 12px 0;background:#C43A0E;color:#FFFFFF;font-weight:600;text-decoration:none;border-radius:8px">Open CV in Drive</a>';
        }
        if ($sheetUrl !== '') {
            $buttons .= '<a href="' . $e($sheetUrl) . '" style="display:inline-block;padding:11px 18px;margin:0 0 12px;border:1px solid #0E1430;color:#0E1430;font-weight:600;text-decoration:none;border-radius:8px">Open applicant sheet</a>';
        }
        $html = self::shell(
            '<table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">' . $table . '</table>'
            . ($buttons !== '' ? '<div style="margin-top:24px">' . $buttons . '</div>' : '')
            . '<p style="margin:20px 0 0;font-size:13px;' . self::MUTED . '">' . $e($note) . '</p>',
            '',
        );
        $subject = '[New applicant] ' . ($a['job_title'] ?? '') . ' · ' . ($a['name'] ?? '');
        return ['subject' => $subject, 'text' => $text, 'html' => $html];
    }

    /** Khung HTML chung của email WingX (dùng lại ở ContactMails). */
    public static function shell(string $body, string $footer, string $lang = 'en'): string
    {
        return '<!doctype html><html lang="' . $lang . '"><body style="margin:0;background:#F4F3EF">'
            . '<div style="max-width:600px;margin:0 auto;background:#FFFFFF;font-family:\'Be Vietnam Pro\',Arial,sans-serif;font-size:15px;line-height:1.6;color:#0E1430">'
            . '<div style="height:4px;background:#F24405"></div>'
            . '<div style="padding:28px 24px">'
            . '<p style="margin:0 0 20px;font-weight:700;font-size:18px">WingX Logistics</p>'
            . $body . '</div>' . $footer . '</div></body></html>';
    }

    public static function e(string $s): string
    {
        return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
}
