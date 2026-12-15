package com.quanlycanhan.controller;

import com.quanlycanhan.dto.response.ApiResponse;
import com.quanlycanhan.entity.RecurringTransaction;
import com.quanlycanhan.service.RecurringTransactionService;
import com.quanlycanhan.util.SecurityUtil;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/recurring-transactions")
@RequiredArgsConstructor
public class RecurringTransactionController {

    private final RecurringTransactionService recurringTransactionService;
    private final SecurityUtil securityUtil;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RecurringTransaction>>> getRecurringTransactions(Authentication authentication) {
        Long userId = securityUtil.getUserId(authentication);
        List<RecurringTransaction> list = recurringTransactionService.getUserRecurringTransactions(userId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RecurringTransaction>> createRecurringTransaction(
            @RequestBody RecurringTransactionRequest request,
            Authentication authentication) {
        Long userId = securityUtil.getUserId(authentication);
        RecurringTransaction created = recurringTransactionService.createRecurringTransaction(
                userId,
                request.getCategoryId(),
                request.getAmount(),
                request.getCurrency(),
                request.getFrequency(),
                request.getStartDate(),
                request.getEndDate(),
                request.getNote(),
                request.getStatus()
        );
        return ResponseEntity.ok(ApiResponse.success("Tạo giao dịch định kỳ thành công", created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<RecurringTransaction>> updateRecurringTransaction(
            @PathVariable Long id,
            @RequestBody RecurringTransactionRequest request,
            Authentication authentication) {
        Long userId = securityUtil.getUserId(authentication);
        RecurringTransaction updated = recurringTransactionService.updateRecurringTransaction(
                id,
                userId,
                request.getCategoryId(),
                request.getAmount(),
                request.getCurrency(),
                request.getFrequency(),
                request.getStartDate(),
                request.getEndDate(),
                request.getNote(),
                request.getStatus()
        );
        return ResponseEntity.ok(ApiResponse.success("Cập nhật giao dịch định kỳ thành công", updated));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<RecurringTransaction>> toggleRecurringTransaction(
            @PathVariable Long id,
            Authentication authentication) {
        Long userId = securityUtil.getUserId(authentication);
        RecurringTransaction updated = recurringTransactionService.toggleStatus(id, userId);
        return ResponseEntity.ok(ApiResponse.success(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteRecurringTransaction(
            @PathVariable Long id,
            Authentication authentication) {
        Long userId = securityUtil.getUserId(authentication);
        recurringTransactionService.deleteRecurringTransaction(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công", null));
    }

    /**
     * Endpoint to manually trigger processing for current user
     */
    @PostMapping("/process")
    public ResponseEntity<ApiResponse<Integer>> processManual(Authentication authentication) {
        Long userId = securityUtil.getUserId(authentication);
        int count = recurringTransactionService.processUserRecurringTransactions(userId);
        return ResponseEntity.ok(ApiResponse.success("Đã xử lý " + count + " giao dịch định kỳ", count));
    }

    @Data
    public static class RecurringTransactionRequest {
        private Long categoryId;
        private BigDecimal amount;
        private String currency;
        private RecurringTransaction.Frequency frequency;
        private LocalDate startDate;
        private LocalDate endDate;
        private String note;
        private RecurringTransaction.Status status;
    }
}
