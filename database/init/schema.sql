-- Schema initialization for QuanLyCaNhan (top-level database folder)
-- This file will create basic tables used by the application.
-- It is safe to run multiple times (uses IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar VARCHAR(500),
    status ENUM('ACTIVE','LOCKED','DISABLED','PENDING') NOT NULL DEFAULT 'PENDING',
    role ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
    two_factor_enabled TINYINT(1) NOT NULL DEFAULT 0,
    two_factor_secret VARCHAR(255),
    locked_until DATETIME,
    failed_login_attempts INT NOT NULL DEFAULT 0,
    language VARCHAR(10) NOT NULL DEFAULT 'vi',
    theme VARCHAR(10) NOT NULL DEFAULT 'light',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT idx_users_email UNIQUE (email),
    INDEX idx_users_status (status),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50),
    color VARCHAR(20),
    type VARCHAR(20) NOT NULL DEFAULT 'expense',
    description VARCHAR(500),
    system_default TINYINT(1) NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_categories_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_categories_user (user_id),
    INDEX idx_categories_system_default (system_default)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    transaction_date DATE NOT NULL,
    note VARCHAR(500),
    receipt_image VARCHAR(500),
    location VARCHAR(200),
    created_by ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
    created_by_admin_id BIGINT,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_transactions_category FOREIGN KEY (category_id) REFERENCES categories(id),
    INDEX idx_transactions_user_date (user_id, transaction_date),
    INDEX idx_transactions_category (category_id),
    INDEX idx_transactions_date (transaction_date),
    INDEX idx_transactions_user_category_date (user_id, category_id, transaction_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    sender_admin_id BIGINT NULL,
    sender_name VARCHAR(100) NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    type ENUM('INFO','WARNING','ERROR','SUCCESS') NOT NULL DEFAULT 'INFO',
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    link VARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notifications_user_read (user_id, is_read),
    INDEX idx_notifications_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS admin_activity_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT NOT NULL,
    admin_email VARCHAR(100),
    action VARCHAR(100) NOT NULL,
    description VARCHAR(1000),
    target_id BIGINT,
    target_type VARCHAR(50),
    ip_address VARCHAR(50),
    user_agent VARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_admin_logs_admin_id (admin_id),
    INDEX idx_admin_logs_action (action),
    INDEX idx_admin_logs_target (target_id, target_type),
    INDEX idx_admin_logs_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
    seo_title VARCHAR(500) NULL,
    meta_description VARCHAR(500) NULL,
    focus_keyword VARCHAR(200) NULL,
    thumbnail_alt VARCHAR(500) NULL,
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

CREATE TABLE IF NOT EXISTS recurring_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'VND',
    frequency VARCHAR(20) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    last_executed_date DATE NULL,
    note VARCHAR(500) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_recurring_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_recurring_category FOREIGN KEY (category_id) REFERENCES categories(id),
    INDEX idx_recurring_user (user_id),
    INDEX idx_recurring_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional: seed default categories
INSERT IGNORE INTO categories (name, type, icon, color, description, system_default, sort_order, deleted) VALUES
    ('Ăn uống','expense', '🍔','#F87171', 'Cơm, trà sữa, ăn vặt', 1, 1, 0),
    ('Đi lại','expense', '🚌','#60A5FA', 'Xăng xe, Grab, vé tàu', 1, 2, 0),
    ('Mua sắm','expense', '🛍️','#FBBF24', 'Quần áo, mỹ phẩm', 1, 3, 0),
    ('Nhà cửa','expense', '🏠','#34D399', 'Tiền nhà, điện nước, internet', 1, 4, 0),
    ('Sức khỏe','expense', '💊','#A78BFA', 'Gym, thuốc, khám bệnh', 1, 5, 0),
    ('Giáo dục','expense', '📚','#F472B6', 'Học phí, sách vở, khóa học', 1, 6, 0),
    ('Giải trí','expense', '🎮','#FB7185', 'Xem phim, du lịch, tụ tập', 1, 7, 0),
    ('Lương','income',  '💰','#10B981', 'Tiền lương hàng tháng', 1, 1, 0),
    ('Thưởng','income',  '🎁','#F59E0B', 'Thưởng cuối năm, quà tặng', 1, 2, 0),
    ('Đầu tư','income',  '📈','#8B5CF6', 'Cổ phiếu, lãi suất', 1, 3, 0),
    ('Khác','expense', '⋯','#6B7280', 'Chi tiêu khác', 1, 99, 0);



