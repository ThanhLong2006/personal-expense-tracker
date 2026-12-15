package com.quanlycanhan.controller;

import com.quanlycanhan.dto.response.ApiResponse;
import com.quanlycanhan.entity.LoginHistory;
import com.quanlycanhan.entity.NewsArticle;
import com.quanlycanhan.exception.BusinessException;
import com.quanlycanhan.exception.ErrorCode;
import com.quanlycanhan.service.FileStorageService;
import com.quanlycanhan.service.LoginHistoryService;
import com.quanlycanhan.service.NewsArticleService;
import com.quanlycanhan.service.SystemInfoService;
import com.quanlycanhan.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.Map;

/**
 * AdminSystemInfoController - Quản lý thông tin hệ thống (7 mục con):
 * 1) Thông tin phiên bản phần mềm
 * 2) Thông tin website
 * 3) Tên và logo hệ thống
 * 4) Cấu hình hệ thống
 * 5) Trạng thái hoạt động của hệ thống
 * 6) Đăng bài tin tức hệ thống
 * 7) Theo dõi lịch sử đăng nhập
 */
@RestController
@RequestMapping("/admin/system-info")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminSystemInfoController {

    private final SystemInfoService systemInfoService;
    private final NewsArticleService newsArticleService;
    private final LoginHistoryService loginHistoryService;
    private final FileStorageService fileStorageService;
    private final SecurityUtil securityUtil;

    // ==================== 1. PHIÊN BẢN PHẦN MỀM ====================

    @GetMapping("/version")
    public ResponseEntity<ApiResponse<SystemInfoService.VersionInfoDTO>> getVersionInfo() {
        return ResponseEntity.ok(ApiResponse.success(systemInfoService.getVersionInfo()));
    }

    @PutMapping("/version")
    public ResponseEntity<ApiResponse<SystemInfoService.VersionInfoDTO>> updateVersionInfo(
            @RequestBody SystemInfoService.UpdateVersionRequest request,
            Authentication authentication
    ) {
        var admin = securityUtil.getUser(authentication);
        var updated = systemInfoService.updateVersionInfo(request, admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thông tin phiên bản thành công", updated));
    }

    // ==================== 2. THÔNG TIN WEBSITE ====================

    @GetMapping("/website")
    public ResponseEntity<ApiResponse<SystemInfoService.WebsiteInfoDTO>> getWebsiteInfo() {
        return ResponseEntity.ok(ApiResponse.success(systemInfoService.getWebsiteInfo()));
    }

    @PutMapping("/website")
    public ResponseEntity<ApiResponse<SystemInfoService.WebsiteInfoDTO>> updateWebsiteInfo(
            @RequestBody SystemInfoService.WebsiteInfoDTO request,
            Authentication authentication
    ) {
        var admin = securityUtil.getUser(authentication);
        var updated = systemInfoService.updateWebsiteInfo(request, admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thông tin website thành công", updated));
    }

    // ==================== 3. TÊN & LOGO HỆ THỐNG ====================

    @GetMapping("/branding")
    public ResponseEntity<ApiResponse<SystemInfoService.BrandingInfoDTO>> getBrandingInfo() {
        return ResponseEntity.ok(ApiResponse.success(systemInfoService.getBrandingInfo()));
    }

    @PutMapping("/branding")
    public ResponseEntity<ApiResponse<SystemInfoService.BrandingInfoDTO>> updateBrandingInfo(
            @RequestBody SystemInfoService.BrandingInfoDTO request,
            Authentication authentication
    ) {
        var admin = securityUtil.getUser(authentication);
        var updated = systemInfoService.updateBrandingInfo(request, admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật tên và logo hệ thống thành công", updated));
    }

    @PostMapping(value = "/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<SystemInfoService.BrandingInfoDTO>> uploadLogo(
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Vui lòng chọn file ảnh logo");
        }
        try {
            var admin = securityUtil.getUser(authentication);
            String url = fileStorageService.saveFile(file);
            var updated = systemInfoService.updateLogoUrl(url, admin.getId(), admin.getEmail());
            return ResponseEntity.ok(ApiResponse.success("Tải lên logo hệ thống thành công", updated));
        } catch (IllegalArgumentException e) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, e.getMessage());
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "Lỗi khi tải lên logo: " + e.getMessage());
        }
    }

    @PostMapping(value = "/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadImage(
            @RequestParam("file") MultipartFile file
    ) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Vui lòng chọn file ảnh");
        }
        try {
            String url = fileStorageService.saveFile(file);
            return ResponseEntity.ok(ApiResponse.success("Tải ảnh thành công", Map.of("url", url)));
        } catch (IllegalArgumentException e) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, e.getMessage());
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "Lỗi khi tải ảnh: " + e.getMessage());
        }
    }

    // ==================== 4. CẤU HÌNH HỆ THỐNG ====================

    @GetMapping("/config")
    public ResponseEntity<ApiResponse<SystemInfoService.SystemConfigDTO>> getSystemConfig() {
        return ResponseEntity.ok(ApiResponse.success(systemInfoService.getSystemConfig()));
    }

    @PutMapping("/config")
    public ResponseEntity<ApiResponse<SystemInfoService.SystemConfigDTO>> updateSystemConfig(
            @RequestBody SystemInfoService.SystemConfigDTO request,
            Authentication authentication
    ) {
        var admin = securityUtil.getUser(authentication);
        var updated = systemInfoService.updateSystemConfig(request, admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật cấu hình hệ thống thành công", updated));
    }

    // ==================== 5. TRẠNG THÁI HOẠT ĐỘNG HỆ THỐNG ====================

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<SystemInfoService.SystemStatusDTO>> getSystemStatus() {
        return ResponseEntity.ok(ApiResponse.success(systemInfoService.getSystemStatus()));
    }

    // ==================== 6. ĐĂNG BÀI TIN TỨC HỆ THỐNG ====================

    @GetMapping("/news")
    public ResponseEntity<ApiResponse<Page<NewsArticle>>> getNewsArticles(
            @RequestParam(required = false) NewsArticle.ArticleStatus status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                newsArticleService.getAdminArticles(status, category, keyword, PageRequest.of(page, size))
        ));
    }

    @PostMapping("/news")
    public ResponseEntity<ApiResponse<NewsArticle>> createNewsArticle(
            @RequestBody NewsArticleService.NewsRequest request,
            Authentication authentication
    ) {
        var admin = securityUtil.getUser(authentication);
        NewsArticle created = newsArticleService.createArticle(request, admin.getId(), admin.getEmail());
        String msg = created.getStatus() == NewsArticle.ArticleStatus.PUBLISHED
                ? "Đăng bài tin tức lên website thành công"
                : "Đã lưu bài viết dưới dạng bản nháp";
        return ResponseEntity.ok(ApiResponse.success(msg, created));
    }

    @PutMapping("/news/{id}")
    public ResponseEntity<ApiResponse<NewsArticle>> updateNewsArticle(
            @PathVariable Long id,
            @RequestBody NewsArticleService.NewsRequest request,
            Authentication authentication
    ) {
        var admin = securityUtil.getUser(authentication);
        NewsArticle updated = newsArticleService.updateArticle(id, request, admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật bài viết thành công", updated));
    }

    @PatchMapping("/news/{id}/toggle-status")
    public ResponseEntity<ApiResponse<NewsArticle>> toggleNewsStatus(
            @PathVariable Long id,
            Authentication authentication
    ) {
        var admin = securityUtil.getUser(authentication);
        NewsArticle updated = newsArticleService.toggleStatus(id, admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Đã cập nhật trạng thái xuất bản", updated));
    }

    @DeleteMapping("/news/{id}")
    public ResponseEntity<ApiResponse<String>> deleteNewsArticle(
            @PathVariable Long id,
            Authentication authentication
    ) {
        var admin = securityUtil.getUser(authentication);
        newsArticleService.deleteArticle(id, admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Xóa bài viết thành công", null));
    }

    // ==================== 7. LỊCH SỬ ĐĂNG NHẬP ====================

    @GetMapping("/login-history")
    public ResponseEntity<ApiResponse<Page<LoginHistory>>> getLoginHistory(
            @RequestParam(required = false) LoginHistory.LoginStatus status,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                loginHistoryService.searchLoginHistory(
                        status, role, keyword, startDate, endDate, PageRequest.of(page, size)
                )
        ));
    }

    @GetMapping("/login-history/summary")
    public ResponseEntity<ApiResponse<LoginHistoryService.LoginHistorySummary>> getLoginHistorySummary() {
        return ResponseEntity.ok(ApiResponse.success(loginHistoryService.getSummary()));
    }
}
