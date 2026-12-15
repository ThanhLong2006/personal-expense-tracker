-- V4: Tạo bảng feedbacks và bổ sung cột sender_admin_id, sender_name cho notifications
-- Idempotent (an toàn khi chạy lại)

SET @dbname = DATABASE();

-- 1. Thêm sender_admin_id vào notifications nếu chưa có
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = 'notifications' AND COLUMN_NAME = 'sender_admin_id') > 0,
  'SELECT 1',
  'ALTER TABLE notifications ADD COLUMN sender_admin_id BIGINT NULL AFTER user_id'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2. Thêm sender_name vào notifications nếu chưa có
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = 'notifications' AND COLUMN_NAME = 'sender_name') > 0,
  'SELECT 1',
  'ALTER TABLE notifications ADD COLUMN sender_name VARCHAR(100) NULL AFTER sender_admin_id'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 3. Tạo bảng feedbacks nếu chưa tồn tại
CREATE TABLE IF NOT EXISTS feedbacks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    sender_name VARCHAR(120) NOT NULL,
    sender_email VARCHAR(150) NOT NULL,
    category VARCHAR(100) NULL,
    subject VARCHAR(250) NOT NULL,
    device_info VARCHAR(150) NULL,
    message VARCHAR(2000) NOT NULL,
    source ENUM('USER_APP','WEBSITE') NOT NULL DEFAULT 'USER_APP',
    status ENUM('PENDING','REPLIED') NOT NULL DEFAULT 'PENDING',
    admin_reply VARCHAR(2000) NULL,
    replied_by_admin_id BIGINT NULL,
    replied_by_admin_name VARCHAR(120) NULL,
    replied_at DATETIME NULL,
    email_sent TINYINT(1) NOT NULL DEFAULT 0,
    email_error VARCHAR(500) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_feedbacks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_feedback_status (status),
    INDEX idx_feedback_source (source),
    INDEX idx_feedback_user (user_id),
    INDEX idx_feedback_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
