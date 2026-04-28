package com.smartcampus.hub.util;

import com.smartcampus.hub.exception.NotFoundException;
import com.smartcampus.hub.model.User;
import com.smartcampus.hub.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.stereotype.Component;

@Component
public class SecurityUtil {
  private final UserRepository userRepository;

  public SecurityUtil(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  public User currentUser() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    Object principal = auth.getPrincipal();
    String email;
    if (principal instanceof DefaultOAuth2User oauth2User) {
      email = oauth2User.getAttribute("email");
    } else {
      email = auth.getName();
    }
    return userRepository.findByEmail(email).orElseThrow(() -> new NotFoundException("Authenticated user not found"));
  }
}

