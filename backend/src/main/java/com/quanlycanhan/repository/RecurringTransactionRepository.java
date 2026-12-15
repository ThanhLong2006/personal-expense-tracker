package com.quanlycanhan.repository;

import com.quanlycanhan.entity.RecurringTransaction;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface RecurringTransactionRepository extends JpaRepository<RecurringTransaction, Long> {

    @EntityGraph(attributePaths = "category")
    List<RecurringTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);

    @EntityGraph(attributePaths = "category")
    Optional<RecurringTransaction> findByIdAndUserId(Long id, Long userId);

    @EntityGraph(attributePaths = {"category", "user"})
    @Query("SELECT r FROM RecurringTransaction r WHERE r.status = 'ACTIVE' AND (r.endDate IS NULL OR r.endDate >= :today)")
    List<RecurringTransaction> findAllActiveSubscribed(LocalDate today);

    @EntityGraph(attributePaths = {"category", "user"})
    @Query("SELECT r FROM RecurringTransaction r WHERE r.user.id = :userId AND r.status = 'ACTIVE' AND (r.endDate IS NULL OR r.endDate >= :today)")
    List<RecurringTransaction> findActiveByUserId(Long userId, LocalDate today);
}
