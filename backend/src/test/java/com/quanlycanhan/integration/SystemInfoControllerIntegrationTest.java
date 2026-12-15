package com.quanlycanhan.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quanlycanhan.entity.LoginHistory;
import com.quanlycanhan.entity.NewsArticle;
import com.quanlycanhan.entity.User;
import com.quanlycanhan.repository.LoginHistoryRepository;
import com.quanlycanhan.repository.UserRepository;
import com.quanlycanhan.service.NewsArticleService;
import com.quanlycanhan.service.SystemInfoService;
import io.github.bucket4j.redis.lettuce.cas.LettuceBasedProxyManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@DisplayName("Admin System Info & Public Sync Integration Tests")
class SystemInfoControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LoginHistoryRepository loginHistoryRepository;

    @MockBean
    private LettuceBasedProxyManager<byte[]> proxyManager;

    @MockBean
    private RedisConnectionFactory redisConnectionFactory;

    @BeforeEach
    void setUpAdmin() {
        if (!userRepository.existsByEmail("admin@systeminfo.test")) {
            User admin = User.builder()
                    .email("admin@systeminfo.test")
                    .password("encoded-password")
                    .fullName("System Admin")
                    .role(User.UserRole.ADMIN)
                    .status(User.UserStatus.ACTIVE)
                    .build();
            userRepository.save(admin);
        }
    }

    @Test
    @DisplayName("Public system-info endpoint is accessible without auth")
    void testPublicSystemInfo() throws Exception {
        mockMvc.perform(get("/public/system-info"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.data.systemName").exists())
                .andExpect(jsonPath("$.data.appVersion").exists());
    }

    @Test
    @DisplayName("Admin system-info endpoints require ADMIN role")
    void testAdminEndpointsRequireAuth() throws Exception {
        mockMvc.perform(get("/admin/system-info/version"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "admin@systeminfo.test", roles = "ADMIN")
    @DisplayName("Admin can view and update version, website, branding, config, status, news, and login history")
    void testFullAdminSystemInfoFlow() throws Exception {
        // 1. Version
        mockMvc.perform(get("/admin/system-info/version"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.javaVersion").exists())
                .andExpect(jsonPath("$.data.springBootVersion").exists());

        // 2. Website info update & verify public sync
        SystemInfoService.WebsiteInfoDTO webReq = SystemInfoService.WebsiteInfoDTO.builder()
                .title("MeMe Finance Test")
                .slogan("Slogan mới")
                .description("Mô tả mới")
                .contactEmail("contact@test.vn")
                .contactPhone("0900000000")
                .contactAddress("Hà Nội")
                .supportHours("08:00 - 20:00")
                .facebookUrl("https://facebook.com/meme")
                .copyrightText("© 2026 MeMe Test")
                .seoKeywords("test,finance")
                .build();

        mockMvc.perform(put("/admin/system-info/website")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(webReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("MeMe Finance Test"));

        // 3. Branding update & verify public sync
        SystemInfoService.BrandingInfoDTO brandReq = SystemInfoService.BrandingInfoDTO.builder()
                .systemName("MeMe Pro")
                .shortName("MMP")
                .logoUrl("/api/files/test-logo.png")
                .faviconUrl("")
                .build();

        mockMvc.perform(put("/admin/system-info/branding")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(brandReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.systemName").value("MeMe Pro"));

        mockMvc.perform(get("/public/system-info"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.systemName").value("MeMe Pro"))
                .andExpect(jsonPath("$.data.websiteTitle").value("MeMe Finance Test"));

        // 4. System Config
        SystemInfoService.SystemConfigDTO configReq = SystemInfoService.SystemConfigDTO.builder()
                .maintenanceMode(false)
                .allowRegistration(true)
                .maxLoginAttempts(6)
                .lockoutDurationMinutes(3)
                .build();

        mockMvc.perform(put("/admin/system-info/config")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(configReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.maxLoginAttempts").value(6));

        // 5. System Status
        mockMvc.perform(get("/admin/system-info/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.database.status").value("UP"))
                .andExpect(jsonPath("$.data.jvm.heapMaxMb").isNumber());

        // 6. News Publishing -> appears in /public/news
        NewsArticleService.NewsRequest newsReq = new NewsArticleService.NewsRequest();
        newsReq.setTitle("Tin tức thử nghiệm hệ thống");
        newsReq.setSummary("Tóm tắt tin tức");
        newsReq.setContent("Nội dung chi tiết bài viết thử nghiệm.");
        newsReq.setCategory("Tin tức hệ thống");
        newsReq.setStatus(NewsArticle.ArticleStatus.PUBLISHED);

        mockMvc.perform(post("/admin/system-info/news")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newsReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.slug").value("tin-tuc-thu-nghiem-he-thong"));

        mockMvc.perform(get("/public/news"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data.content[0].title").value("Tin tức thử nghiệm hệ thống"));

        // 7. Login History
        loginHistoryRepository.save(LoginHistory.builder()
                .email("admin@systeminfo.test")
                .fullName("System Admin")
                .role("ADMIN")
                .status(LoginHistory.LoginStatus.SUCCESS)
                .ipAddress("127.0.0.1")
                .deviceInfo("Chrome • Windows")
                .build());

        mockMvc.perform(get("/admin/system-info/login-history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/admin/system-info/login-history/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").isNumber());
    }
}
