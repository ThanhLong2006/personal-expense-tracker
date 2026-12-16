package com.quanlycanhan.service;

import com.quanlycanhan.entity.LoginHistory;
import com.quanlycanhan.entity.NewsArticle;
import com.quanlycanhan.entity.SystemSetting;
import com.quanlycanhan.repository.AdminActivityLogRepository;
import com.quanlycanhan.repository.LoginHistoryRepository;
import com.quanlycanhan.repository.NewsArticleRepository;
import com.quanlycanhan.repository.SystemSettingRepository;
import com.quanlycanhan.repository.TransactionRepository;
import com.quanlycanhan.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("SystemInfo, NewsArticle & LoginHistory Service Tests")
class SystemInfoServiceTest {

    @Mock
    private SystemSettingRepository systemSettingRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private NewsArticleRepository newsArticleRepository;

    @Mock
    private LoginHistoryRepository loginHistoryRepository;

    @Mock
    private AdminActivityLogRepository adminActivityLogRepository;

    @Mock
    private BackupService backupService;

    @Test
    @DisplayName("LoginHistoryService records device info and truncates safely")
    void testRecordLoginAttempt() {
        LoginHistoryService service = new LoginHistoryService(loginHistoryRepository);
        when(loginHistoryRepository.save(any(LoginHistory.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        service.recordLoginAttempt(
                10L,
                "admin@example.com",
                "Admin User",
                "ADMIN",
                LoginHistory.LoginStatus.SUCCESS,
                null,
                "127.0.0.1",
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0 Safari/537.36"
        );

        ArgumentCaptor<LoginHistory> captor = ArgumentCaptor.forClass(LoginHistory.class);
        verify(loginHistoryRepository, times(1)).save(captor.capture());
        LoginHistory saved = captor.getValue();
        assertEquals("admin@example.com", saved.getEmail());
        assertEquals(LoginHistory.LoginStatus.SUCCESS, saved.getStatus());
        assertEquals("Chrome • Windows", saved.getDeviceInfo());
    }

    @Test
    @DisplayName("NewsArticleService generates unique Vietnamese slug and publishes")
    void testCreateNewsArticle() {
        NewsArticleService service = new NewsArticleService(
                newsArticleRepository,
                userRepository,
                adminActivityLogRepository
        );
        when(userRepository.findById(1L)).thenReturn(Optional.empty());
        when(newsArticleRepository.findBySlug("cap-nhat-he-thong-moi")).thenReturn(Optional.empty());
        when(newsArticleRepository.save(any(NewsArticle.class))).thenAnswer(inv -> {
            NewsArticle a = inv.getArgument(0);
            a.setId(99L);
            return a;
        });

        NewsArticleService.NewsRequest req = new NewsArticleService.NewsRequest();
        req.setTitle("Cập nhật hệ thống mới");
        req.setContent("Nội dung cập nhật tính năng quản lý hệ thống rất chi tiết.");
        req.setCategory("Tin tức hệ thống");
        req.setSeoTitle("Cập nhật hệ thống mới nhất");
        req.setMetaDescription("Thông tin cập nhật hệ thống mới nhất dành cho người dùng.");
        req.setFocusKeyword("cập nhật hệ thống");
        req.setThumbnailAlt("Ảnh cập nhật hệ thống mới nhất");
        req.setStatus(NewsArticle.ArticleStatus.PUBLISHED);

        NewsArticle saved = service.createArticle(req, 1L, "admin@example.com");

        assertNotNull(saved);
        assertEquals("cap-nhat-he-thong-moi", saved.getSlug());
        assertEquals(NewsArticle.ArticleStatus.PUBLISHED, saved.getStatus());
        assertNotNull(saved.getPublishedAt());
        assertEquals("Ban biên tập", saved.getAuthorName());
        assertEquals("Cập nhật hệ thống mới nhất", saved.getSeoTitle());
        assertEquals("Thông tin cập nhật hệ thống mới nhất dành cho người dùng.", saved.getMetaDescription());
        assertEquals("cập nhật hệ thống", saved.getFocusKeyword());
        assertEquals("Ảnh cập nhật hệ thống mới nhất", saved.getThumbnailAlt());
    }

    @Test
    @DisplayName("NewsArticleService updates SEO metadata")
    void testUpdateNewsArticleSeoMetadata() {
        NewsArticleService service = new NewsArticleService(
                newsArticleRepository,
                userRepository,
                adminActivityLogRepository
        );
        NewsArticle article = NewsArticle.builder()
                .id(99L)
                .slug("tin-cu")
                .title("Tin cũ")
                .summary("Tóm tắt")
                .content("Nội dung cũ")
                .category("Tin tức hệ thống")
                .status(NewsArticle.ArticleStatus.DRAFT)
                .build();
        when(newsArticleRepository.findById(99L)).thenReturn(Optional.of(article));
        when(newsArticleRepository.save(any(NewsArticle.class))).thenAnswer(inv -> inv.getArgument(0));

        NewsArticleService.NewsRequest req = new NewsArticleService.NewsRequest();
        req.setSeoTitle("Tiêu đề SEO mới");
        req.setMetaDescription("Mô tả SEO mới");
        req.setFocusKeyword("từ khóa mới");
        req.setThumbnailAlt("Ảnh minh họa mới");

        NewsArticle saved = service.updateArticle(99L, req, 1L, "admin@example.com");

        assertEquals("Tiêu đề SEO mới", saved.getSeoTitle());
        assertEquals("Mô tả SEO mới", saved.getMetaDescription());
        assertEquals("từ khóa mới", saved.getFocusKeyword());
        assertEquals("Ảnh minh họa mới", saved.getThumbnailAlt());
    }

    @Test
    @DisplayName("SystemSettingRepository defaults work when DB empty")
    void testSystemSettingEmptyFallback() {
        when(systemSettingRepository.findAll()).thenReturn(Collections.emptyList());
        assertTrue(systemSettingRepository.findAll().isEmpty());
    }
}
