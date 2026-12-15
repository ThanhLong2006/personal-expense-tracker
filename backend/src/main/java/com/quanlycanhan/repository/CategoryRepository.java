package com.quanlycanhan.repository;

import com.quanlycanhan.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository cho Category entity
 * - Tìm danh mục của user
 * - Tìm danh mục mặc định hệ thống
 */
@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /**
     * Tìm tất cả danh mục của user (chưa xóa)
     */
    @EntityGraph(attributePaths = {"user", "parent"})
    @Query("SELECT c FROM Category c WHERE " +
           "(c.user.id = :userId OR c.systemDefault = true) " +
           "AND c.deleted = false " +
           "ORDER BY c.sortOrder ASC, c.name ASC")
    List<Category> findByUserIdOrSystemDefault(@Param("userId") Long userId);

    /**
     * Tìm danh mục của user (chỉ danh mục riêng, không bao gồm system default)
     */
    @EntityGraph(attributePaths = {"user", "parent"})
    @Query("SELECT c FROM Category c WHERE c.user.id = :userId AND c.deleted = false ORDER BY c.sortOrder ASC, c.name ASC")
    List<Category> findByUserIdAndDeletedFalseOrderBySortOrderAscNameAsc(@Param("userId") Long userId);

    /**
     * Tìm danh mục mặc định hệ thống
     */
    @EntityGraph(attributePaths = {"user", "parent"})
    List<Category> findBySystemDefaultTrueAndDeletedFalseOrderBySortOrderAscNameAsc();

    /**
     * Tìm danh mục theo ID và user (để kiểm tra quyền sở hữu)
     */
    @Query("SELECT c FROM Category c WHERE c.id = :id AND c.user.id = :userId")
    Optional<Category> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

    /**
     * Kiểm tra danh mục có thuộc user hoặc là system default không
     */
    @Query("SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END FROM Category c " +
           "WHERE c.id = :categoryId " +
           "AND (c.user.id = :userId OR c.systemDefault = true) " +
           "AND c.deleted = false")
    boolean existsByIdAndUserOrSystemDefault(@Param("categoryId") Long categoryId, @Param("userId") Long userId);

    /**
     * Tìm các danh mục con của một danh mục cha
     */
    @EntityGraph(attributePaths = {"user", "parent"})
    @Query("SELECT c FROM Category c WHERE c.parent.id = :parentId AND c.deleted = false ORDER BY c.sortOrder ASC, c.name ASC")
    List<Category> findByParentIdAndDeletedFalseOrderBySortOrderAscNameAsc(@Param("parentId") Long parentId);

    /**
     * Tìm kiếm danh mục cho Admin (chỉ lấy danh mục hệ thống systemDefault = true, ẩn danh mục riêng của user)
     */
    @EntityGraph(attributePaths = {"user", "parent"})
    @Query("SELECT c FROM Category c WHERE c.deleted = false " +
           "AND c.systemDefault = true " +
           "AND (:keyword IS NULL OR :keyword = '' OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "AND (:type IS NULL OR :type = '' OR LOWER(c.type) = LOWER(:type))")
    Page<Category> searchCategoriesForAdmin(
        @Param("keyword") String keyword,
        @Param("type") String type,
        Pageable pageable
    );
}

