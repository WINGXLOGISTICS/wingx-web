<?php

declare(strict_types=1);

namespace Wingx;

/**
 * 2 email sau khi nhận tin nhắn ở trang Liên hệ (SPEC R18 mục 3): báo cho info@ và trả lời khách
 * "WingX sẽ liên hệ lại sớm nhất có thể". Chỉ dựng nội dung; ContactHandler gửi qua Mailer.
 * Thư cho khách không nhắc lại nội dung khách nhập, để form không thành kênh gửi chữ lạ tới người khác.
 */
final class ContactMails
{
    private const MUTED = 'color:#4A5170';

    private const CUSTOMER = [
        'en' => [
            'subject' => 'We received your message',
            'hi' => 'Hi %s,',
            'intro' => 'Thanks for contacting WingX Logistics about: %s.',
            'promise' => 'WingX will get back to you as soon as possible.',
            'id' => 'Message ID',
            'reply' => 'Want to add something? Just reply to this email and include your message ID.',
            'keep' => 'We keep contact messages for 12 months, then delete them.',
            'team' => 'The WingX Logistics team',
        ],
        'vi' => [
            'subject' => 'WingX Logistics đã nhận tin nhắn của bạn',
            'hi' => 'Chào %s,',
            'intro' => 'Cảm ơn bạn đã liên hệ WingX Logistics về: %s.',
            'promise' => 'WingX sẽ liên hệ lại sớm nhất có thể.',
            'id' => 'Mã tin nhắn',
            'reply' => 'Cần bổ sung thông tin? Bạn chỉ cần trả lời email này, kèm mã tin nhắn.',
            'keep' => 'Tin nhắn liên hệ được lưu 12 tháng, sau đó được xóa.',
            'team' => 'Đội ngũ WingX Logistics',
        ],
    ];

    /**
     * Thư trả lời khách, theo ngôn ngữ của trang khách gửi ($m['lang']).
     *
     * @param array<string, string> $m tin nhắn đã lưu, kèm 'ref' và 'topic_label' theo ngôn ngữ khách
     * @return array{subject: string, text: string, html: string}
     */
    public static function customer(array $m): array
    {
        $lang = ($m['lang'] ?? '') === 'vi' ? 'vi' : 'en';
        $t = self::CUSTOMER[$lang];
        $hi = sprintf($t['hi'], $m['name'] ?? '');
        $intro = sprintf($t['intro'], $m['topic_label'] ?? '');
        $ref = $m['ref'] ?? '';
        $text = implode("\n", [
            $hi, '', $intro, $t['promise'], '', $t['id'] . ': ' . $ref, '', $t['reply'], '', $t['team'], '', '--', $t['keep'],
        ]);

        $e = ApplicationMails::e(...);
        $html = ApplicationMails::shell(
            '<p>' . $e($hi) . '</p><p>' . $e($intro) . '</p><p><b>' . $e($t['promise']) . '</b></p>'
            . '<div style="background:#F4F3EF;border-radius:8px;padding:14px 16px;margin:0 0 16px">'
            . '<span style="display:block;font-size:13px;' . self::MUTED . '">' . $e($t['id']) . '</span>'
            . '<span style="display:block;font-family:\'JetBrains Mono\',Consolas,monospace;font-size:18px;margin-top:2px">' . $e($ref) . '</span></div>'
            . '<p>' . $e($t['reply']) . '</p><p style="margin:0">' . $e($t['team']) . '</p>',
            '<div style="padding:16px 24px;background:#0E1430;color:#C4CDF4;font-size:12px;line-height:1.5">' . $e($t['keep']) . '</div>',
            $lang,
        );
        return ['subject' => $t['subject'], 'text' => $text, 'html' => $html];
    }

    /**
     * Thư báo tin nhắn mới cho info@ (chữ tiếng Anh như thư báo ứng viên).
     *
     * @param array<string, string> $m tin nhắn đã lưu, kèm 'ref' và 'topic_label' tiếng Anh
     * @return array{subject: string, text: string, html: string}
     */
    public static function internal(array $m): array
    {
        $rows = array_filter([
            'Message ID' => $m['ref'] ?? '',
            'Topic' => $m['topic_label'] ?? '',
            'Name' => $m['name'] ?? '',
            'Company' => $m['company'] ?? '',
            'Email' => $m['email'] ?? '',
            'Phone' => $m['phone'] ?? '',
            'Language' => ($m['lang'] ?? '') === 'vi' ? 'Vietnamese' : 'English',
        ], static fn ($v) => $v !== '');
        $message = $m['message'] ?? '';
        $text = implode("\n", [
            ...array_map(static fn ($k, $v) => "$k: $v", array_keys($rows), $rows),
            '', 'Message:', $message, '', 'Reply to this email to answer the customer (' . ($m['email'] ?? '') . ').',
        ]);

        $e = ApplicationMails::e(...);
        $cell = 'padding:8px 0;border-bottom:1px solid #E4E4E7';
        $table = '';
        foreach ($rows as $k => $v) {
            $table .= '<tr><th scope="row" style="text-align:left;font-weight:500;' . self::MUTED . ';' . $cell . ';width:140px;vertical-align:top">' . $e($k) . '</th>'
                . '<td style="' . $cell . '">' . $e($v) . '</td></tr>';
        }
        $html = ApplicationMails::shell(
            '<table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">' . $table . '</table>'
            . '<p style="margin:20px 0 6px;font-weight:600">Message</p>'
            . '<p style="margin:0;white-space:pre-wrap">' . $e($message) . '</p>',
            '',
        );
        $subject = '[Contact] ' . ($m['topic_label'] ?? '') . ' · ' . ($m['name'] ?? '');
        return ['subject' => $subject, 'text' => $text, 'html' => $html];
    }
}
