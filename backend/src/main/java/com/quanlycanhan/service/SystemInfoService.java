package com.quanlycanhan.service;

import com.quanlycanhan.entity.AdminActivityLog;
import com.quanlycanhan.entity.LoginHistory;
import com.quanlycanhan.entity.NewsArticle;
import com.quanlycanhan.entity.SystemSetting;
import com.quanlycanhan.entity.User;
import com.quanlycanhan.repository.AdminActivityLogRepository;
import com.quanlycanhan.repository.LoginHistoryRepository;
import com.quanlycanhan.repository.NewsArticleRepository;
import com.quanlycanhan.repository.SystemSettingRepository;
import com.quanlycanhan.repository.TransactionRepository;
import com.quanlycanhan.repository.UserRepository;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringBootVersion;
import org.springframework.boot.info.BuildProperties;
import org.springframework.core.env.Environment;
import org.springframework.data.redis.connection.RedisConnection;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;
import java.io.File;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryUsage;
import java.lang.management.OperatingSystemMXBean;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.Statement;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service quản lý thông tin hệ thống, website, tên & logo, cấu hình và trạng thái vận hành.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SystemInfoService {

    private final SystemSettingRepository systemSettingRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final NewsArticleRepository newsArticleRepository;
    private final LoginHistoryRepository loginHistoryRepository;
    private final AdminActivityLogRepository adminActivityLogRepository;
    private final BackupService backupService;
    private final DataSource dataSource;
    private final Environment environment;

    @Autowired(required = false)
    private RedisConnectionFactory redisConnectionFactory;

    @Autowired(required = false)
    private BuildProperties buildProperties;

    @Value("${spring.data.redis.host:localhost}")
    private String redisHost;

    @Value("${spring.data.redis.port:6379}")
    private int redisPort;

    private final Map<String, String> cache = new ConcurrentHashMap<>();
    private volatile long cacheLoadedAt = 0L;
    private static final long CACHE_TTL_MS = 10_000L;

    private static final Map<String, SettingMeta> DEFAULTS = new LinkedHashMap<>();

    static {
        // Version
        putDefault("app.version", "1.0.0", "VERSION", "Phiên bản phần mềm hiện tại");
        putDefault("app.release_date", "2026-12-14", "VERSION", "Ngày phát hành phiên bản hiện tại");
        putDefault("app.release_notes",
                "Phiên bản chính thức MeMe Finance 1.0.0 với AI dự báo chi tiêu, quản lý danh mục thông minh và trung tâm quản trị hệ thống.",
                "VERSION", "Ghi chú phát hành");

        // Branding
        putDefault("brand.system_name", "MeMe", "BRANDING", "Tên hiển thị chính thức của hệ thống");
        putDefault("brand.short_name", "QLCTCN", "BRANDING", "Tên viết tắt hệ thống");
        putDefault("brand.logo_url", "/image/logomeme.png", "BRANDING", "Đường dẫn logo hệ thống");
        putDefault("brand.favicon_url", "", "BRANDING", "Đường dẫn biểu tượng trình duyệt (Favicon)");

        // Website
        putDefault("website.title", "MeMe - Quản Lý Chi Tiêu Cá Nhân", "WEBSITE", "Tiêu đề website");
        putDefault("website.slogan", "Quản lý tài chính cá nhân thế hệ mới", "WEBSITE", "Khẩu hiệu hiển thị trên website");
        putDefault("website.description",
                "Giải pháp ghi chép chi tiêu, thiết lập ngân sách thông minh và dự báo tài chính cá nhân giúp bạn hình thành thói quen tích lũy bền vững.",
                "WEBSITE", "Mô tả ngắn về website");
        putDefault("website.contact_email", "support@memefinance.vn", "WEBSITE", "Email hỗ trợ công khai");
        putDefault("website.contact_phone", "1900 6868 (08:00 - 21:00)", "WEBSITE", "Hotline hỗ trợ");
        putDefault("website.contact_address", "TP. Hồ Chí Minh & Hà Nội, Việt Nam", "WEBSITE", "Địa chỉ liên hệ");
        putDefault("website.support_hours", "08:00 - 21:00 (Thứ 2 - Chủ nhật)", "WEBSITE", "Thời gian hỗ trợ");
        putDefault("website.facebook_url", "https://facebook.com", "WEBSITE", "Liên kết Fanpage Facebook");
        putDefault("website.copyright_text", "© 2026 MeMe. Bảo lưu mọi quyền.", "WEBSITE", "Thông tin bản quyền ở footer");
        putDefault("website.seo_keywords", "quản lý chi tiêu, tài chính cá nhân, ngân sách, tiết kiệm, MeMe", "WEBSITE", "Từ khóa SEO");

        // Config
        putDefault("config.maintenance_mode", "false", "CONFIG", "Bật/tắt chế độ bảo trì hệ thống");
        putDefault("config.maintenance_message", "Hệ thống đang bảo trì nâng cấp định kỳ. Vui lòng quay lại sau ít phút.", "CONFIG", "Thông báo khi bảo trì");
        putDefault("config.allow_registration", "true", "CONFIG", "Cho phép người dùng mới đăng ký tài khoản");
        putDefault("config.require_otp_verification", "true", "CONFIG", "Yêu cầu xác thực OTP khi đăng ký");
        putDefault("config.max_login_attempts", "5", "CONFIG", "Số lần đăng nhập sai tối đa trước khi khóa tạm thời");
        putDefault("config.lockout_duration_minutes", "2", "CONFIG", "Thời gian khóa tài khoản cơ bản (phút)");
        putDefault("config.session_timeout_minutes", "1440", "CONFIG", "Thời gian phiên đăng nhập (phút)");
        putDefault("config.max_upload_size_mb", "5", "CONFIG", "Dung lượng file ảnh tải lên tối đa (MB)");
        putDefault("config.default_language", "vi", "CONFIG", "Ngôn ngữ mặc định");
        putDefault("config.default_theme", "light", "CONFIG", "Giao diện mặc định");
        putDefault("config.auto_backup_enabled", "true", "CONFIG", "Bật sao lưu dữ liệu tự động định kỳ");
        putDefault("config.backup_retention_days", "30", "CONFIG", "Số ngày lưu trữ bản sao lưu");
        putDefault("config.email_notification_enabled", "true", "CONFIG", "Bật gửi thông báo qua email");
    }

    private static void putDefault(String key, String value, String group, String description) {
        DEFAULTS.put(key, new SettingMeta(value, group, description));
    }

    private record SettingMeta(String defaultValue, String group, String description) {}

    // ==================== INTERNAL SNAPSHOT HELPERS ====================

    private Map<String, String> loadSettingsMap() {
        long now = System.currentTimeMillis();
        if (!cache.isEmpty() && (now - cacheLoadedAt) < CACHE_TTL_MS) {
            return cache;
        }
        Map<String, String> merged = new LinkedHashMap<>();
        DEFAULTS.forEach((k, meta) -> merged.put(k, meta.defaultValue()));
        try {
            for (SystemSetting s : systemSettingRepository.findAll()) {
                if (s.getSettingKey() != null && s.getSettingValue() != null) {
                    merged.put(s.getSettingKey(), s.getSettingValue());
                }
            }
        } catch (Exception e) {
            log.warn("Không thể đọc bảng system_settings, dùng giá trị mặc định: {}", e.getMessage());
        }
        cache.clear();
        cache.putAll(merged);
        cacheLoadedAt = now;
        return cache;
    }

    private void invalidateCache() {
        cacheLoadedAt = 0L;
        cache.clear();
    }

    private String getSetting(Map<String, String> map, String key) {
        SettingMeta meta = DEFAULTS.get(key);
        String fallback = meta != null ? meta.defaultValue() : "";
        return map.getOrDefault(key, fallback);
    }

    private boolean parseBool(String value, boolean fallback) {
        if (value == null || value.isBlank()) return fallback;
        return Boolean.parseBoolean(value.trim());
    }

    private int parseInt(String value, int fallback, int min, int max) {
        if (value == null || value.isBlank()) return fallback;
        try {
            int parsed = Integer.parseInt(value.trim());
            return Math.max(min, Math.min(max, parsed));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private void saveSetting(String key, String value, Long adminId) {
        SettingMeta meta = DEFAULTS.get(key);
        String group = meta != null ? meta.group() : "CONFIG";
        String description = meta != null ? meta.description() : null;

        SystemSetting entity = systemSettingRepository.findById(key)
                .orElse(SystemSetting.builder()
                        .settingKey(key)
                        .settingGroup(group)
                        .description(description)
                        .build());
        entity.setSettingGroup(group);
        if (entity.getDescription() == null) {
            entity.setDescription(description);
        }
        entity.setSettingValue(value != null ? value.trim() : "");
        entity.setUpdatedByAdminId(adminId);
        systemSettingRepository.save(entity);
    }

    private void logAdminAction(Long adminId, String adminEmail, String action, String description) {
        try {
            adminActivityLogRepository.save(AdminActivityLog.builder()
                    .adminId(adminId)
                    .adminEmail(adminEmail)
                    .action(action)
                    .description(description)
                    .targetType("SYSTEM")
                    .build());
        } catch (Exception e) {
            log.warn("Không thể ghi admin_activity_logs: {}", e.getMessage());
        }
    }

    // ==================== CONFIG ACCESSORS FOR SERVICES ====================

    public boolean isRegistrationAllowed() {
        return parseBool(getSetting(loadSettingsMap(), "config.allow_registration"), true);
    }

    public boolean isMaintenanceMode() {
        return parseBool(getSetting(loadSettingsMap(), "config.maintenance_mode"), false);
    }

    public boolean isAutoBackupEnabled() {
        return parseBool(getSetting(loadSettingsMap(), "config.auto_backup_enabled"), true);
    }

    public int getMaxLoginAttempts(int fallback) {
        return parseInt(getSetting(loadSettingsMap(), "config.max_login_attempts"), fallback, 1, 20);
    }

    public int getLockoutDurationMinutes(int fallback) {
        return parseInt(getSetting(loadSettingsMap(), "config.lockout_duration_minutes"), fallback, 1, 1440);
    }

    // ==================== 1. SOFTWARE VERSION INFO ====================

    @Transactional(readOnly = true)
    public VersionInfoDTO getVersionInfo() {
        Map<String, String> map = loadSettingsMap();
        String dbProduct = "Unknown";
        String dbVersion = "Unknown";
        try (Connection conn = dataSource.getConnection()) {
            DatabaseMetaData meta = conn.getMetaData();
            dbProduct = meta.getDatabaseProductName();
            dbVersion = meta.getDatabaseProductVersion();
        } catch (Exception e) {
            log.debug("Could not read DB metadata: {}", e.getMessage());
        }

        long uptimeMs = ManagementFactory.getRuntimeMXBean().getUptime();
        Instant startInstant = Instant.ofEpochMilli(ManagementFactory.getRuntimeMXBean().getStartTime());
        LocalDateTime startedAt = LocalDateTime.ofInstant(startInstant, ZoneId.systemDefault());

        String[] activeProfiles = environment.getActiveProfiles();
        String envLabel = activeProfiles.length > 0 ? String.join(", ", activeProfiles) : "default";

        String artifactVersion = buildProperties != null
                ? buildProperties.getVersion()
                : getSetting(map, "app.version");

        return VersionInfoDTO.builder()
                .appName(getSetting(map, "brand.system_name"))
                .appVersion(getSetting(map, "app.version"))
                .buildVersion(artifactVersion)
                .releaseDate(getSetting(map, "app.release_date"))
                .releaseNotes(getSetting(map, "app.release_notes"))
                .environment(envLabel)
                .javaVersion(System.getProperty("java.version"))
                .javaVendor(System.getProperty("java.vendor"))
                .springBootVersion(SpringBootVersion.getVersion())
                .osName(System.getProperty("os.name"))
                .osVersion(System.getProperty("os.version"))
                .osArch(System.getProperty("os.arch"))
                .databaseProduct(dbProduct)
                .databaseVersion(dbVersion)
                .serverStartedAt(startedAt)
                .uptimeSeconds(uptimeMs / 1000L)
                .uptimeFormatted(formatDuration(uptimeMs))
                .build();
    }

    @Transactional
    public VersionInfoDTO updateVersionInfo(UpdateVersionRequest req, Long adminId, String adminEmail) {
        if (req.getAppVersion() != null && !req.getAppVersion().isBlank()) {
            saveSetting("app.version", req.getAppVersion(), adminId);
        }
        if (req.getReleaseDate() != null) {
            saveSetting("app.release_date", req.getReleaseDate(), adminId);
        }
        if (req.getReleaseNotes() != null) {
            saveSetting("app.release_notes", req.getReleaseNotes(), adminId);
        }
        invalidateCache();
        logAdminAction(adminId, adminEmail, "UPDATE_VERSION_INFO",
                "Cập nhật thông tin phiên bản phần mềm: " + req.getAppVersion());
        return getVersionInfo();
    }

    // ==================== 2. WEBSITE INFO ====================

    @Transactional(readOnly = true)
    public WebsiteInfoDTO getWebsiteInfo() {
        Map<String, String> map = loadSettingsMap();
        return WebsiteInfoDTO.builder()
                .title(getSetting(map, "website.title"))
                .slogan(getSetting(map, "website.slogan"))
                .description(getSetting(map, "website.description"))
                .contactEmail(getSetting(map, "website.contact_email"))
                .contactPhone(getSetting(map, "website.contact_phone"))
                .contactAddress(getSetting(map, "website.contact_address"))
                .supportHours(getSetting(map, "website.support_hours"))
                .facebookUrl(getSetting(map, "website.facebook_url"))
                .copyrightText(getSetting(map, "website.copyright_text"))
                .seoKeywords(getSetting(map, "website.seo_keywords"))
                .build();
    }

    @Transactional
    public WebsiteInfoDTO updateWebsiteInfo(WebsiteInfoDTO req, Long adminId, String adminEmail) {
        if (req.getTitle() != null) saveSetting("website.title", req.getTitle(), adminId);
        if (req.getSlogan() != null) saveSetting("website.slogan", req.getSlogan(), adminId);
        if (req.getDescription() != null) saveSetting("website.description", req.getDescription(), adminId);
        if (req.getContactEmail() != null) saveSetting("website.contact_email", req.getContactEmail(), adminId);
        if (req.getContactPhone() != null) saveSetting("website.contact_phone", req.getContactPhone(), adminId);
        if (req.getContactAddress() != null) saveSetting("website.contact_address", req.getContactAddress(), adminId);
        if (req.getSupportHours() != null) saveSetting("website.support_hours", req.getSupportHours(), adminId);
        if (req.getFacebookUrl() != null) saveSetting("website.facebook_url", req.getFacebookUrl(), adminId);
        if (req.getCopyrightText() != null) saveSetting("website.copyright_text", req.getCopyrightText(), adminId);
        if (req.getSeoKeywords() != null) saveSetting("website.seo_keywords", req.getSeoKeywords(), adminId);
        invalidateCache();
        logAdminAction(adminId, adminEmail, "UPDATE_WEBSITE_INFO", "Cập nhật thông tin website công khai");
        return getWebsiteInfo();
    }

    // ==================== 3. BRANDING (NAME & LOGO) ====================

    @Transactional(readOnly = true)
    public BrandingInfoDTO getBrandingInfo() {
        Map<String, String> map = loadSettingsMap();
        return BrandingInfoDTO.builder()
                .systemName(getSetting(map, "brand.system_name"))
                .shortName(getSetting(map, "brand.short_name"))
                .logoUrl(getSetting(map, "brand.logo_url"))
                .faviconUrl(getSetting(map, "brand.favicon_url"))
                .build();
    }

    @Transactional
    public BrandingInfoDTO updateBrandingInfo(BrandingInfoDTO req, Long adminId, String adminEmail) {
        if (req.getSystemName() != null && !req.getSystemName().isBlank()) {
            saveSetting("brand.system_name", req.getSystemName(), adminId);
        }
        if (req.getShortName() != null) {
            saveSetting("brand.short_name", req.getShortName(), adminId);
        }
        if (req.getLogoUrl() != null && !req.getLogoUrl().isBlank()) {
            saveSetting("brand.logo_url", req.getLogoUrl(), adminId);
        }
        if (req.getFaviconUrl() != null) {
            saveSetting("brand.favicon_url", req.getFaviconUrl(), adminId);
        }
        invalidateCache();
        logAdminAction(adminId, adminEmail, "UPDATE_BRANDING",
                "Cập nhật tên/logo hệ thống: " + req.getSystemName());
        return getBrandingInfo();
    }

    @Transactional
    public BrandingInfoDTO updateLogoUrl(String logoUrl, Long adminId, String adminEmail) {
        saveSetting("brand.logo_url", logoUrl, adminId);
        invalidateCache();
        logAdminAction(adminId, adminEmail, "UPDATE_SYSTEM_LOGO", "Cập nhật logo hệ thống: " + logoUrl);
        return getBrandingInfo();
    }

    // ==================== 4. SYSTEM CONFIGURATION ====================

    @Transactional(readOnly = true)
    public SystemConfigDTO getSystemConfig() {
        Map<String, String> map = loadSettingsMap();
        return SystemConfigDTO.builder()
                .maintenanceMode(parseBool(getSetting(map, "config.maintenance_mode"), false))
                .maintenanceMessage(getSetting(map, "config.maintenance_message"))
                .allowRegistration(parseBool(getSetting(map, "config.allow_registration"), true))
                .requireOtpVerification(parseBool(getSetting(map, "config.require_otp_verification"), true))
                .maxLoginAttempts(parseInt(getSetting(map, "config.max_login_attempts"), 5, 1, 20))
                .lockoutDurationMinutes(parseInt(getSetting(map, "config.lockout_duration_minutes"), 2, 1, 1440))
                .sessionTimeoutMinutes(parseInt(getSetting(map, "config.session_timeout_minutes"), 1440, 15, 43200))
                .maxUploadSizeMb(parseInt(getSetting(map, "config.max_upload_size_mb"), 5, 1, 50))
                .defaultLanguage(getSetting(map, "config.default_language"))
                .defaultTheme(getSetting(map, "config.default_theme"))
                .autoBackupEnabled(parseBool(getSetting(map, "config.auto_backup_enabled"), true))
                .backupRetentionDays(parseInt(getSetting(map, "config.backup_retention_days"), 30, 1, 365))
                .emailNotificationEnabled(parseBool(getSetting(map, "config.email_notification_enabled"), true))
                .build();
    }

    @Transactional
    public SystemConfigDTO updateSystemConfig(SystemConfigDTO req, Long adminId, String adminEmail) {
        if (req.getMaintenanceMode() != null) {
            saveSetting("config.maintenance_mode", String.valueOf(req.getMaintenanceMode()), adminId);
        }
        if (req.getMaintenanceMessage() != null) {
            saveSetting("config.maintenance_message", req.getMaintenanceMessage(), adminId);
        }
        if (req.getAllowRegistration() != null) {
            saveSetting("config.allow_registration", String.valueOf(req.getAllowRegistration()), adminId);
        }
        if (req.getRequireOtpVerification() != null) {
            saveSetting("config.require_otp_verification", String.valueOf(req.getRequireOtpVerification()), adminId);
        }
        if (req.getMaxLoginAttempts() != null) {
            int val = Math.max(1, Math.min(20, req.getMaxLoginAttempts()));
            saveSetting("config.max_login_attempts", String.valueOf(val), adminId);
        }
        if (req.getLockoutDurationMinutes() != null) {
            int val = Math.max(1, Math.min(1440, req.getLockoutDurationMinutes()));
            saveSetting("config.lockout_duration_minutes", String.valueOf(val), adminId);
        }
        if (req.getSessionTimeoutMinutes() != null) {
            int val = Math.max(15, Math.min(43200, req.getSessionTimeoutMinutes()));
            saveSetting("config.session_timeout_minutes", String.valueOf(val), adminId);
        }
        if (req.getMaxUploadSizeMb() != null) {
            int val = Math.max(1, Math.min(50, req.getMaxUploadSizeMb()));
            saveSetting("config.max_upload_size_mb", String.valueOf(val), adminId);
        }
        if (req.getDefaultLanguage() != null && ("vi".equals(req.getDefaultLanguage()) || "en".equals(req.getDefaultLanguage()))) {
            saveSetting("config.default_language", req.getDefaultLanguage(), adminId);
        }
        if (req.getDefaultTheme() != null && ("light".equals(req.getDefaultTheme()) || "dark".equals(req.getDefaultTheme()))) {
            saveSetting("config.default_theme", req.getDefaultTheme(), adminId);
        }
        if (req.getAutoBackupEnabled() != null) {
            saveSetting("config.auto_backup_enabled", String.valueOf(req.getAutoBackupEnabled()), adminId);
        }
        if (req.getBackupRetentionDays() != null) {
            int val = Math.max(1, Math.min(365, req.getBackupRetentionDays()));
            saveSetting("config.backup_retention_days", String.valueOf(val), adminId);
        }
        if (req.getEmailNotificationEnabled() != null) {
            saveSetting("config.email_notification_enabled", String.valueOf(req.getEmailNotificationEnabled()), adminId);
        }
        invalidateCache();
        logAdminAction(adminId, adminEmail, "UPDATE_SYSTEM_CONFIG", "Cập nhật cấu hình vận hành hệ thống");
        return getSystemConfig();
    }

    // ==================== 5. SYSTEM OPERATIONAL STATUS ====================

    @Transactional(readOnly = true)
    public SystemStatusDTO getSystemStatus() {
        // Database health & latency
        String dbStatus = "DOWN";
        long dbLatencyMs = -1;
        String dbProduct = "Unknown";
        String dbVersion = "Unknown";
        long dbStart = System.nanoTime();
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement()) {
            stmt.execute("SELECT 1");
            dbLatencyMs = (System.nanoTime() - dbStart) / 1_000_000L;
            DatabaseMetaData meta = conn.getMetaData();
            dbProduct = meta.getDatabaseProductName();
            dbVersion = meta.getDatabaseProductVersion();
            dbStatus = "UP";
        } catch (Exception e) {
            log.warn("Database health check failed: {}", e.getMessage());
        }

        // Redis health & latency
        String redisStatus = "DOWN";
        long redisLatencyMs = -1;
        if (redisConnectionFactory != null) {
            long redisStart = System.nanoTime();
            try (RedisConnection conn = redisConnectionFactory.getConnection()) {
                String pong = conn.ping();
                redisLatencyMs = (System.nanoTime() - redisStart) / 1_000_000L;
                redisStatus = pong != null ? "UP" : "DOWN";
            } catch (Exception e) {
                log.debug("Redis health check failed: {}", e.getMessage());
                redisStatus = "DOWN";
            }
        } else {
            redisStatus = "NOT_CONFIGURED";
        }

        // JVM & Memory
        MemoryUsage heap = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage();
        long heapUsedMb = heap.getUsed() / (1024L * 1024L);
        long heapCommittedMb = heap.getCommitted() / (1024L * 1024L);
        long heapMaxMb = heap.getMax() > 0 ? heap.getMax() / (1024L * 1024L) : heapCommittedMb;
        double heapUsagePercent = heapMaxMb > 0 ? Math.round((heapUsedMb * 1000.0 / heapMaxMb)) / 10.0 : 0.0;

        OperatingSystemMXBean osBean = ManagementFactory.getOperatingSystemMXBean();
        int processors = osBean.getAvailableProcessors();
        double cpuLoadPercent = -1.0;
        if (osBean instanceof com.sun.management.OperatingSystemMXBean sunOs) {
            double load = sunOs.getCpuLoad();
            if (load >= 0) {
                cpuLoadPercent = Math.round(load * 1000.0) / 10.0;
            }
        }
        int activeThreads = ManagementFactory.getThreadMXBean().getThreadCount();
        long uptimeMs = ManagementFactory.getRuntimeMXBean().getUptime();

        // Disk
        File diskRoot = new File(".").getAbsoluteFile();
        long totalSpace = diskRoot.getTotalSpace();
        long freeSpace = diskRoot.getUsableSpace();
        double totalGb = Math.round((totalSpace / (1024.0 * 1024 * 1024)) * 10.0) / 10.0;
        double freeGb = Math.round((freeSpace / (1024.0 * 1024 * 1024)) * 10.0) / 10.0;
        double usedGb = Math.max(0.0, Math.round((totalGb - freeGb) * 10.0) / 10.0);
        double diskUsagePercent = totalSpace > 0 ? Math.round(((totalSpace - freeSpace) * 1000.0 / totalSpace)) / 10.0 : 0.0;

        // App metrics
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByStatus(User.UserStatus.ACTIVE);
        long lockedUsers = userRepository.countByStatus(User.UserStatus.LOCKED)
                + userRepository.countByStatus(User.UserStatus.DISABLED);
        long totalTransactions = transactionRepository.count();
        long publishedNews = newsArticleRepository.countByStatus(NewsArticle.ArticleStatus.PUBLISHED);
        long draftNews = newsArticleRepository.countByStatus(NewsArticle.ArticleStatus.DRAFT);
        long loginsToday = loginHistoryRepository.countByCreatedAtAfter(startOfToday);
        long failedLoginsToday = loginHistoryRepository.countByStatusAndCreatedAtAfter(
                LoginHistory.LoginStatus.FAILED, startOfToday);
        int totalBackups = 0;
        try {
            totalBackups = backupService.listBackups().size();
        } catch (Exception ignored) {}

        String overallStatus = "UP".equals(dbStatus)
                ? ("UP".equals(redisStatus) || "NOT_CONFIGURED".equals(redisStatus) ? "HEALTHY" : "DEGRADED")
                : "DOWN";

        Map<String, String> map = loadSettingsMap();

        return SystemStatusDTO.builder()
                .overallStatus(overallStatus)
                .maintenanceMode(parseBool(getSetting(map, "config.maintenance_mode"), false))
                .checkedAt(LocalDateTime.now())
                .uptimeSeconds(uptimeMs / 1000L)
                .uptimeFormatted(formatDuration(uptimeMs))
                .database(DatabaseHealth.builder()
                        .status(dbStatus)
                        .latencyMs(dbLatencyMs)
                        .product(dbProduct)
                        .version(dbVersion)
                        .build())
                .redis(RedisHealth.builder()
                        .status(redisStatus)
                        .latencyMs(redisLatencyMs)
                        .host(redisHost + ":" + redisPort)
                        .build())
                .jvm(JvmMetrics.builder()
                        .heapUsedMb(heapUsedMb)
                        .heapCommittedMb(heapCommittedMb)
                        .heapMaxMb(heapMaxMb)
                        .heapUsagePercent(heapUsagePercent)
                        .activeThreads(activeThreads)
                        .availableProcessors(processors)
                        .cpuLoadPercent(cpuLoadPercent)
                        .build())
                .disk(DiskMetrics.builder()
                        .totalGb(totalGb)
                        .usedGb(usedGb)
                        .freeGb(freeGb)
                        .usagePercent(diskUsagePercent)
                        .build())
                .metrics(AppMetrics.builder()
                        .totalUsers(totalUsers)
                        .activeUsers(activeUsers)
                        .lockedUsers(lockedUsers)
                        .totalTransactions(totalTransactions)
                        .publishedNews(publishedNews)
                        .draftNews(draftNews)
                        .loginsToday(loginsToday)
                        .failedLoginsToday(failedLoginsToday)
                        .totalBackups(totalBackups)
                        .build())
                .build();
    }

    // ==================== PUBLIC SYSTEM INFO ====================

    @Transactional(readOnly = true)
    public PublicSystemInfoDTO getPublicSystemInfo() {
        Map<String, String> map = loadSettingsMap();
        return PublicSystemInfoDTO.builder()
                .appVersion(getSetting(map, "app.version"))
                .releaseDate(getSetting(map, "app.release_date"))
                .systemName(getSetting(map, "brand.system_name"))
                .shortName(getSetting(map, "brand.short_name"))
                .logoUrl(getSetting(map, "brand.logo_url"))
                .faviconUrl(getSetting(map, "brand.favicon_url"))
                .websiteTitle(getSetting(map, "website.title"))
                .slogan(getSetting(map, "website.slogan"))
                .description(getSetting(map, "website.description"))
                .contactEmail(getSetting(map, "website.contact_email"))
                .contactPhone(getSetting(map, "website.contact_phone"))
                .contactAddress(getSetting(map, "website.contact_address"))
                .supportHours(getSetting(map, "website.support_hours"))
                .facebookUrl(getSetting(map, "website.facebook_url"))
                .copyrightText(getSetting(map, "website.copyright_text"))
                .seoKeywords(getSetting(map, "website.seo_keywords"))
                .maintenanceMode(parseBool(getSetting(map, "config.maintenance_mode"), false))
                .maintenanceMessage(getSetting(map, "config.maintenance_message"))
                .allowRegistration(parseBool(getSetting(map, "config.allow_registration"), true))
                .requireOtpVerification(parseBool(getSetting(map, "config.require_otp_verification"), true))
                .maxUploadSizeMb(parseInt(getSetting(map, "config.max_upload_size_mb"), 5, 1, 50))
                .defaultLanguage(getSetting(map, "config.default_language"))
                .defaultTheme(getSetting(map, "config.default_theme"))
                .build();
    }

    private String formatDuration(long millis) {
        Duration d = Duration.ofMillis(Math.max(0L, millis));
        long days = d.toDays();
        long hours = d.toHoursPart();
        long minutes = d.toMinutesPart();
        long seconds = d.toSecondsPart();
        if (days > 0) {
            return String.format("%d ngày %02d:%02d:%02d", days, hours, minutes, seconds);
        }
        return String.format("%02d:%02d:%02d", hours, minutes, seconds);
    }

    // ==================== DTOs ====================

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VersionInfoDTO {
        private String appName;
        private String appVersion;
        private String buildVersion;
        private String releaseDate;
        private String releaseNotes;
        private String environment;
        private String javaVersion;
        private String javaVendor;
        private String springBootVersion;
        private String osName;
        private String osVersion;
        private String osArch;
        private String databaseProduct;
        private String databaseVersion;
        private LocalDateTime serverStartedAt;
        private long uptimeSeconds;
        private String uptimeFormatted;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateVersionRequest {
        private String appVersion;
        private String releaseDate;
        private String releaseNotes;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WebsiteInfoDTO {
        private String title;
        private String slogan;
        private String description;
        private String contactEmail;
        private String contactPhone;
        private String contactAddress;
        private String supportHours;
        private String facebookUrl;
        private String copyrightText;
        private String seoKeywords;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BrandingInfoDTO {
        private String systemName;
        private String shortName;
        private String logoUrl;
        private String faviconUrl;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SystemConfigDTO {
        private Boolean maintenanceMode;
        private String maintenanceMessage;
        private Boolean allowRegistration;
        private Boolean requireOtpVerification;
        private Integer maxLoginAttempts;
        private Integer lockoutDurationMinutes;
        private Integer sessionTimeoutMinutes;
        private Integer maxUploadSizeMb;
        private String defaultLanguage;
        private String defaultTheme;
        private Boolean autoBackupEnabled;
        private Integer backupRetentionDays;
        private Boolean emailNotificationEnabled;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SystemStatusDTO {
        private String overallStatus;
        private boolean maintenanceMode;
        private LocalDateTime checkedAt;
        private long uptimeSeconds;
        private String uptimeFormatted;
        private DatabaseHealth database;
        private RedisHealth redis;
        private JvmMetrics jvm;
        private DiskMetrics disk;
        private AppMetrics metrics;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DatabaseHealth {
        private String status;
        private long latencyMs;
        private String product;
        private String version;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RedisHealth {
        private String status;
        private long latencyMs;
        private String host;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JvmMetrics {
        private long heapUsedMb;
        private long heapCommittedMb;
        private long heapMaxMb;
        private double heapUsagePercent;
        private int activeThreads;
        private int availableProcessors;
        private double cpuLoadPercent;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DiskMetrics {
        private double totalGb;
        private double usedGb;
        private double freeGb;
        private double usagePercent;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AppMetrics {
        private long totalUsers;
        private long activeUsers;
        private long lockedUsers;
        private long totalTransactions;
        private long publishedNews;
        private long draftNews;
        private long loginsToday;
        private long failedLoginsToday;
        private int totalBackups;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PublicSystemInfoDTO {
        private String appVersion;
        private String releaseDate;
        private String systemName;
        private String shortName;
        private String logoUrl;
        private String faviconUrl;
        private String websiteTitle;
        private String slogan;
        private String description;
        private String contactEmail;
        private String contactPhone;
        private String contactAddress;
        private String supportHours;
        private String facebookUrl;
        private String copyrightText;
        private String seoKeywords;
        private boolean maintenanceMode;
        private String maintenanceMessage;
        private boolean allowRegistration;
        private boolean requireOtpVerification;
        private int maxUploadSizeMb;
        private String defaultLanguage;
        private String defaultTheme;
    }
}
