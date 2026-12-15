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

import java.time.LocalDateTime;

/**
 * Entity Notification - Thông báo
 * - Lưu thông báo cho người dùng (từ admin hoặc hệ thống)
 */
@Entity
@Table(name = "notifications", indexes = {
    @Index(name = "idx_user_read", columnList = "user_id, is_read"),
    @Index(name = "idx_notif_created_at", columnList = "created_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * User nhận thông báo
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @Transient
    @JsonProperty("userId")
    public Long getOwnerUserId() {
        return user != null ? user.getId() : null;
    }

    @Transient
    @JsonProperty("userEmail")
    public String getOwnerUserEmail() {
        return user != null ? user.getEmail() : null;
    }

    @Transient
    @JsonProperty("userFullName")
    public String getOwnerUserFullName() {
        return user != null ? user.getFullName() : null;
    }

    /**
     * ID của admin gửi (null nếu thông báo hệ thống tự động)
     */
    @Column(name = "sender_admin_id")
    private Long senderAdminId;

    /**
     * Tên người gửi hiển thị
     */
    @Column(name = "sender_name", length = 100)
    private String senderName;

    /**
     * Tiêu đề thông báo
     */
    @Column(nullable = false, length = 200)
    private String title;

    /**
     * Nội dung thông báo
     */
    @Column(nullable = false, length = 1000)
    private String message;

    /**
     * Loại thông báo
     * - INFO: Thông tin
     * - WARNING: Cảnh báo
     * - ERROR: Lỗi
     * - SUCCESS: Thành công
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private NotificationType type = NotificationType.INFO;

    /**
     * Đã đọc chưa
     */
    @Column(nullable = false)
    @Builder.Default
    private Boolean isRead = false;

    /**
     * Link liên kết (optional)
     */
    @Column(length = 500)
    private String link;

    /**
     * Thời gian tạo
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Enum loại thông báo
     */
    public enum NotificationType {
        INFO,
        WARNING,
        ERROR,
        SUCCESS
    }
}

