package com.quanlycanhan.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Entity SystemSetting - Lưu trữ cấu hình hệ thống, thông tin website, phiên bản và nhận diện thương hiệu.
 */
@Entity
@Table(name = "system_settings", indexes = {
    @Index(name = "idx_system_settings_group", columnList = "setting_group")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SystemSetting {

    @Id
    @Column(name = "setting_key", nullable = false, length = 100)
    private String settingKey;

    @Column(name = "setting_value", columnDefinition = "TEXT")
    private String settingValue;

    @Column(name = "setting_group", nullable = false, length = 50)
    private String settingGroup;

    @Column(length = 500)
    private String description;

    @Column(name = "updated_by_admin_id")
    private Long updatedByAdminId;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
