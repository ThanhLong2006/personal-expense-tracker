package com.quanlycanhan.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Properties;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import jakarta.mail.Session;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;

@ExtendWith(MockitoExtension.class)
class EmailServiceTest {

    @Mock
    private JavaMailSender mailSender;

    private EmailService emailService;

    @BeforeEach
    void setUp() {
        emailService = new EmailService(mailSender);
        ReflectionTestUtils.setField(emailService, "otpEnabled", true);
        ReflectionTestUtils.setField(emailService, "smtpUsername", "apikey");
        ReflectionTestUtils.setField(emailService, "smtpPassword", "sendgrid-api-key");
        ReflectionTestUtils.setField(emailService, "fromEmail", "verified@example.com");
    }

    @Test
    void sendOtpEmailUsesVerifiedFromAddressInsteadOfSmtpUsername() throws Exception {
        MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(message);

        EmailService.EmailSendResult result = emailService.sendOtpEmail("user@example.com", "123456");

        assertTrue(result.sent());
        ArgumentCaptor<MimeMessage> sentMessage = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender).send(sentMessage.capture());
        InternetAddress from = (InternetAddress) sentMessage.getValue().getFrom()[0];
        assertEquals("verified@example.com", from.getAddress());
    }

    @Test
    void sendOtpEmailFailsClearlyWhenSmtpCredentialsAreMissing() {
        ReflectionTestUtils.setField(emailService, "smtpPassword", "");

        EmailService.EmailSendResult result = emailService.sendOtpEmail("user@example.com", "123456");

        assertFalse(result.sent());
        assertEquals("SMTP email delivery is not configured", result.errorMessage());
        verify(mailSender, never()).createMimeMessage();
    }

    @Test
    void sendOtpEmailRejectsSmtpUsernameAsSenderAddress() {
        ReflectionTestUtils.setField(emailService, "fromEmail", "apikey");

        EmailService.EmailSendResult result = emailService.sendOtpEmail("user@example.com", "123456");

        assertFalse(result.sent());
        verify(mailSender, never()).createMimeMessage();
    }
}
