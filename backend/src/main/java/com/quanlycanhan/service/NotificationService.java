package com.quanlycanhan.service;

import com.quanlycanhan.entity.Feedback;
import com.quanlycanhan.entity.Notification;
import com.quanlycanhan.entity.User;
import com.quanlycanhan.exception.BusinessException;
import com.quanlycanhan.exception.ErrorCode;
import com.quanlycanhan.repository.FeedbackRepository;
import com.quanlycanhan.repository.NotificationRepository;
import com.quanlycanhan.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    private String cleanText(String input) {
        if (input == null) return null;
        return input.replaceAll("(?is)<script[^>]*>.*?</script>", "")
                .replaceAll("(?is)<style[^>]*>.*?</style>", "")
                .trim();
    }

    // ==================== USER NOTIFICATIONS ====================

    @Transactional(readOnly = true)
    public Page<Notification> getUserNotifications(Long userId, Boolean unreadOnly, Pageable pageable) {
        if (Boolean.TRUE.equals(unreadOnly)) {
            return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId, pageable);
        }
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public Notification markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy thông báo"));
        if (!notification.getUser().getId().equals(userId)) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Không có quyền thao tác thông báo này");
        }
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadByUserId(userId);
    }

    @Transactional
    public void deleteNotification(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy thông báo"));
        if (!notification.getUser().getId().equals(userId)) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Không có quyền xóa thông báo này");
        }
        notificationRepository.delete(notification);
    }

    // ==================== ADMIN SEND NOTIFICATIONS ====================

    @Transactional
    public int sendNotifications(
            Long adminId,
            boolean sendToAll,
            List<Long> userIds,
            String title,
            String message,
            Notification.NotificationType type,
            String link
    ) {
        if (title == null || title.trim().isEmpty() || message == null || message.trim().isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Tiêu đề và nội dung thông báo không được để trống");
        }

        User admin = userRepository.findById(adminId).orElse(null);
        String senderName = admin != null ? admin.getFullName() : "Quản trị viên";
        String cleanTitle = cleanText(title);
        String cleanMessage = cleanText(message);
        Notification.NotificationType resolvedType = type != null ? type : Notification.NotificationType.INFO;

        List<User> targets;
        if (sendToAll) {
            targets = userRepository.findAll().stream()
                    .filter(u -> u.getStatus() == User.UserStatus.ACTIVE)
                    .toList();
        } else if (userIds != null && !userIds.isEmpty()) {
            targets = userRepository.findAllById(userIds);
        } else {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Vui lòng chọn người nhận hoặc chọn gửi tất cả");
        }

        List<Notification> batch = new ArrayList<>();
        for (User target : targets) {
            batch.add(Notification.builder()
                    .user(target)
                    .senderAdminId(adminId)
                    .senderName(senderName)
                    .title(cleanTitle)
                    .message(cleanMessage)
                    .type(resolvedType)
                    .isRead(false)
                    .link(link != null && !link.trim().isEmpty() ? link.trim() : "/notifications")
                    .build());
        }

        notificationRepository.saveAll(batch);
        return batch.size();
    }

    @Transactional(readOnly = true)
    public Page<Notification> getAdminSentNotifications(Pageable pageable) {
        return notificationRepository.findBySenderAdminIdIsNotNullOrderByCreatedAtDesc(pageable);
    }

    // ==================== FEEDBACK (USER APP & WEBSITE) ====================

    @Transactional
    public Feedback submitUserFeedback(Long userId, String category, String subject, String message) {
        if (subject == null || subject.trim().isEmpty() || message == null || message.trim().isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Tiêu đề và nội dung phản hồi không được để trống");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        Feedback feedback = Feedback.builder()
                .user(user)
                .senderName(user.getFullName())
                .senderEmail(user.getEmail())
                .category(category != null && !category.trim().isEmpty() ? cleanText(category) : "Góp ý & Hỗ trợ")
                .subject(cleanText(subject))
                .message(cleanText(message))
                .source(Feedback.FeedbackSource.USER_APP)
                .status(Feedback.FeedbackStatus.PENDING)
                .emailSent(false)
                .build();

        return feedbackRepository.save(feedback);
    }

    @Transactional
    public Feedback submitPublicFeedback(
            String senderName,
            String senderEmail,
            String category,
            String subject,
            String deviceInfo,
            String message
    ) {
        if (senderName == null || senderName.trim().isEmpty()
                || senderEmail == null || senderEmail.trim().isEmpty()
                || message == null || message.trim().isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Vui lòng điền đầy đủ họ tên, email và nội dung liên hệ");
        }

        String resolvedSubject = (subject != null && !subject.trim().isEmpty())
                ? cleanText(subject)
                : (category != null && !category.trim().isEmpty() ? cleanText(category) : "Liên hệ từ Website");

        Feedback feedback = Feedback.builder()
                .user(null)
                .senderName(cleanText(senderName))
                .senderEmail(senderEmail.trim())
                .category(category != null && !category.trim().isEmpty() ? cleanText(category) : "Liên hệ Website")
                .subject(resolvedSubject)
                .deviceInfo(deviceInfo != null && !deviceInfo.trim().isEmpty() ? cleanText(deviceInfo) : null)
                .message(cleanText(message))
                .source(Feedback.FeedbackSource.WEBSITE)
                .status(Feedback.FeedbackStatus.PENDING)
                .emailSent(false)
                .build();

        return feedbackRepository.save(feedback);
    }

    @Transactional(readOnly = true)
    public Page<Feedback> getUserFeedbacks(Long userId, Pageable pageable) {
        return feedbackRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }

    @Transactional(readOnly = true)
    public Page<Feedback> getAdminFeedbacks(
            Feedback.FeedbackSource source,
            Feedback.FeedbackStatus status,
            String keyword,
            Pageable pageable
    ) {
        String normalizedKeyword = (keyword != null && !keyword.trim().isEmpty()) ? keyword.trim() : null;
        return feedbackRepository.searchFeedbacks(source, status, normalizedKeyword, pageable);
    }

    @Transactional(readOnly = true)
    public long getPendingFeedbackCount() {
        return feedbackRepository.countByStatus(Feedback.FeedbackStatus.PENDING);
    }

    @Transactional
    public Feedback replyToFeedback(Long feedbackId, Long adminId, String replyMessage) {
        if (replyMessage == null || replyMessage.trim().isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Nội dung phản hồi không được để trống");
        }

        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy phản hồi"));

        User admin = userRepository.findById(adminId).orElse(null);
        String adminName = admin != null ? admin.getFullName() : "Quản trị viên";
        String cleanReply = cleanText(replyMessage);

        feedback.setAdminReply(cleanReply);
        feedback.setRepliedByAdminId(adminId);
        feedback.setRepliedByAdminName(adminName);
        feedback.setRepliedAt(LocalDateTime.now());
        feedback.setStatus(Feedback.FeedbackStatus.REPLIED);

        if (feedback.getSource() == Feedback.FeedbackSource.USER_APP && feedback.getUser() != null) {
            // Người dùng trong app: gửi thông báo trực tiếp vào mục Thông báo của user
            Notification notification = Notification.builder()
                    .user(feedback.getUser())
                    .senderAdminId(adminId)
                    .senderName(adminName)
                    .title("Phản hồi từ Quản trị viên: " + feedback.getSubject())
                    .message(cleanReply)
                    .type(Notification.NotificationType.INFO)
                    .isRead(false)
                    .link("/notifications")
                    .build();
            notificationRepository.save(notification);
        } else {
            // Liên hệ từ Website: gửi phản hồi về Gmail / email người gửi
            EmailService.EmailSendResult result = emailService.sendFeedbackReplyEmailSync(
                    feedback.getSenderEmail(),
                    feedback.getSenderName(),
                    feedback.getSubject(),
                    feedback.getMessage(),
                    cleanReply
            );
            feedback.setEmailSent(result.sent());
            feedback.setEmailError(result.errorMessage());
        }

        return feedbackRepository.save(feedback);
    }
}
