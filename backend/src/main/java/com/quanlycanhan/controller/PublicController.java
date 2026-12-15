package com.quanlycanhan.controller;

import com.quanlycanhan.dto.response.ApiResponse;
import com.quanlycanhan.entity.Category;
import com.quanlycanhan.entity.Feedback;
import com.quanlycanhan.entity.NewsArticle;
import com.quanlycanhan.entity.User;
import com.quanlycanhan.repository.CategoryRepository;
import com.quanlycanhan.repository.TransactionRepository;
import com.quanlycanhan.repository.UserRepository;
import com.quanlycanhan.service.NewsArticleService;
import com.quanlycanhan.service.NotificationService;
import com.quanlycanhan.service.SystemInfoService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller công khai - không cần authentication
 * - Endpoint test để kiểm tra API hoạt động
 * - Thông tin & thống kê hệ thống công khai kết nối với trang Public Website
 */
@RestController
@RequestMapping("/public")
@RequiredArgsConstructor
public class PublicController {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final NotificationService notificationService;
    private final SystemInfoService systemInfoService;
    private final NewsArticleService newsArticleService;

    @GetMapping("/test")
    public ResponseEntity<ApiResponse<Map<String, Object>>> test() {
        Map<String, Object> data = new HashMap<>();
        data.put("status", "OK");
        data.put("message", "API đang hoạt động bình thường");
        data.put("timestamp", LocalDateTime.now());
        data.put("endpoints", Map.of(
            "register", "POST /api/auth/register",
            "login", "POST /api/auth/login",
            "verifyOtp", "POST /api/auth/verify-otp",
            "health", "GET /api/actuator/health"
        ));
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/info")
    public ResponseEntity<ApiResponse<Map<String, Object>>> info() {
        var publicInfo = systemInfoService.getPublicSystemInfo();
        Map<String, Object> info = new HashMap<>();
        info.put("name", publicInfo.getSystemName());
        info.put("version", publicInfo.getAppVersion());
        info.put("description", publicInfo.getDescription());
        return ResponseEntity.ok(ApiResponse.success(info));
    }

    @GetMapping("/system-info")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<SystemInfoService.PublicSystemInfoDTO>> getPublicSystemInfo() {
        return ResponseEntity.ok(ApiResponse.success(systemInfoService.getPublicSystemInfo()));
    }

    @GetMapping("/news")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Page<NewsArticle>>> getPublicNews(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                newsArticleService.getPublishedArticles(category, keyword, PageRequest.of(page, size))
        ));
    }

    @GetMapping("/news/{slugOrId}")
    public ResponseEntity<ApiResponse<NewsArticle>> getPublicNewsDetail(@PathVariable String slugOrId) {
        return ResponseEntity.ok(ApiResponse.success(
                newsArticleService.getPublishedArticleAndIncrementView(slugOrId)
        ));
    }

    @GetMapping("/stats")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPublicStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("activeUsers", userRepository.countByStatus(User.UserStatus.ACTIVE));
        stats.put("totalTransactions", transactionRepository.count());
        stats.put("systemCategories", categoryRepository.findBySystemDefaultTrueAndDeletedFalseOrderBySortOrderAscNameAsc().size());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/categories")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<Category>>> getSystemCategories() {
        return ResponseEntity.ok(ApiResponse.success(
            categoryRepository.findBySystemDefaultTrueAndDeletedFalseOrderBySortOrderAscNameAsc()
        ));
    }

    @PostMapping("/feedback")
    public ResponseEntity<ApiResponse<Feedback>> submitWebsiteFeedback(
            @RequestBody PublicFeedbackRequest request
    ) {
        Feedback feedback = notificationService.submitPublicFeedback(
                request.getSenderName(),
                request.getSenderEmail(),
                request.getCategory(),
                request.getSubject(),
                request.getDeviceInfo(),
                request.getMessage()
        );
        return ResponseEntity.ok(ApiResponse.success("Yêu cầu hỗ trợ đã được gửi thành công!", feedback));
    }

    @Data
    public static class PublicFeedbackRequest {
        private String senderName;
        private String senderEmail;
        private String category;
        private String subject;
        private String deviceInfo;
        private String message;
    }
}
