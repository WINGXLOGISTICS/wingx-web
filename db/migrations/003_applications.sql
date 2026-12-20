-- Hồ sơ ứng tuyển từ form /careers/<slug>/#apply (SPEC R15 mục 6). File CV nằm ngoài public_html, tên <ref>.pdf.
-- Xóa sau 12 tháng (SPEC R15 mục 7). Lượt gửi form dùng chung bảng lead_attempts.
CREATE TABLE applications (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ref VARCHAR(20) NULL,
  job_slug VARCHAR(100) NOT NULL,
  email VARCHAR(200) NOT NULL,
  payload JSON NOT NULL,
  consent_at DATETIME NOT NULL,
  ip_hash CHAR(64) NOT NULL,
  user_agent VARCHAR(300) NULL,
  created_at DATETIME NOT NULL,
  forwarded_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY applications_ref (ref),
  KEY applications_created (created_at),
  KEY applications_forwarded (forwarded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
