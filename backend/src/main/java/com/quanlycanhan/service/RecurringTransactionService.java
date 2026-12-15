package com.quanlycanhan.service;

import com.quanlycanhan.entity.Category;
import com.quanlycanhan.entity.RecurringTransaction;
import com.quanlycanhan.entity.Transaction;
import com.quanlycanhan.entity.User;
import com.quanlycanhan.exception.BusinessException;
import com.quanlycanhan.exception.ErrorCode;
import com.quanlycanhan.repository.CategoryRepository;
import com.quanlycanhan.repository.RecurringTransactionRepository;
import com.quanlycanhan.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecurringTransactionService {

    private final RecurringTransactionRepository recurringTransactionRepository;
    private final TransactionService transactionService;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    /**
     * Chạy định kỳ vào 01:00 mỗi ngày để tạo giao dịch tự động
     */
    @Scheduled(cron = "0 0 1 * * ?")
    @Transactional
    public void processRecurringTransactions() {
        LocalDate today = LocalDate.now();
        log.info("Bắt đầu xử lý giao dịch định kỳ cho ngày: {}", today);

        List<RecurringTransaction> activeList = recurringTransactionRepository.findAllActiveSubscribed(today);
        executeList(activeList, today);
    }

    /**
     * Xử lý thủ công cho user hiện tại và trả về số giao dịch đã tạo
     */
    @Transactional
    public int processUserRecurringTransactions(Long userId) {
        LocalDate today = LocalDate.now();
        List<RecurringTransaction> activeList = recurringTransactionRepository.findActiveByUserId(userId, today);
        return executeList(activeList, today);
    }

    private int executeList(List<RecurringTransaction> activeList, LocalDate today) {
        int createdCount = 0;
        for (RecurringTransaction rt : activeList) {
            try {
                if (shouldExecute(rt, today)) {
                    createTransactionFromRecurring(rt, today);
                    rt.setLastExecutedDate(today);
                    recurringTransactionRepository.save(rt);
                    createdCount++;
                    log.info("Đã tạo giao dịch định kỳ ID: {} cho user: {}", rt.getId(), rt.getUser().getId());
                }
            } catch (Exception e) {
                log.error("Lỗi khi xử lý giao dịch định kỳ ID: {}", rt.getId(), e);
            }
        }
        return createdCount;
    }

    private boolean shouldExecute(RecurringTransaction rt, LocalDate today) {
        if (rt.getLastExecutedDate() == null) {
            return !today.isBefore(rt.getStartDate());
        }

        LocalDate nextDate;
        switch (rt.getFrequency()) {
            case DAILY:
                nextDate = rt.getLastExecutedDate().plusDays(1);
                break;
            case WEEKLY:
                nextDate = rt.getLastExecutedDate().plusWeeks(1);
                break;
            case MONTHLY:
                nextDate = rt.getLastExecutedDate().plusMonths(1);
                break;
            case YEARLY:
                nextDate = rt.getLastExecutedDate().plusYears(1);
                break;
            default:
                return false;
        }

        return !today.isBefore(nextDate);
    }

    private void createTransactionFromRecurring(RecurringTransaction rt, LocalDate date) {
        transactionService.createTransaction(
                rt.getUser().getId(),
                rt.getCategory().getId(),
                rt.getAmount(),
                rt.getCurrency(),
                date,
                rt.getNote() != null && !rt.getNote().isEmpty()
                        ? rt.getNote() + " (Định kỳ)"
                        : "Giao dịch định kỳ",
                "Tự động",
                null,
                Transaction.CreatedBy.USER,
                null
        );
    }

    @Transactional(readOnly = true)
    public List<RecurringTransaction> getUserRecurringTransactions(Long userId) {
        return recurringTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public RecurringTransaction createRecurringTransaction(
            Long userId,
            Long categoryId,
            BigDecimal amount,
            String currency,
            RecurringTransaction.Frequency frequency,
            LocalDate startDate,
            LocalDate endDate,
            String note,
            RecurringTransaction.Status status
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        Category category = resolveUserCategory(categoryId, userId);

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Số tiền phải lớn hơn 0");
        }
        if (startDate == null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Ngày bắt đầu không được để trống");
        }
        if (endDate != null && endDate.isBefore(startDate)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Ngày kết thúc phải sau ngày bắt đầu");
        }

        RecurringTransaction rt = RecurringTransaction.builder()
                .user(user)
                .category(category)
                .amount(amount)
                .currency(currency != null && !currency.isEmpty() ? currency : "VND")
                .frequency(frequency != null ? frequency : RecurringTransaction.Frequency.MONTHLY)
                .startDate(startDate)
                .endDate(endDate)
                .note(note)
                .status(status != null ? status : RecurringTransaction.Status.ACTIVE)
                .build();

        return recurringTransactionRepository.save(rt);
    }

    @Transactional
    public RecurringTransaction updateRecurringTransaction(
            Long id,
            Long userId,
            Long categoryId,
            BigDecimal amount,
            String currency,
            RecurringTransaction.Frequency frequency,
            LocalDate startDate,
            LocalDate endDate,
            String note,
            RecurringTransaction.Status status
    ) {
        RecurringTransaction rt = recurringTransactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy cấu hình giao dịch định kỳ"));

        if (categoryId != null) {
            rt.setCategory(resolveUserCategory(categoryId, userId));
        }
        if (amount != null) {
            if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Số tiền phải lớn hơn 0");
            }
            rt.setAmount(amount);
        }
        if (currency != null && !currency.isEmpty()) {
            rt.setCurrency(currency);
        }
        if (frequency != null) {
            rt.setFrequency(frequency);
        }
        if (startDate != null) {
            rt.setStartDate(startDate);
        }
        rt.setEndDate(endDate);
        if (rt.getEndDate() != null && rt.getStartDate() != null && rt.getEndDate().isBefore(rt.getStartDate())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Ngày kết thúc phải sau ngày bắt đầu");
        }
        if (note != null) {
            rt.setNote(note);
        }
        if (status != null) {
            rt.setStatus(status);
        }

        return recurringTransactionRepository.save(rt);
    }

    @Transactional
    public RecurringTransaction toggleStatus(Long id, Long userId) {
        RecurringTransaction rt = recurringTransactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy cấu hình giao dịch định kỳ"));

        rt.setStatus(rt.getStatus() == RecurringTransaction.Status.ACTIVE
                ? RecurringTransaction.Status.PAUSED
                : RecurringTransaction.Status.ACTIVE);
        return recurringTransactionRepository.save(rt);
    }

    @Transactional
    public void deleteRecurringTransaction(Long id, Long userId) {
        RecurringTransaction rt = recurringTransactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.BAD_REQUEST, "Không tìm thấy cấu hình giao dịch định kỳ"));
        recurringTransactionRepository.delete(rt);
    }

    private Category resolveUserCategory(Long categoryId, Long userId) {
        if (categoryId == null) {
            throw new BusinessException(ErrorCode.CATEGORY_INVALID);
        }
        if (!categoryRepository.existsByIdAndUserOrSystemDefault(categoryId, userId)) {
            throw new BusinessException(ErrorCode.CATEGORY_INVALID);
        }
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new BusinessException(ErrorCode.CATEGORY_NOT_FOUND));
    }
}
