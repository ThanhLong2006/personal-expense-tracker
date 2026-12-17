package com.quanlycanhan.service;

import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/**
 * Service gửi email
 * - Gửi OTP qua email
 * - Gửi link reset password
 * - Gửi thông báo
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:}")
    private String fromEmail;

    @Value("${spring.mail.username:}")
    private String smtpUsername;

    @Value("${spring.mail.password:}")
    private String smtpPassword;

    @org.springframework.beans.factory.annotation.Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${otp.enabled:true}")
    private boolean otpEnabled;

    /**
     * Gửi OTP qua email và trả về kết quả để không xác nhận đăng ký khi email chưa được gửi.
     */
    public EmailSendResult sendOtpEmail(String toEmail, String otp) {
        if (!otpEnabled) {
            log.warn("OTP email was not sent because OTP is disabled");
            return new EmailSendResult(false, "OTP is disabled");
        }
        if (!isSmtpConfigured()) {
            log.warn("OTP email was not sent because SMTP credentials or MAIL_FROM are missing");
            return new EmailSendResult(false, "SMTP email delivery is not configured");
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail.trim());
            helper.setTo(toEmail);
            helper.setSubject("Mã OTP xác thực tài khoản - Quản Lý Chi Tiêu Cá Nhân");

            // Nội dung email HTML
            String htmlContent = buildOtpEmailContent(otp);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            return new EmailSendResult(true, null);
        } catch (Exception e) {
            log.warn("Unable to send OTP email due to an SMTP error", e);
            return new EmailSendResult(false, "Email delivery failed");
        }
    }

    /**
     * Gửi link reset password
     */
    public EmailSendResult sendResetPasswordEmail(String toEmail, String resetToken) {
        if (!isSmtpConfigured()) {
            log.warn("Password reset email was not sent because SMTP credentials or MAIL_FROM are missing");
            return new EmailSendResult(false, "SMTP email delivery is not configured");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail.trim());
            helper.setTo(toEmail);
            helper.setSubject("Đặt lại mật khẩu - Quản Lý Chi Tiêu Cá Nhân");

            // Link reset password (frontend sẽ xử lý)
            String resetLink = frontendUrl + "/reset-password?token=" + resetToken;

            // Nội dung email HTML
            String htmlContent = buildResetPasswordEmailContent(resetLink);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            return new EmailSendResult(true, null);
        } catch (Exception e) {
            log.warn("Unable to send password reset email due to an SMTP error", e);
            return new EmailSendResult(false, "Email delivery failed");
        }
    }

    /**
     * Kết quả gửi email đồng bộ
     */
    public record EmailSendResult(boolean sent, String errorMessage) {}

    private boolean isSmtpConfigured() {
        if (!hasText(smtpUsername) || !hasText(smtpPassword) || !hasText(fromEmail)) {
            return false;
        }
        try {
            InternetAddress sender = new InternetAddress(fromEmail.trim(), true);
            sender.validate();
            return true;
        } catch (AddressException e) {
            return false;
        }
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    /**
     * Gửi email phản hồi liên hệ từ Website về Gmail người gửi (đồng bộ để trả trạng thái cho Admin)
     */
    public EmailSendResult sendFeedbackReplyEmailSync(
            String toEmail,
            String recipientName,
            String originalSubject,
            String originalMessage,
            String replyMessage
    ) {
        if (toEmail == null || toEmail.trim().isEmpty()) {
            return new EmailSendResult(false, "Địa chỉ email người nhận không hợp lệ");
        }
        if (!isSmtpConfigured()) {
            log.warn("Không thể gửi email phản hồi tới {} vì chưa cấu hình SMTP hoặc MAIL_FROM", toEmail);
            return new EmailSendResult(false, "Máy chủ chưa cấu hình SMTP và MAIL_FROM");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail.trim());
            helper.setTo(toEmail.trim());
            helper.setSubject("Phản hồi từ Quản Lý Chi Tiêu Cá Nhân: " + (originalSubject != null ? originalSubject : "Hỗ trợ"));

            String safeName = org.springframework.web.util.HtmlUtils.htmlEscape(recipientName != null ? recipientName : "Quý khách");
            String safeSubject = org.springframework.web.util.HtmlUtils.htmlEscape(originalSubject != null ? originalSubject : "");
            String safeOriginal = org.springframework.web.util.HtmlUtils.htmlEscape(originalMessage != null ? originalMessage : "").replace("\n", "<br/>");
            String safeReply = org.springframework.web.util.HtmlUtils.htmlEscape(replyMessage != null ? replyMessage : "").replace("\n", "<br/>");

            String htmlContent = """
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; background: #f8fafc; margin: 0; padding: 20px; }
                        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; }
                        .header { background: linear-gradient(135deg, #0EA5E9, #00C4B4); color: white; padding: 24px; text-align: center; }
                        .content { padding: 28px; }
                        .reply-box { background: #f0f9ff; border-left: 4px solid #0EA5E9; padding: 16px; border-radius: 8px; margin: 16px 0; }
                        .orig-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 8px; margin-top: 20px; font-size: 13px; color: #475569; }
                        .footer { text-align: center; padding: 16px; color: #94a3b8; font-size: 12px; border-top: 1px solid #f1f5f9; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h2 style="margin:0;">Phản Hồi Yêu Cầu Hỗ Trợ</h2>
                            <p style="margin:6px 0 0;opacity:0.9;font-size:13px;">Hệ thống Quản Lý Chi Tiêu Cá Nhân (MEME)</p>
                        </div>
                        <div class="content">
                            <p>Xin chào <strong>%s</strong>,</p>
                            <p>Cảm ơn bạn đã liên hệ với chúng tôi. Quản trị viên đã phản hồi yêu cầu của bạn với nội dung sau:</p>
                            <div class="reply-box">%s</div>
                            <div class="orig-box">
                                <strong>Nội dung bạn đã gửi (%s):</strong><br/>
                                <div style="margin-top:6px;">%s</div>
                            </div>
                        </div>
                        <div class="footer">
                            © 2026 Quản Lý Chi Tiêu Cá Nhân (MEME). Vui lòng liên hệ lại qua website nếu bạn cần hỗ trợ thêm.
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(safeName, safeReply, safeSubject, safeOriginal);

            helper.setText(htmlContent, true);
            mailSender.send(message);
            return new EmailSendResult(true, null);
        } catch (Exception e) {
            log.warn("Lỗi SMTP khi gửi email phản hồi tới {}", toEmail, e);
            return new EmailSendResult(false, e.getMessage());
        }
    }

    /**
     * Tạo nội dung email OTP (HTML)
     */
    private String buildOtpEmailContent(String otp) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #00C4B4; color: white; padding: 20px; text-align: center; border-radius: 24px 24px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 24px 24px; }
                    .otp-code { font-size: 32px; font-weight: bold; color: #00C4B4; text-align: center; padding: 20px; background: white; border-radius: 24px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Mã OTP Xác Thực</h1>
                    </div>
                    <div class="content">
                        <p>Xin chào,</p>
                        <p>Bạn đang đăng ký tài khoản trên ứng dụng <strong>Quản Lý Chi Tiêu Cá Nhân</strong>.</p>
                        <p>Mã OTP của bạn là:</p>
                        <div class="otp-code">%s</div>
                        <p><strong>Lưu ý:</strong> Mã OTP có hiệu lực trong <strong>3 phút</strong>. Vui lòng không chia sẻ mã này với bất kỳ ai.</p>
                        <p>Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.</p>
                    </div>
                    <div class="footer">
                        <p>© 2024 Quản Lý Chi Tiêu Cá Nhân. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(otp);
    }

    /**
     * Tạo nội dung email reset password (HTML)
     */
    private String buildResetPasswordEmailContent(String resetLink) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #00C4B4; color: white; padding: 20px; text-align: center; border-radius: 24px 24px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 24px 24px; }
                    .button { display: inline-block; padding: 15px 30px; background: #00C4B4; color: white; text-decoration: none; border-radius: 24px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Đặt Lại Mật Khẩu</h1>
                    </div>
                    <div class="content">
                        <p>Xin chào,</p>
                        <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản của mình.</p>
                        <p>Vui lòng click vào nút bên dưới để đặt lại mật khẩu:</p>
                        <p style="text-align: center;">
                            <a href="%s" class="button">Đặt Lại Mật Khẩu</a>
                        </p>
                        <p><strong>Lưu ý:</strong> Link này có hiệu lực trong <strong>15 phút</strong>. Vui lòng không chia sẻ link này với bất kỳ ai.</p>
                        <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
                    </div>
                    <div class="footer">
                        <p>© 2024 Quản Lý Chi Tiêu Cá Nhân. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(resetLink);
    }
}

