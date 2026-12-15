package com.quanlycanhan.controller;

import com.quanlycanhan.dto.response.ApiResponse;
import com.quanlycanhan.entity.User;
import com.quanlycanhan.exception.BusinessException;
import com.quanlycanhan.exception.ErrorCode;
import com.quanlycanhan.repository.UserRepository;
import com.quanlycanhan.service.FileStorageService;
import com.quanlycanhan.service.TwoFactorService;
import com.quanlycanhan.util.SecurityUtil;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Controller xử lý thông tin cá nhân, mật khẩu, avatar, theme và 2FA của user hiện tại
 */
@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final SecurityUtil securityUtil;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;
    private final TwoFactorService twoFactorService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileDTO>> getCurrentUser(Authentication authentication) {
        User user = securityUtil.getUser(authentication);
        return ResponseEntity.ok(ApiResponse.success(toProfileDTO(user)));
    }

    @PutMapping("/me")
    @Transactional
    public ResponseEntity<ApiResponse<UserProfileDTO>> updateProfile(
            @RequestBody UpdateProfileRequest request,
            Authentication authentication
    ) {
        User user = securityUtil.getUser(authentication);

        if (request.getFullName() != null) {
            String trimmed = request.getFullName().trim();
            if (trimmed.isEmpty()) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Họ và tên không được để trống");
            }
            user.setFullName(trimmed);
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim());
        }
        if (request.getAvatar() != null && !request.getAvatar().trim().isEmpty()) {
            user.setAvatar(request.getAvatar().trim());
        }
        if (request.getTheme() != null && (request.getTheme().equals("light") || request.getTheme().equals("dark"))) {
            user.setTheme(request.getTheme());
        }
        if (request.getLanguage() != null && (request.getLanguage().equals("vi") || request.getLanguage().equals("en"))) {
            user.setLanguage(request.getLanguage());
        }

        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật hồ sơ thành công", toProfileDTO(saved)));
    }

    @PutMapping("/me/password")
    @Transactional
    public ResponseEntity<ApiResponse<String>> changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication
    ) {
        if (request.getCurrentPassword() == null || request.getCurrentPassword().isEmpty()
                || request.getNewPassword() == null || request.getNewPassword().isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới");
        }
        if (request.getNewPassword().length() < 6) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Mật khẩu mới phải có ít nhất 6 ký tự");
        }

        User user = securityUtil.getUser(authentication);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Mật khẩu hiện tại không đúng");
        }
        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Mật khẩu mới không được trùng với mật khẩu hiện tại");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Đổi mật khẩu thành công", null));
    }

    @PutMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ResponseEntity<ApiResponse<UserProfileDTO>> uploadAvatar(
            @RequestParam("avatar") MultipartFile file,
            Authentication authentication
    ) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Vui lòng chọn file ảnh");
        }
        try {
            User user = securityUtil.getUser(authentication);
            String oldAvatar = user.getAvatar();
            String url = fileStorageService.saveFile(file);
            if (oldAvatar != null && oldAvatar.startsWith("/api/files/")) {
                fileStorageService.deleteFile(oldAvatar);
            }
            user.setAvatar(url);
            User saved = userRepository.save(user);
            return ResponseEntity.ok(ApiResponse.success("Cập nhật ảnh đại diện thành công", toProfileDTO(saved)));
        } catch (IllegalArgumentException e) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, e.getMessage());
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "Lỗi khi upload ảnh đại diện: " + e.getMessage());
        }
    }

    @PostMapping("/me/2fa/setup")
    public ResponseEntity<ApiResponse<Map<String, String>>> setupTwoFactor(Authentication authentication) {
        User user = securityUtil.getUser(authentication);
        try {
            String secret = twoFactorService.generateSecret();
            String qrCodeBase64 = twoFactorService.generateQrCode(user.getEmail(), secret);
            Map<String, String> result = new HashMap<>();
            result.put("secret", secret);
            result.put("qrCode", "data:image/png;base64," + qrCodeBase64);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "Không thể tạo mã QR 2FA: " + e.getMessage());
        }
    }

    @PostMapping("/me/2fa/enable")
    @Transactional
    public ResponseEntity<ApiResponse<UserProfileDTO>> enableTwoFactor(
            @RequestBody EnableTwoFactorRequest request,
            Authentication authentication
    ) {
        if (request.getSecret() == null || request.getSecret().isEmpty()
                || request.getCode() == null || request.getCode().isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Thiếu mã bí mật hoặc mã xác thực");
        }
        if (!twoFactorService.verifyTotp(request.getSecret(), request.getCode().trim())) {
            throw new BusinessException(ErrorCode.OTP_INVALID_OR_EXPIRED, "Mã xác thực 2FA không đúng");
        }

        User user = securityUtil.getUser(authentication);
        user.setTwoFactorSecret(request.getSecret());
        user.setTwoFactorEnabled(true);
        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Đã bật xác thực 2 bước", toProfileDTO(saved)));
    }

    @PostMapping("/me/2fa/disable")
    @Transactional
    public ResponseEntity<ApiResponse<UserProfileDTO>> disableTwoFactor(
            @RequestBody(required = false) DisableTwoFactorRequest request,
            Authentication authentication
    ) {
        User user = securityUtil.getUser(authentication);
        if (request != null && request.getPassword() != null && !request.getPassword().isEmpty()) {
            if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "Mật khẩu không đúng");
            }
        }
        user.setTwoFactorEnabled(false);
        user.setTwoFactorSecret(null);
        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Đã tắt xác thực 2 bước", toProfileDTO(saved)));
    }

    @DeleteMapping("/me")
    @Transactional
    public ResponseEntity<ApiResponse<String>> deleteAccount(Authentication authentication) {
        User user = securityUtil.getUser(authentication);
        user.setStatus(User.UserStatus.DISABLED);
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Tài khoản đã được vô hiệu hóa", null));
    }

    private UserProfileDTO toProfileDTO(User user) {
        return UserProfileDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .avatarUrl(user.getAvatar())
                .role(user.getRole().name())
                .twoFactorEnabled(Boolean.TRUE.equals(user.getTwoFactorEnabled()))
                .theme(user.getTheme() != null ? user.getTheme() : "light")
                .language(user.getLanguage() != null ? user.getLanguage() : "vi")
                .createdAt(user.getCreatedAt())
                .build();
    }

    @Data
    @Builder
    public static class UserProfileDTO {
        private Long id;
        private String email;
        private String fullName;
        private String phone;
        private String avatar;
        private String avatarUrl;
        private String role;
        private Boolean twoFactorEnabled;
        private String theme;
        private String language;
        private LocalDateTime createdAt;
    }

    @Data
    public static class UpdateProfileRequest {
        private String fullName;
        private String phone;
        private String avatar;
        private String theme;
        private String language;
    }

    @Data
    public static class ChangePasswordRequest {
        private String currentPassword;
        private String newPassword;
    }

    @Data
    public static class EnableTwoFactorRequest {
        private String secret;
        private String code;
    }

    @Data
    public static class DisableTwoFactorRequest {
        private String password;
    }
}
