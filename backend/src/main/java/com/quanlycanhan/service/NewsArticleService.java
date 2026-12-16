package com.quanlycanhan.service;

import com.quanlycanhan.entity.AdminActivityLog;
import com.quanlycanhan.entity.NewsArticle;
import com.quanlycanhan.entity.User;
import com.quanlycanhan.exception.BusinessException;
import com.quanlycanhan.exception.ErrorCode;
import com.quanlycanhan.repository.AdminActivityLogRepository;
import com.quanlycanhan.repository.NewsArticleRepository;
import com.quanlycanhan.repository.UserRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Service quản lý bài viết tin tức hệ thống (Admin đăng bài -> cập nhật công khai trên website).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NewsArticleService {

    private final NewsArticleRepository newsArticleRepository;
    private final UserRepository userRepository;
    private final AdminActivityLogRepository adminActivityLogRepository;

    private static final Pattern NON_ALNUM = Pattern.compile("[^a-z0-9]+");

    private String cleanScriptTags(String input) {
        if (input == null) return null;
        return input
                .replaceAll("(?is)<script[^>]*>.*?</script>", "")
                .replaceAll("(?is)<style[^>]*>.*?</style>", "")
                .replaceAll("(?i)on\\w+\\s*=", "")
                .trim();
    }

    private String buildUniqueSlug(String sourceText, Long excludeId) {
        String normalized = Normalizer.normalize(sourceText == null ? "" : sourceText, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'D')
                .toLowerCase(Locale.ROOT);
        String base = NON_ALNUM.matcher(normalized).replaceAll("-").replaceAll("^-+|-+$", "");
        if (base.isEmpty()) {
            base = "tin-tuc-" + System.currentTimeMillis();
        }
        if (base.length() > 190) {
            base = base.substring(0, 190).replaceAll("-+$", "");
        }

        String candidate = base;
        int suffix = 2;
        while (true) {
            var existing = newsArticleRepository.findBySlug(candidate);
            if (existing.isEmpty() || (excludeId != null && existing.get().getId().equals(excludeId))) {
                return candidate;
            }
            candidate = base + "-" + suffix++;
        }
    }

    private String estimateReadTime(String content, String provided) {
        if (provided != null && !provided.isBlank()) {
            return provided.trim();
        }
        if (content == null || content.isBlank()) {
            return "2 phút đọc";
        }
        int words = content.trim().split("\\s+").length;
        int minutes = Math.max(1, (int) Math.ceil(words / 200.0));
        return minutes + " phút đọc";
    }

    private void logAdminAction(Long adminId, String adminEmail, String action, String desc, Long targetId) {
        try {
            adminActivityLogRepository.save(AdminActivityLog.builder()
                    .adminId(adminId)
                    .adminEmail(adminEmail)
                    .action(action)
                    .description(desc)
                    .targetId(targetId)
                    .targetType("NEWS")
                    .build());
        } catch (Exception e) {
            log.warn("Không thể ghi admin log tin tức: {}", e.getMessage());
        }
    }

    // ==================== ADMIN OPERATIONS ====================

    @Transactional(readOnly = true)
    public Page<NewsArticle> getAdminArticles(
            NewsArticle.ArticleStatus status,
            String category,
            String keyword,
            Pageable pageable
    ) {
        String normCat = (category != null && !category.isBlank()) ? category.trim() : null;
        String normKw = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        return newsArticleRepository.searchArticles(status, normCat, normKw, pageable);
    }

    @Transactional
    public NewsArticle createArticle(NewsRequest req, Long adminId, String adminEmail) {
        if (req.getTitle() == null || req.getTitle().isBlank()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Tiêu đề bài viết không được để trống");
        }
        if (req.getContent() == null || req.getContent().isBlank()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Nội dung bài viết không được để trống");
        }

        User admin = userRepository.findById(adminId).orElse(null);
        String defaultAuthor = admin != null ? admin.getFullName() : "Ban biên tập";

        String cleanTitle = cleanScriptTags(req.getTitle());
        String cleanContent = cleanScriptTags(req.getContent());
        String cleanSummary = req.getSummary() != null && !req.getSummary().isBlank()
                ? cleanScriptTags(req.getSummary())
                : (cleanContent.length() > 220 ? cleanContent.substring(0, 217) + "..." : cleanContent);

        NewsArticle.ArticleStatus status = req.getStatus() != null
                ? req.getStatus()
                : NewsArticle.ArticleStatus.PUBLISHED;

        String slugSource = (req.getSlug() != null && !req.getSlug().isBlank()) ? req.getSlug() : cleanTitle;
        String uniqueSlug = buildUniqueSlug(slugSource, null);

        NewsArticle article = NewsArticle.builder()
                .slug(uniqueSlug)
                .title(cleanTitle)
                .summary(cleanSummary)
                .content(cleanContent)
                .category(req.getCategory() != null && !req.getCategory().isBlank()
                        ? req.getCategory().trim()
                        : "Tin tức hệ thống")
                .thumbnailUrl(req.getThumbnailUrl() != null && !req.getThumbnailUrl().isBlank()
                        ? req.getThumbnailUrl().trim()
                        : null)
                .seoTitle(req.getSeoTitle() != null && !req.getSeoTitle().isBlank()
                        ? cleanScriptTags(req.getSeoTitle())
                        : cleanTitle)
                .metaDescription(req.getMetaDescription() != null && !req.getMetaDescription().isBlank()
                        ? cleanScriptTags(req.getMetaDescription())
                        : null)
                .focusKeyword(req.getFocusKeyword() != null && !req.getFocusKeyword().isBlank()
                        ? cleanScriptTags(req.getFocusKeyword())
                        : null)
                .thumbnailAlt(req.getThumbnailAlt() != null && !req.getThumbnailAlt().isBlank()
                        ? cleanScriptTags(req.getThumbnailAlt())
                        : null)
                .authorName(req.getAuthorName() != null && !req.getAuthorName().isBlank()
                        ? req.getAuthorName().trim()
                        : defaultAuthor)
                .readTime(estimateReadTime(cleanContent, req.getReadTime()))
                .tags(req.getTags() != null ? req.getTags().trim() : null)
                .featured(Boolean.TRUE.equals(req.getFeatured()))
                .status(status)
                .viewsCount(0L)
                .createdByAdminId(adminId)
                .publishedAt(status == NewsArticle.ArticleStatus.PUBLISHED ? LocalDateTime.now() : null)
                .build();

        NewsArticle saved = newsArticleRepository.save(article);
        logAdminAction(adminId, adminEmail, "CREATE_NEWS", "Đăng bài viết mới: " + saved.getTitle(), saved.getId());
        return saved;
    }

    @Transactional
    public NewsArticle updateArticle(Long id, NewsRequest req, Long adminId, String adminEmail) {
        NewsArticle article = newsArticleRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy bài viết"));

        if (req.getTitle() != null && !req.getTitle().isBlank()) {
            article.setTitle(cleanScriptTags(req.getTitle()));
        }
        if (req.getSlug() != null && !req.getSlug().isBlank()) {
            article.setSlug(buildUniqueSlug(req.getSlug(), id));
        }
        if (req.getSummary() != null) {
            article.setSummary(cleanScriptTags(req.getSummary()));
        }
        if (req.getContent() != null && !req.getContent().isBlank()) {
            String cleaned = cleanScriptTags(req.getContent());
            article.setContent(cleaned);
            article.setReadTime(estimateReadTime(cleaned, req.getReadTime()));
        } else if (req.getReadTime() != null && !req.getReadTime().isBlank()) {
            article.setReadTime(req.getReadTime().trim());
        }
        if (req.getCategory() != null && !req.getCategory().isBlank()) {
            article.setCategory(req.getCategory().trim());
        }
        if (req.getThumbnailUrl() != null) {
            article.setThumbnailUrl(req.getThumbnailUrl().isBlank() ? null : req.getThumbnailUrl().trim());
        }
        if (req.getSeoTitle() != null) {
            article.setSeoTitle(req.getSeoTitle().isBlank()
                    ? article.getTitle()
                    : cleanScriptTags(req.getSeoTitle()));
        }
        if (req.getMetaDescription() != null) {
            article.setMetaDescription(req.getMetaDescription().isBlank()
                    ? null
                    : cleanScriptTags(req.getMetaDescription()));
        }
        if (req.getFocusKeyword() != null) {
            article.setFocusKeyword(req.getFocusKeyword().isBlank()
                    ? null
                    : cleanScriptTags(req.getFocusKeyword()));
        }
        if (req.getThumbnailAlt() != null) {
            article.setThumbnailAlt(req.getThumbnailAlt().isBlank()
                    ? null
                    : cleanScriptTags(req.getThumbnailAlt()));
        }
        if (req.getAuthorName() != null && !req.getAuthorName().isBlank()) {
            article.setAuthorName(req.getAuthorName().trim());
        }
        if (req.getTags() != null) {
            article.setTags(req.getTags().trim());
        }
        if (req.getFeatured() != null) {
            article.setFeatured(req.getFeatured());
        }
        if (req.getStatus() != null) {
            article.setStatus(req.getStatus());
            if (req.getStatus() == NewsArticle.ArticleStatus.PUBLISHED && article.getPublishedAt() == null) {
                article.setPublishedAt(LocalDateTime.now());
            }
        }

        NewsArticle saved = newsArticleRepository.save(article);
        logAdminAction(adminId, adminEmail, "UPDATE_NEWS", "Cập nhật bài viết: " + saved.getTitle(), saved.getId());
        return saved;
    }

    @Transactional
    public NewsArticle toggleStatus(Long id, Long adminId, String adminEmail) {
        NewsArticle article = newsArticleRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy bài viết"));
        if (article.getStatus() == NewsArticle.ArticleStatus.PUBLISHED) {
            article.setStatus(NewsArticle.ArticleStatus.DRAFT);
        } else {
            article.setStatus(NewsArticle.ArticleStatus.PUBLISHED);
            if (article.getPublishedAt() == null) {
                article.setPublishedAt(LocalDateTime.now());
            }
        }
        NewsArticle saved = newsArticleRepository.save(article);
        logAdminAction(adminId, adminEmail, "TOGGLE_NEWS_STATUS",
                "Đổi trạng thái bài viết '" + saved.getTitle() + "' -> " + saved.getStatus(), saved.getId());
        return saved;
    }

    @Transactional
    public void deleteArticle(Long id, Long adminId, String adminEmail) {
        NewsArticle article = newsArticleRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy bài viết"));
        newsArticleRepository.delete(article);
        logAdminAction(adminId, adminEmail, "DELETE_NEWS", "Xóa bài viết: " + article.getTitle(), id);
    }

    // ==================== PUBLIC WEBSITE OPERATIONS ====================

    @Transactional(readOnly = true)
    public Page<NewsArticle> getPublishedArticles(String category, String keyword, Pageable pageable) {
        String normCat = (category != null && !category.isBlank()) ? category.trim() : null;
        String normKw = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        return newsArticleRepository.searchArticles(NewsArticle.ArticleStatus.PUBLISHED, normCat, normKw, pageable);
    }

    @Transactional
    public NewsArticle getPublishedArticleAndIncrementView(String slugOrId) {
        NewsArticle article = newsArticleRepository
                .findBySlugAndStatus(slugOrId, NewsArticle.ArticleStatus.PUBLISHED)
                .orElseGet(() -> {
                    if (slugOrId != null && slugOrId.matches("\\d+")) {
                        return newsArticleRepository.findById(Long.parseLong(slugOrId))
                                .filter(a -> a.getStatus() == NewsArticle.ArticleStatus.PUBLISHED)
                                .orElse(null);
                    }
                    return null;
                });

        if (article == null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy bài viết");
        }
        article.setViewsCount((article.getViewsCount() != null ? article.getViewsCount() : 0L) + 1L);
        return newsArticleRepository.save(article);
    }

    @Data
    public static class NewsRequest {
        private String title;
        private String slug;
        private String summary;
        private String content;
        private String category;
        private String thumbnailUrl;
        private String seoTitle;
        private String metaDescription;
        private String focusKeyword;
        private String thumbnailAlt;
        private String authorName;
        private String readTime;
        private String tags;
        private Boolean featured;
        private NewsArticle.ArticleStatus status;
    }
}
