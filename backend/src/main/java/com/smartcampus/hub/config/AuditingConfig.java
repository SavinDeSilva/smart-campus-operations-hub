package com.smartcampus.hub.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;

import java.util.Optional;

@Configuration
@EnableJpaAuditing
public class AuditingConfig {
  @Bean
  public AuditorAware<String> auditorProvider() {
    return () -> {
      Authentication auth = SecurityContextHolder.getContext().getAuthentication();
      if (auth == null || !auth.isAuthenticated()) {
        return Optional.of("system");
      }
      Object principal = auth.getPrincipal();
      if (principal instanceof DefaultOAuth2User oauth2User) {
        String email = oauth2User.getAttribute("email");
        return Optional.ofNullable(email).or(() -> Optional.of("system"));
      }
      String name = auth.getName();
      if (name == null || name.isBlank()) {
        return Optional.of("system");
      }
      return Optional.of(name);
    };
  }
}
