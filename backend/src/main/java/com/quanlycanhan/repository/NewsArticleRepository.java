package com.quanlycanhan.repository;

import com.quanlycanhan.entity.NewsArticle;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NewsArticleRepository extends JpaRepository<NewsArticle, Long> {

    Optional<NewsArticle> findBySlug(String slug);

    Optional<NewsArticle> findBySlugAndStatus(String slug, NewsArticle.ArticleStatus status);

    boolean existsBySlug(String slug);

    long countByStatus(NewsArticle.ArticleStatus status);

    @Query("SELECT n FROM NewsArticle n WHERE " +
           "(:status IS NULL OR n.status = :status) " +
           "AND (:category IS NULL OR :category = '' OR LOWER(n.category) = LOWER(:category)) " +
           "AND (:keyword IS NULL OR :keyword = '' OR " +
           "LOWER(n.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(n.summary) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(n.category) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(n.tags) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "ORDER BY n.featured DESC, COALESCE(n.publishedAt, n.createdAt) DESC, n.id DESC")
    Page<NewsArticle> searchArticles(
        @Param("status") NewsArticle.ArticleStatus status,
        @Param("category") String category,
        @Param("keyword") String keyword,
        Pageable pageable
    );
}
