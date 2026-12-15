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
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin/notifications")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminNotificationController {

    private final NotificationService notificationService;
    private final SecurityUtil securityUtil;

    @PostMapping("/send")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendNotification(
            @RequestBody SendNotificationRequest request,
            Authentication authentication
    ) {
        Long adminId = securityUtil.getUserId(authentication);
        int sentCount = notificationService.sendNotifications(
                adminId,
                Boolean.TRUE.equals(request.getSendToAll()),
                request.getUserIds(),
                request.getTitle(),
                request.getMessage(),
                request.getType(),
                request.getLink()
        );
        return ResponseEntity.ok(ApiResponse.success(
                "Đã gửi thông báo tới " + sentCount + " người dùng",
                Map.of("sentCount", sentCount)
        ));
    }

    @GetMapping("/sent")
    public ResponseEntity<ApiResponse<Page<Notification>>> getSentNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                notificationService.getAdminSentNotifications(PageRequest.of(page, size))
        ));
    }

    @GetMapping("/feedbacks")
    public ResponseEntity<ApiResponse<Page<Feedback>>> getFeedbacks(
            @RequestParam(required = false) Feedback.FeedbackSource source,
            @RequestParam(required = false) Feedback.FeedbackStatus status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                notificationService.getAdminFeedbacks(source, status, keyword, PageRequest.of(page, size))
        ));
    }

    @GetMapping("/feedbacks/pending-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getPendingCount() {
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("pendingCount", notificationService.getPendingFeedbackCount())
        ));
    }

    @PostMapping("/feedbacks/{id}/reply")
    public ResponseEntity<ApiResponse<Feedback>> replyToFeedback(
            @PathVariable Long id,
            @RequestBody ReplyFeedbackRequest request,
            Authentication authentication
    ) {
        Long adminId = securityUtil.getUserId(authentication);
        Feedback updated = notificationService.replyToFeedback(id, adminId, request.getReplyMessage());
        String msg;
        if (updated.getSource() == Feedback.FeedbackSource.USER_APP) {
            msg = "Đã phản hồi và gửi thông báo tới tài khoản người dùng";
        } else if (Boolean.TRUE.equals(updated.getEmailSent())) {
            msg = "Đã phản hồi và gửi email tới " + updated.getSenderEmail();
        } else {
            msg = "Đã lưu phản hồi nhưng gửi email thất bại: " + (updated.getEmailError() != null ? updated.getEmailError() : "Kiểm tra cấu hình SMTP");
        }
        return ResponseEntity.ok(ApiResponse.success(msg, updated));
    }

    @Data
    public static class SendNotificationRequest {
        private Boolean sendToAll;
        private List<Long> userIds;
        private String title;
        private String message;
        private Notification.NotificationType type;
        private String link;
    }

    @Data
    public static class ReplyFeedbackRequest {
        private String replyMessage;
    }
}
