-- Tin nhắn từ form "Cần hỗ trợ?" ở trang Liên hệ (SPEC R18 mục 3). Gửi email về info@ và lưu ở đây.
-- Xóa sau 12 tháng (ContactRetention, cron purge.php). Lượt gửi form dùng chung bảng lead_attempts.
CREATE TABLE contact_messages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ref VARCHAR(20) NULL,
  topic VARCHAR(30) NOT NULL,
  email VARCHAR(200) NOT NULL,
  payload JSON NOT NULL,
  ip_hash CHAR(64) NOT NULL,
  user_agent VARCHAR(300) NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY contact_messages_ref (ref),
  KEY contact_messages_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
