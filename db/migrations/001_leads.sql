-- Bản sao lead từ form báo giá. Lead chính nằm trong sheet "Leads"; bảng này giữ lại khi Apps Script lỗi.
CREATE TABLE leads (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ref VARCHAR(20) NULL,
  service VARCHAR(20) NOT NULL,
  email VARCHAR(200) NOT NULL,
  payload JSON NOT NULL,
  consent_at DATETIME NOT NULL,
  ip_hash CHAR(64) NOT NULL,
  user_agent VARCHAR(300) NULL,
  created_at DATETIME NOT NULL,
  forwarded_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY leads_ref (ref),
  KEY leads_created (created_at),
  KEY leads_forwarded (forwarded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mỗi lần gửi form (kể cả bị từ chối), để giới hạn số lần gửi mỗi giờ. IP lưu dạng băm.
CREATE TABLE lead_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ip_hash CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY lead_attempts_ip_time (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
