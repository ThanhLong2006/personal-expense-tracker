package com.quanlycanhan.repository;

import com.quanlycanhan.entity.Feedback;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    @EntityGraph(attributePaths = "user")
    @Query("SELECT f FROM Feedback f WHERE f.user.id = :userId ORDER BY f.createdAt DESC")
    Page<Feedback> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId, Pageable pageable);

    long countByStatus(Feedback.FeedbackStatus status);

    @EntityGraph(attributePaths = "user")
    @Query("SELECT f FROM Feedback f WHERE " +
           "(:source IS NULL OR f.source = :source) " +
           "AND (:status IS NULL OR f.status = :status) " +
           "AND (:keyword IS NULL OR :keyword = '' OR " +
           "LOWER(f.senderName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.senderEmail) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.subject) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.message) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "ORDER BY f.createdAt DESC")
    Page<Feedback> searchFeedbacks(
        @Param("source") Feedback.FeedbackSource source,
        @Param("status") Feedback.FeedbackStatus status,
        @Param("keyword") String keyword,
        Pageable pageable
    );
}
