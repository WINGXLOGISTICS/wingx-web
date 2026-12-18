-- Mỗi lần gửi báo giá cho khách từ dashboard (R5b). Lưu đúng nội dung đã gửi.
CREATE TABLE quote_sends (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ref VARCHAR(20) NOT NULL,
  sent_to VARCHAR(200) NOT NULL,
  sent_by VARCHAR(200) NOT NULL,
  subject VARCHAR(300) NOT NULL,
  body_text MEDIUMTEXT NOT NULL,
  body_html MEDIUMTEXT NOT NULL,
  sent_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY quote_sends_ref (ref)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
