package com.quanlycanhan.controller;

import com.quanlycanhan.dto.response.ApiResponse;
import com.quanlycanhan.entity.Feedback;
import com.quanlycanhan.entity.Notification;
import com.quanlycanhan.service.NotificationService;
import com.quanlycanhan.util.SecurityUtil;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final SecurityUtil securityUtil;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Notification>>> getMyNotifications(
            @RequestParam(required = false, defaultValue = "false") Boolean unreadOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication
    ) {
        Long userId = securityUtil.getUserId(authentication);
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(
                notificationService.getUserNotifications(userId, unreadOnly, pageable)
        ));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getUnreadCount(Authentication authentication) {
        Long userId = securityUtil.getUserId(authentication);
        long count = notificationService.getUnreadCount(userId);
        return ResponseEntity.ok(ApiResponse.success(Map.of("unreadCount", count)));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Notification>> markAsRead(
            @PathVariable Long id,
            Authentication authentication
    ) {
        Long userId = securityUtil.getUserId(authentication);
        return ResponseEntity.ok(ApiResponse.success(notificationService.markAsRead(id, userId)));
    }

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<String>> markAllAsRead(Authentication authentication) {
        Long userId = securityUtil.getUserId(authentication);
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(ApiResponse.success("Đã đánh dấu tất cả thông báo là đã đọc", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteNotification(
            @PathVariable Long id,
            Authentication authentication
    ) {
        Long userId = securityUtil.getUserId(authentication);
        notificationService.deleteNotification(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Đã xóa thông báo", null));
    }

    @PostMapping("/feedback")
    public ResponseEntity<ApiResponse<Feedback>> submitFeedback(
            @RequestBody UserFeedbackRequest request,
            Authentication authentication
    ) {
        Long userId = securityUtil.getUserId(authentication);
        Feedback feedback = notificationService.submitUserFeedback(
                userId,
                request.getCategory(),
                request.getSubject(),
                request.getMessage()
        );
        return ResponseEntity.ok(ApiResponse.success("Đã gửi phản hồi tới Quản trị viên", feedback));
    }

    @GetMapping("/feedback")
    public ResponseEntity<ApiResponse<Page<Feedback>>> getMyFeedbacks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication
    ) {
        Long userId = securityUtil.getUserId(authentication);
        return ResponseEntity.ok(ApiResponse.success(
                notificationService.getUserFeedbacks(userId, PageRequest.of(page, size))
        ));
    }

    @Data
    public static class UserFeedbackRequest {
        private String category;
        private String subject;
        private String message;
    }
}
