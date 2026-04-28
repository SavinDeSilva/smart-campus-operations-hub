package com.smartcampus.hub.security;

import com.smartcampus.hub.model.Role;
import com.smartcampus.hub.model.RoleName;
import com.smartcampus.hub.model.User;
import com.smartcampus.hub.repository.RoleRepository;
import com.smartcampus.hub.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.HashSet;
import java.util.Optional;

@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {
  private final UserRepository userRepository;
  private final RoleRepository roleRepository;

  @Value("${app.frontend-base-url}")
  private String frontendBaseUrl;

  public OAuth2LoginSuccessHandler(UserRepository userRepository, RoleRepository roleRepository) {
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
  }

  @Override
  public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
      throws IOException, ServletException {
    OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
    String email = Optional.ofNullable(oauth2User.getAttribute("email"))
        .map(Object::toString)
        .orElseThrow(() -> new IllegalStateException("OAuth2 email attribute is missing"));
    String fullName = Optional.ofNullable(oauth2User.getAttribute("name"))
        .map(Object::toString)
        .orElse(email);
    String avatar = Optional.ofNullable(oauth2User.getAttribute("picture"))
        .map(Object::toString)
        .orElse(null);

    User user = userRepository.findByEmail(email).orElseGet(User::new);
    user.setEmail(email);
    user.setFullName(fullName);
    user.setAvatarUrl(avatar);
    if (user.getRoles() == null || user.getRoles().isEmpty()) {
      user.setRoles(new HashSet<>());
      Role userRole = roleRepository.findByName(RoleName.USER)
          .orElseThrow(() -> new IllegalStateException("Default USER role not configured"));
      user.getRoles().add(userRole);
    }
    userRepository.save(user);

    response.sendRedirect(frontendBaseUrl + "/dashboard");
  }
}

