package com.quanlycanhan.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

class JwtServiceTest {

    @Test
    void generatesAndParsesTokenWithExistingSecretLength() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey", "a".repeat(44));
        ReflectionTestUtils.setField(jwtService, "expiration", 3_600_000L);
        UserDetails user = org.springframework.security.core.userdetails.User.builder()
                .username("test@example.com")
                .password("not-used")
                .authorities("ROLE_USER")
                .build();

        String token = jwtService.generateToken(user);

        assertEquals(user.getUsername(), jwtService.extractUsername(token));
    }
}
