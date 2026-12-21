package com.kptl.config;

import java.util.Optional;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@Configuration
@EnableJpaAuditing
public class JpaAuditConfig {

    @Bean
    public AuditorAware<Long> auditorAware(JdbcTemplate jdbcTemplate) {
        return () -> {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !auth.isAuthenticated() || auth.getPrincipal() == null) {
                return Optional.empty();
            }
            String name = auth.getName();
            try {
                return Optional.of(Long.parseLong(name));
            } catch (Exception e) {
                try {
                    Long userId = jdbcTemplate.queryForObject(
                            "SELECT user_id FROM user_master WHERE email = ? LIMIT 1",
                            Long.class,
                            name);
                    return Optional.ofNullable(userId);
                } catch (Exception ex) {
                    return Optional.empty();
                }
            }
        };
    }
}
