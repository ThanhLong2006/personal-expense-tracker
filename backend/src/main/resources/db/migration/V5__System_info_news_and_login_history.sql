-- V5: Bảng cấu hình/thông tin hệ thống, bài viết tin tức và lịch sử đăng nhập
-- Idempotent (an toàn khi chạy lại)

CREATE TABLE IF NOT EXISTS system_settings (
    setting_key VARCHAR(100) NOT NULL PRIMARY KEY,
    setting_value TEXT NULL,
    setting_group VARCHAR(50) NOT NULL,
    description VARCHAR(500) NULL,
    updated_by_admin_id BIGINT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_system_settings_group (setting_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS news_articles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(220) NOT NULL UNIQUE,
    title VARCHAR(300) NOT NULL,
    summary VARCHAR(1000) NULL,
    content TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    thumbnail_url VARCHAR(500) NULL,
    author_name VARCHAR(120) NULL,
    read_time VARCHAR(50) NULL,
    tags VARCHAR(300) NULL,
    featured TINYINT(1) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED',
    views_count BIGINT NOT NULL DEFAULT 0,
    created_by_admin_id BIGINT NULL,
    published_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_news_status (status),
    INDEX idx_news_category (category),
    INDEX idx_news_published_at (published_at),
    INDEX idx_news_featured (featured)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    email VARCHAR(150) NOT NULL,
    full_name VARCHAR(120) NULL,
    role VARCHAR(20) NULL,
    status VARCHAR(20) NOT NULL,
    failure_reason VARCHAR(500) NULL,
    ip_address VARCHAR(64) NULL,
    user_agent VARCHAR(500) NULL,
    device_info VARCHAR(150) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_login_history_user_id (user_id),
    INDEX idx_login_history_email (email),
    INDEX idx_login_history_status (status),
    INDEX idx_login_history_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO system_settings (setting_key, setting_value, setting_group, description) VALUES
    ('app.version', '1.0.0', 'VERSION', 'Phiên bản phần mềm hiện tại'),
    ('app.release_date', '2026-12-14', 'VERSION', 'Ngày phát hành phiên bản hiện tại'),
    ('app.release_notes', 'Phiên bản chính thức MeMe Finance 1.0.0 với AI dự báo chi tiêu, quản lý danh mục thông minh và trung tâm quản trị hệ thống.', 'VERSION', 'Ghi chú phát hành'),
    ('brand.system_name', 'MeMe', 'BRANDING', 'Tên hiển thị chính thức của hệ thống'),
    ('brand.short_name', 'QLCTCN', 'BRANDING', 'Tên viết tắt hệ thống'),
    ('brand.logo_url', '/image/logomeme.png', 'BRANDING', 'Đường dẫn logo hệ thống'),
    ('brand.favicon_url', '', 'BRANDING', 'Đường dẫn biểu tượng trình duyệt (Favicon)'),
    ('website.title', 'MeMe - Quản Lý Chi Tiêu Cá Nhân', 'WEBSITE', 'Tiêu đề website'),
    ('website.slogan', 'Quản lý tài chính cá nhân thế hệ mới', 'WEBSITE', 'Khẩu hiệu hiển thị trên website'),
    ('website.description', 'Giải pháp ghi chép chi tiêu, thiết lập ngân sách thông minh và dự báo tài chính cá nhân giúp bạn hình thành thói quen tích lũy bền vững.', 'WEBSITE', 'Mô tả ngắn về website'),
    ('website.contact_email', 'support@memefinance.vn', 'WEBSITE', 'Email hỗ trợ công khai'),
    ('website.contact_phone', '1900 6868 (08:00 - 21:00)', 'WEBSITE', 'Hotline hỗ trợ'),
    ('website.contact_address', 'TP. Hồ Chí Minh & Hà Nội, Việt Nam', 'WEBSITE', 'Địa chỉ liên hệ'),
    ('website.support_hours', '08:00 - 21:00 (Thứ 2 - Chủ nhật)', 'WEBSITE', 'Thời gian hỗ trợ'),
    ('website.facebook_url', 'https://facebook.com', 'WEBSITE', 'Liên kết Fanpage Facebook'),
    ('website.copyright_text', '© 2026 MeMe. Bảo lưu mọi quyền.', 'WEBSITE', 'Thông tin bản quyền ở footer'),
    ('website.seo_keywords', 'quản lý chi tiêu, tài chính cá nhân, ngân sách, tiết kiệm, MeMe', 'WEBSITE', 'Từ khóa SEO'),
    ('config.maintenance_mode', 'false', 'CONFIG', 'Bật/tắt chế độ bảo trì hệ thống'),
    ('config.maintenance_message', 'Hệ thống đang bảo trì nâng cấp định kỳ. Vui lòng quay lại sau ít phút.', 'CONFIG', 'Thông báo khi bảo trì'),
    ('config.allow_registration', 'true', 'CONFIG', 'Cho phép người dùng mới đăng ký tài khoản'),
    ('config.require_otp_verification', 'true', 'CONFIG', 'Yêu cầu xác thực OTP khi đăng ký'),
    ('config.max_login_attempts', '5', 'CONFIG', 'Số lần đăng nhập sai tối đa trước khi khóa tạm thời'),
    ('config.lockout_duration_minutes', '2', 'CONFIG', 'Thời gian khóa tài khoản cơ bản (phút)'),
    ('config.session_timeout_minutes', '1440', 'CONFIG', 'Thời gian phiên đăng nhập (phút)'),
    ('config.max_upload_size_mb', '5', 'CONFIG', 'Dung lượng file ảnh tải lên tối đa (MB)'),
    ('config.default_language', 'vi', 'CONFIG', 'Ngôn ngữ mặc định'),
    ('config.default_theme', 'light', 'CONFIG', 'Giao diện mặc định'),
    ('config.auto_backup_enabled', 'true', 'CONFIG', 'Bật sao lưu dữ liệu tự động định kỳ'),
    ('config.backup_retention_days', '30', 'CONFIG', 'Số ngày lưu trữ bản sao lưu'),
    ('config.email_notification_enabled', 'true', 'CONFIG', 'Bật gửi thông báo qua email');
