package com.quanlycanhan.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Entity NewsArticle - Bài viết tin tức / thông báo công khai do Admin đăng và hiển thị ngoài website.
 */
@Entity
@Table(name = "news_articles", indexes = {
    @Index(name = "idx_news_status", columnList = "status"),
    @Index(name = "idx_news_category", columnList = "category"),
    @Index(name = "idx_news_published_at", columnList = "published_at"),
    @Index(name = "idx_news_featured", columnList = "featured")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NewsArticle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(length = 1000)
    private String summary;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(name = "thumbnail_url", length = 500)
    private String thumbnailUrl;

    @Column(name = "seo_title", length = 500)
    private String seoTitle;

    @Column(name = "meta_description", length = 500)
    private String metaDescription;

    @Column(name = "focus_keyword", length = 200)
    private String focusKeyword;

    @Column(name = "thumbnail_alt", length = 500)
    private String thumbnailAlt;

    @Column(name = "author_name", length = 120)
    private String authorName;

    @Column(name = "read_time", length = 50)
    private String readTime;

    @Column(length = 300)
    private String tags;

    @Column(nullable = false)
    @Builder.Default
    private Boolean featured = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private ArticleStatus status = ArticleStatus.PUBLISHED;

    @Column(name = "views_count", nullable = false)
    @Builder.Default
    private Long viewsCount = 0L;

    @Column(name = "created_by_admin_id")
    private Long createdByAdminId;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public enum ArticleStatus {
        DRAFT,
        PUBLISHED
    }
}
