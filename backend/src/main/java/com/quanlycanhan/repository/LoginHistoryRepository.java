package com.quanlycanhan.repository;

import com.quanlycanhan.entity.LoginHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface LoginHistoryRepository extends JpaRepository<LoginHistory, Long> {

    long countByStatus(LoginHistory.LoginStatus status);

    long countByCreatedAtAfter(LocalDateTime after);

    long countByStatusAndCreatedAtAfter(LoginHistory.LoginStatus status, LocalDateTime after);

    @Query("SELECT l FROM LoginHistory l WHERE " +
           "(:status IS NULL OR l.status = :status) " +
           "AND (:role IS NULL OR :role = '' OR UPPER(l.role) = UPPER(:role)) " +
           "AND (:startDateTime IS NULL OR l.createdAt >= :startDateTime) " +
           "AND (:endDateTime IS NULL OR l.createdAt <= :endDateTime) " +
           "AND (:keyword IS NULL OR :keyword = '' OR " +
           "LOWER(l.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(COALESCE(l.fullName, '')) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(COALESCE(l.ipAddress, '')) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(COALESCE(l.deviceInfo, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "ORDER BY l.createdAt DESC, l.id DESC")
    Page<LoginHistory> searchLoginHistory(
        @Param("status") LoginHistory.LoginStatus status,
        @Param("role") String role,
        @Param("keyword") String keyword,
        @Param("startDateTime") LocalDateTime startDateTime,
        @Param("endDateTime") LocalDateTime endDateTime,
        Pageable pageable
    );
}
