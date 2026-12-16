package com.quanlycanhan.service;

import java.util.Map;
import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.quanlycanhan.dto.request.LoginRequest;
import com.quanlycanhan.dto.request.RegisterRequest;
import com.quanlycanhan.dto.response.AuthResponse;
import com.quanlycanhan.entity.LoginHistory;
import com.quanlycanhan.entity.User;
import com.quanlycanhan.entity.User.UserStatus;
import com.quanlycanhan.exception.BusinessException;
import com.quanlycanhan.exception.ErrorCode;
import com.quanlycanhan.repository.UserRepository;

import lombok.RequiredArgsConstructor;

/**
 * Service xử lý authentication – ĐÃ FIX 100% LUỒNG ĐĂNG KÝ + OTP + ĐĂNG NHẬP
 * → Đăng ký xong KHÔNG tự động login
 * → User chỉ ACTIVE sau khi verify OTP
 * → Đăng nhập chỉ thành công khi đã ACTIVE
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;
    private final EmailService emailService;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsServiceImpl userDetailsService;
    private final LoginAttemptService loginAttemptService;
    private final TwoFactorService twoFactorService;
    private final RedisTemplate<String, Object> redisTemplate;
    private final LoginHistoryService loginHistoryService;
    private final SystemInfoService systemInfoService;

    @Value("${jwt.refresh-expiration:604800000}") // 7 ngày mặc định
    private Long refreshExpiration;

    /**
     * ĐĂNG KÝ – CHỈ TẠO USER + GỬI OTP, KHÔNG TỰ ĐỘNG LOGIN!!!
     */
    @Transactional
    public void register(RegisterRequest request) {
        if (systemInfoService != null && !systemInfoService.isRegistrationAllowed()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST,
                    "Hệ thống hiện đang tạm khóa chức năng đăng ký tài khoản mới.");
        }

        // 1. Kiểm tra email trùng
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException(ErrorCode.EMAIL_ALREADY_USED);
        }

        // 2. Tạo user với trạng thái PENDING
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(User.UserRole.USER)
                .status(UserStatus.PENDING)  // ← BẮT BUỘC PENDING
                .build();

        userRepository.save(user);
        logger.info("Đã tạo user mới: {} (status: PENDING)", request.getEmail());

        // 3. Gửi OTP (nếu bật)
        if (otpService.isOtpEnabled()) {
            String otp = otpService.generateOtp();
            otpService.saveOtp(request.getEmail(), otp);
            EmailService.EmailSendResult emailResult = emailService.sendOtpEmail(request.getEmail(), otp);
            if (!emailResult.sent()) {
                otpService.deleteOtp(request.getEmail());
                throw new BusinessException(ErrorCode.EMAIL_DELIVERY_FAILED);
            }
            logger.info("Đã gửi OTP thành công đến: {}", request.getEmail());
        } else {
            // OTP tắt → active luôn (chỉ dùng khi test)
            user.setStatus(UserStatus.ACTIVE);
            userRepository.save(user);
            logger.info("OTP tắt → tài khoản {} được active ngay", request.getEmail());
        }
    }

    /**
     * XÁC THỰC OTP → ACTIVE USER
     */
    @Transactional
    public void verifyOtp(String email, String otp) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_WITH_EMAIL_NOT_FOUND));

        if (user.getStatus() == UserStatus.ACTIVE) {
            throw new BusinessException(ErrorCode.OTP_ALREADY_VERIFIED);
        }

        if (!otpService.verifyOtp(email, otp)) {
            throw new BusinessException(ErrorCode.OTP_INVALID_OR_EXPIRED);
        }

        user.setStatus(UserStatus.ACTIVE);
        userRepository.save(user);
        logger.info("User {} đã verify OTP thành công và được ACTIVE", email);
    }

    /**
     * GỬI LẠI OTP
     */
    public void resendOtp(String email) {
        if (!otpService.isOtpEnabled()) {
            throw new BusinessException(ErrorCode.OTP_FEATURE_DISABLED);
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() != UserStatus.PENDING) {
            throw new BusinessException(ErrorCode.OTP_ALREADY_VERIFIED);
        }

        String otp = otpService.generateOtp();
        otpService.saveOtp(email, otp);
        EmailService.EmailSendResult emailResult = emailService.sendOtpEmail(email, otp);
        if (!emailResult.sent()) {
            otpService.deleteOtp(email);
            throw new BusinessException(ErrorCode.EMAIL_DELIVERY_FAILED);
        }
        logger.info("Đã gửi lại OTP cho: {}", email);
    }

    /**
     * ĐĂNG NHẬP – CHỈ CHO PHÉP KHI USER ĐÃ ACTIVE
     */
    @Transactional
    public AuthResponse login(LoginRequest request) {
        return login(request, null, null);
    }

    /**
     * ĐĂNG NHẬP KÈM GHI NHẬN LỊCH SỬ ĐĂNG NHẬP (IP, User-Agent)
     */
    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress, String userAgent) {
        String email = request.getEmail();

        // Kiểm tra khóa tài khoản
        if (loginAttemptService.isAccountLocked(email)) {
            recordHistory(null, email, null, null, LoginHistory.LoginStatus.LOCKED,
                    "Tài khoản đang bị khóa tạm thời do đăng nhập sai nhiều lần", ipAddress, userAgent);
            throw new BusinessException(ErrorCode.ACCOUNT_TEMPORARILY_LOCKED);
        }

        // Load user
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    recordHistory(null, email, null, null, LoginHistory.LoginStatus.FAILED,
                            "Email không tồn tại trong hệ thống", ipAddress, userAgent);
                    return new BusinessException(ErrorCode.INVALID_CREDENTIALS);
                });

        // ← KIỂM TRA USER ĐÃ ACTIVE CHƯA – QUAN TRỌNG NHẤT!!!
        if (user.getStatus() != UserStatus.ACTIVE) {
            String reason = switch (user.getStatus()) {
                case PENDING -> "Tài khoản chưa kích hoạt OTP";
                case DISABLED -> "Tài khoản đã bị quản trị viên vô hiệu hóa";
                case LOCKED -> "Tài khoản đang bị khóa";
                default -> "Trạng thái tài khoản không hợp lệ";
            };
            recordHistory(user.getId(), user.getEmail(), user.getFullName(),
                    user.getRole() != null ? user.getRole().name() : null,
                    LoginHistory.LoginStatus.BLOCKED, reason, ipAddress, userAgent);
            throw new BusinessException(ErrorCode.ACCOUNT_NOT_ACTIVATED);
        }

        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
        } catch (BadCredentialsException e) {
            loginAttemptService.recordFailedLogin(email);
            recordHistory(user.getId(), user.getEmail(), user.getFullName(),
                    user.getRole() != null ? user.getRole().name() : null,
                    LoginHistory.LoginStatus.FAILED, "Sai mật khẩu", ipAddress, userAgent);
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }

        // Kiểm tra 2FA
        if (Boolean.TRUE.equals(user.getTwoFactorEnabled()) && user.getTwoFactorSecret() != null) {
            if (request.getTotpCode() == null || request.getTotpCode().trim().isEmpty()) {
                recordHistory(user.getId(), user.getEmail(), user.getFullName(),
                        user.getRole() != null ? user.getRole().name() : null,
                        LoginHistory.LoginStatus.FAILED, "Thiếu mã xác thực 2FA", ipAddress, userAgent);
                throw new BusinessException(ErrorCode.OTP_REQUIRED);
            }
            if (!twoFactorService.verifyTotp(user.getTwoFactorSecret(), request.getTotpCode())) {
                recordHistory(user.getId(), user.getEmail(), user.getFullName(),
                        user.getRole() != null ? user.getRole().name() : null,
                        LoginHistory.LoginStatus.FAILED, "Mã xác thực 2FA không đúng", ipAddress, userAgent);
                throw new BusinessException(ErrorCode.OTP_INVALID_OR_EXPIRED);
            }
        }

        loginAttemptService.resetFailedLoginAttempts(email);

        UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        String accessToken = jwtService.generateToken(userDetails);

        // Tạo refresh token và lưu vào Redis để hỗ trợ refresh token rotation
        java.util.Map<String, Object> refreshClaims = new java.util.HashMap<>();
        refreshClaims.put("type", "refresh");
        String refreshToken = jwtService.generateTokenWithExpiration(
                refreshClaims, userDetails, refreshExpiration
        );
        saveRefreshToken(user.getEmail(), refreshToken);

        recordHistory(user.getId(), user.getEmail(), user.getFullName(),
                user.getRole() != null ? user.getRole().name() : null,
                LoginHistory.LoginStatus.SUCCESS, null, ipAddress, userAgent);

        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshToken)
                .type("Bearer")
                .user(AuthResponse.UserInfo.builder()
                        .id(user.getId())
                        .email(user.getEmail())
                        .fullName(user.getFullName())
                        .phone(user.getPhone())
                        .avatar(user.getAvatar())
                        .avatarUrl(user.getAvatar())
                        .role(user.getRole() != null ? user.getRole().name() : "USER")
                        .twoFactorEnabled(user.getTwoFactorEnabled())
                        .theme(user.getTheme())
                        .language(user.getLanguage())
                        .build())
                .build();
    }

    private void recordHistory(
            Long userId,
            String email,
            String fullName,
            String role,
            LoginHistory.LoginStatus status,
            String failureReason,
            String ipAddress,
            String userAgent
    ) {
        if (loginHistoryService != null) {
            loginHistoryService.recordLoginAttempt(
                    userId, email, fullName, role, status, failureReason, ipAddress, userAgent
            );
        }
    }

    @Transactional(readOnly = true)
    public AuthResponse refresh(String refreshToken) {
        String email = jwtService.extractUsername(refreshToken);
        UserDetails userDetails = userDetailsService.loadUserByUsername(email);

        // 1. Kiểm tra token hợp lệ về mặt chữ ký + hạn
        if (!jwtService.isTokenValid(refreshToken, userDetails)) {
            throw new BusinessException(ErrorCode.REFRESH_TOKEN_INVALID);
        }

        // 2. Đảm bảo đúng loại "refresh"
        String type = jwtService.extractClaim(refreshToken, claims -> claims.get("type", String.class));
        if (!"refresh".equals(type)) {
            throw new BusinessException(ErrorCode.REFRESH_TOKEN_INVALID);
        }

        // 3. Kiểm tra rotation: refreshToken phải trùng với token đang lưu trong Redis
        String redisKey = buildRefreshTokenKey(email);
        Object stored = redisTemplate.opsForValue().get(redisKey);
        if (stored == null || !refreshToken.equals(stored.toString())) {
            // Token đã bị rotate hoặc không phải token mới nhất → từ chối
            throw new BusinessException(ErrorCode.REFRESH_TOKEN_INVALID);
        }

        // 4. Sinh mới cả access token và refresh token, cập nhật Redis (rotation)
        String newAccessToken = jwtService.generateToken(userDetails);
        java.util.Map<String, Object> newRefreshClaims = new java.util.HashMap<>();
        newRefreshClaims.put("type", "refresh");
        String newRefreshToken = jwtService.generateTokenWithExpiration(
                newRefreshClaims, userDetails, refreshExpiration
        );
        saveRefreshToken(email, newRefreshToken);

        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        return AuthResponse.builder()
            .token(newAccessToken)
            .refreshToken(newRefreshToken)
            .type("Bearer")
            .user(AuthResponse.UserInfo.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .avatarUrl(user.getAvatar())
                .role(user.getRole().name())
                .twoFactorEnabled(user.getTwoFactorEnabled())
                .theme(user.getTheme())
                .language(user.getLanguage())
                .build())
            .build();
    }

    private String buildRefreshTokenKey(String email) {
        return "auth:refresh_token:" + email;
    }

    /**
     * Lưu refresh token hiện tại vào Redis để hỗ trợ rotation:
     * - Mỗi user chỉ có 1 refresh token hợp lệ tại một thời điểm.
     */
    private void saveRefreshToken(String email, String refreshToken) {
        String key = buildRefreshTokenKey(email);
        try {
            long ttlSeconds = (refreshExpiration != null ? refreshExpiration : 604800000L) / 1000;
            redisTemplate.opsForValue().set(key, refreshToken, ttlSeconds, TimeUnit.SECONDS);
        } catch (Exception e) {
            logger.warn("Không thể lưu refresh token vào Redis cho {}: {}", email, e.getMessage());
        }
    }

    /**
     * Quên mật khẩu
     * - Tạo reset token
     * - Gửi link reset password về email
     */
    @Transactional
    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new BusinessException(ErrorCode.USER_WITH_EMAIL_NOT_FOUND, email));

        // Tạo reset token (JWT với expiration 15 phút)
        java.util.Map<String, Object> resetClaims = new java.util.HashMap<>();
        resetClaims.put("type", "reset_password");
        String resetToken = jwtService.generateToken(
            resetClaims,
            userDetailsService.loadUserByUsername(email)
        );

        String redisKey = "reset_password:" + email;
        try {
            redisTemplate.opsForValue().set(redisKey, resetToken, 15, TimeUnit.MINUTES);
        } catch (Exception e) {
            logger.warn("Không thể lưu reset token vào Redis cho {}: {}", email, e.getMessage());
        }

        // Gửi email và chỉ trả thành công khi email đã được gửi.
        EmailService.EmailSendResult emailResult = emailService.sendResetPasswordEmail(email, resetToken);
        if (!emailResult.sent()) {
            try {
                redisTemplate.delete(redisKey);
            } catch (Exception e) {
                logger.warn("Không thể xóa reset token sau khi gửi email thất bại: {}", e.getMessage());
            }
            throw new BusinessException(ErrorCode.EMAIL_DELIVERY_FAILED);
        }
    }

    /**
     * Reset mật khẩu
     * - Verify reset token
     * - Cập nhật password mới
     */
    @Transactional
    public void resetPassword(String token, String newPassword) {
        // Verify token
        String email = jwtService.extractUsername(token);
        UserDetails userDetails = userDetailsService.loadUserByUsername(email);

        if (!jwtService.isTokenValid(token, userDetails)) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }

        String redisKey = "reset_password:" + email;
        Object stored = null;
        try {
            stored = redisTemplate.opsForValue().get(redisKey);
        } catch (Exception e) {
            logger.warn("Không thể đọc reset token từ Redis cho {}: {}", email, e.getMessage());
        }
        if (stored == null || !token.equals(stored.toString())) {
            throw new BusinessException(ErrorCode.TOKEN_ALREADY_USED);
        }

        // Cập nhật password
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        try {
            redisTemplate.delete(redisKey);
        } catch (Exception e) {
            logger.warn("Không thể xóa reset token trong Redis cho {}: {}", email, e.getMessage());
        }
    }
    
}

