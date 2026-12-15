package com.quanlycanhan.controller;

import com.quanlycanhan.dto.response.ApiResponse;
import com.quanlycanhan.entity.Category;
import com.quanlycanhan.exception.BusinessException;
import com.quanlycanhan.exception.ErrorCode;
import com.quanlycanhan.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/**
 * Controller Admin - Quản lý danh mục (cài đặt danh mục có sẵn cho người dùng)
 * - Yêu cầu role ADMIN
 * - Đồng bộ cache ngay lập tức với giao diện người dùng
 */
@RestController
@RequestMapping("/admin/categories")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminCategoryController {

    private final CategoryRepository categoryRepository;

    /**
     * Lấy tất cả categories (lọc deleted = false, keyword, type)
     */
    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Page<Category>>> getAllCategories(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("systemDefault").descending()
                .and(Sort.by("sortOrder").ascending())
                .and(Sort.by("name").ascending()));

        String normalizedKeyword = (keyword != null && !keyword.trim().isEmpty()) ? keyword.trim() : null;
        String normalizedType = (type != null && !type.trim().isEmpty()) ? type.trim() : null;

        Page<Category> categories = categoryRepository.searchCategoriesForAdmin(
                normalizedKeyword, normalizedType, pageable);

        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    /**
     * Tạo danh mục mới (mặc định là danh mục hệ thống có sẵn cho người dùng)
     */
    @PostMapping
    @Transactional
    @CacheEvict(value = {"userCategoriesV2", "systemCategoriesV2"}, allEntries = true)
    public ResponseEntity<ApiResponse<Category>> createCategory(
            @RequestBody CreateCategoryRequest request) {
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Tên danh mục không được để trống");
        }

        Category parent = null;
        if (request.getParentId() != null) {
            parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.CATEGORY_NOT_FOUND));
        }

        String resolvedType = request.getType() != null && !request.getType().isEmpty()
                ? request.getType()
                : "expense";
        String defaultColor = "income".equalsIgnoreCase(resolvedType) ? "#10B981" : "#EF4444";

        Category category = Category.builder()
                .user(null)
                .name(request.getName().trim())
                .type(resolvedType)
                .icon(request.getIcon() != null && !request.getIcon().isEmpty() ? request.getIcon() : "FaUtensils")
                .color(request.getColor() != null && !request.getColor().isEmpty() ? request.getColor() : defaultColor)
                .description(request.getDescription())
                .systemDefault(true) // Admin tạo danh mục luôn là danh mục hệ thống hiển thị cho tất cả user
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .parent(parent)
                .deleted(false)
                .build();

        Category saved = categoryRepository.save(category);
        return ResponseEntity.ok(ApiResponse.success("Tạo danh mục thành công", saved));
    }

    /**
     * Cập nhật danh mục (evict cache để user thấy ngay thay đổi)
     */
    @PutMapping("/{id}")
    @Transactional
    @CacheEvict(value = {"userCategoriesV2", "systemCategoriesV2"}, allEntries = true)
    public ResponseEntity<ApiResponse<Category>> updateCategory(
            @PathVariable Long id,
            @RequestBody UpdateCategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CATEGORY_NOT_FOUND));

        if (!Boolean.TRUE.equals(category.getSystemDefault())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Không thể chỉnh sửa danh mục riêng của người dùng");
        }

        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            category.setName(request.getName().trim());
        }
        if (request.getType() != null && !request.getType().isEmpty()) {
            category.setType(request.getType());
        }
        if (request.getIcon() != null) {
            category.setIcon(request.getIcon());
        }
        if (request.getColor() != null) {
            category.setColor(request.getColor());
        }
        if (request.getDescription() != null) {
            category.setDescription(request.getDescription());
        }
        if (request.getSortOrder() != null) {
            category.setSortOrder(request.getSortOrder());
        }
        category.setSystemDefault(true);
        if (request.getParentId() != null) {
            if (request.getParentId().equals(id)) {
                throw new BusinessException(ErrorCode.CATEGORY_INVALID_PARENT);
            }
            Category parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.CATEGORY_NOT_FOUND));
            category.setParent(parent);
        }

        Category saved = categoryRepository.save(category);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật danh mục thành công", saved));
    }

    /**
     * Xóa danh mục (soft delete và evict cache user)
     */
    @DeleteMapping("/{id}")
    @Transactional
    @CacheEvict(value = {"userCategoriesV2", "systemCategoriesV2"}, allEntries = true)
    public ResponseEntity<ApiResponse<String>> deleteCategory(@PathVariable Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.CATEGORY_NOT_FOUND));

        if (!Boolean.TRUE.equals(category.getSystemDefault())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Không thể xóa danh mục riêng của người dùng");
        }

        category.setDeleted(true);
        categoryRepository.save(category);
        return ResponseEntity.ok(ApiResponse.success("Xóa danh mục thành công", null));
    }

    @lombok.Data
    public static class CreateCategoryRequest {
        private String name;
        private String type;
        private String icon;
        private String color;
        private String description;
        private Boolean systemDefault;
        private Integer sortOrder;
        private Long parentId;
    }

    @lombok.Data
    public static class UpdateCategoryRequest {
        private String name;
        private String type;
        private String icon;
        private String color;
        private String description;
        private Boolean systemDefault;
        private Integer sortOrder;
        private Long parentId;
    }
}
