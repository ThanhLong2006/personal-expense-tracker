package com.quanlycanhan.service;

import com.quanlycanhan.entity.LoginHistory;
import com.quanlycanhan.repository.LoginHistoryRepository;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Service ghi nhận và tra cứu lịch sử đăng nhập của người dùng & quản trị viên.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LoginHistoryService {

    private final LoginHistoryRepository loginHistoryRepository;

    /**
     * Ghi nhận lượt đăng nhập trong transaction riêng (REQUIRES_NEW)
     * để không bị rollback khi AuthService ném BusinessException lúc đăng nhập thất bại.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordLoginAttempt(
            Long userId,
            String email,
            String fullName,
            String role,
            LoginHistory.LoginStatus status,
            String failureReason,
            String ipAddress,
            String userAgent
    ) {
        try {
            LoginHistory entry = LoginHistory.builder()
                    .userId(userId)
                    .email(truncate(email != null ? email : "unknown", 150))
                    .fullName(truncate(fullName, 120))
                    .role(truncate(role, 20))
                    .status(status != null ? status : LoginHistory.LoginStatus.FAILED)
                    .failureReason(truncate(failureReason, 500))
                    .ipAddress(truncate(ipAddress, 64))
                    .userAgent(truncate(userAgent, 500))
                    .deviceInfo(truncate(parseDeviceInfo(userAgent), 150))
                    .build();
            loginHistoryRepository.save(entry);
        } catch (Exception e) {
            log.warn("Không thể lưu lịch sử đăng nhập cho {}: {}", email, e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public Page<LoginHistory> searchLoginHistory(
            LoginHistory.LoginStatus status,
            String role,
            String keyword,
            LocalDate startDate,
            LocalDate endDate,
            Pageable pageable
    ) {
        String normRole = (role != null && !role.isBlank()) ? role.trim() : null;
        String normKw = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        LocalDateTime startDt = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime endDt = endDate != null ? endDate.atTime(LocalTime.MAX) : null;
        return loginHistoryRepository.searchLoginHistory(status, normRole, normKw, startDt, endDt, pageable);
    }

    @Transactional(readOnly = true)
    public LoginHistorySummary getSummary() {
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        long total = loginHistoryRepository.count();
        long success = loginHistoryRepository.countByStatus(LoginHistory.LoginStatus.SUCCESS);
        long failed = loginHistoryRepository.countByStatus(LoginHistory.LoginStatus.FAILED);
        long lockedOrBlocked = loginHistoryRepository.countByStatus(LoginHistory.LoginStatus.LOCKED)
                + loginHistoryRepository.countByStatus(LoginHistory.LoginStatus.BLOCKED);
        long todayTotal = loginHistoryRepository.countByCreatedAtAfter(startOfToday);
        long todaySuccess = loginHistoryRepository.countByStatusAndCreatedAtAfter(LoginHistory.LoginStatus.SUCCESS, startOfToday);
        long todayFailed = loginHistoryRepository.countByStatusAndCreatedAtAfter(LoginHistory.LoginStatus.FAILED, startOfToday);

        return LoginHistorySummary.builder()
                .total(total)
                .success(success)
                .failed(failed)
                .lockedOrBlocked(lockedOrBlocked)
                .todayTotal(todayTotal)
                .todaySuccess(todaySuccess)
                .todayFailed(todayFailed)
                .build();
    }

    private String parseDeviceInfo(String ua) {
        if (ua == null || ua.isBlank()) {
            return "Không rõ thiết bị";
        }
        String lower = ua.toLowerCase();

        String browser = "Trình duyệt";
        if (lower.contains("edg/")) browser = "Microsoft Edge";
        else if (lower.contains("opr/") || lower.contains("opera")) browser = "Opera";
        else if (lower.contains("chrome/") && !lower.contains("edg/")) browser = "Chrome";
        else if (lower.contains("firefox/")) browser = "Firefox";
        else if (lower.contains("safari/") && !lower.contains("chrome/")) browser = "Safari";
        else if (lower.contains("postman") || lower.contains("curl") || lower.contains("http")) browser = "API Client";

        String os = "Không rõ OS";
        if (lower.contains("windows")) os = "Windows";
        else if (lower.contains("iphone") || lower.contains("ipad")) os = "iOS";
        else if (lower.contains("android")) os = "Android";
        else if (lower.contains("mac os x") || lower.contains("macintosh")) os = "macOS";
        else if (lower.contains("linux")) os = "Linux";

        return browser + " • " + os;
    }

    private String truncate(String val, int max) {
        if (val == null) return null;
        return val.length() <= max ? val : val.substring(0, max);
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginHistorySummary {
        private long total;
        private long success;
        private long failed;
        private long lockedOrBlocked;
        private long todayTotal;
        private long todaySuccess;
        private long todayFailed;
    }
}
