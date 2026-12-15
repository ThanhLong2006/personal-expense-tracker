package com.quanlycanhan.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Entity Feedback - Phản hồi / yêu cầu hỗ trợ từ người dùng (trong app) hoặc từ website công khai
 */
@Entity
@Table(name = "feedbacks", indexes = {
    @Index(name = "idx_feedback_status", columnList = "status"),
    @Index(name = "idx_feedback_source", columnList = "source"),
    @Index(name = "idx_feedback_user", columnList = "user_id"),
    @Index(name = "idx_feedback_created", columnList = "created_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @Transient
    @JsonProperty("userId")
    public Long getOwnerUserId() {
        return user != null ? user.getId() : null;
    }

    @Column(name = "sender_name", nullable = false, length = 120)
    private String senderName;

    @Column(name = "sender_email", nullable = false, length = 150)
    private String senderEmail;

    @Column(length = 100)
    private String category;

    @Column(nullable = false, length = 250)
    private String subject;

    @Column(name = "device_info", length = 150)
    private String deviceInfo;

    @Column(nullable = false, length = 2000)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private FeedbackSource source = FeedbackSource.USER_APP;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private FeedbackStatus status = FeedbackStatus.PENDING;

    @Column(name = "admin_reply", length = 2000)
    private String adminReply;

    @Column(name = "replied_by_admin_id")
    private Long repliedByAdminId;

    @Column(name = "replied_by_admin_name", length = 120)
    private String repliedByAdminName;

    @Column(name = "replied_at")
    private LocalDateTime repliedAt;

    @Column(name = "email_sent", nullable = false)
    @Builder.Default
    private Boolean emailSent = false;

    @Column(name = "email_error", length = 500)
    private String emailError;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public enum FeedbackSource {
        USER_APP,
        WEBSITE
    }

    public enum FeedbackStatus {
        PENDING,
        REPLIED
    }
}
