package com.smartcampus.hub.controller;

import com.smartcampus.hub.dto.auth.AuthUserDto;
import com.smartcampus.hub.dto.auth.AdminLoginRequest;
import com.smartcampus.hub.model.Role;
import com.smartcampus.hub.model.RoleName;
import com.smartcampus.hub.model.User;
import com.smartcampus.hub.repository.RoleRepository;
import com.smartcampus.hub.repository.UserRepository;
import com.smartcampus.hub.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

@RestController
@RequestMapping("/api")
public class AuthController {
  private final AuthService authService;
  private final UserRepository userRepository;
  private final RoleRepository roleRepository;

  public AuthController(AuthService authService, UserRepository userRepository, RoleRepository roleRepository) {
    this.authService = authService;
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
  }

  @GetMapping("/public/health")
  public Map<String, String> health() {
    return Map.of("status", "UP");
  }

  @GetMapping("/auth/me")
  public ResponseEntity<AuthUserDto> me(Authentication authentication) {
    if (authentication == null || !authentication.isAuthenticated()) {
      return ResponseEntity.status(401).build();
    }
    return ResponseEntity.ok(authService.me());
  }

  @GetMapping("/public/auth/login-url")
  public Map<String, String> loginUrl() {
    return Map.of("url", "http://localhost:8080/oauth2/authorization/google");
  }

  @PostMapping("/public/auth/admin-login")
  public ResponseEntity<?> adminLogin(@Valid @RequestBody AdminLoginRequest request, HttpServletRequest httpRequest) {
    if (!"admin".equals(request.username()) || !"123".equals(request.password())) {
      return ResponseEntity.status(401).body(Map.of("message", "Invalid admin credentials"));
    }

    Role adminRole = roleRepository.findByName(RoleName.ADMIN)
        .orElseThrow(() -> new IllegalStateException("ADMIN role not configured"));

    User admin = userRepository.findByEmail("admin@local.demo").orElseGet(User::new);
    admin.setEmail("admin@local.demo");
    admin.setFullName("Demo Admin");
    HashSet<Role> adminRoles = new HashSet<>();
    adminRoles.add(adminRole);
    admin.setRoles(adminRoles);
    admin.setAvatarUrl(null);
    userRepository.save(admin);

    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
        admin.getEmail(),
        null,
        Set.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
    );
    SecurityContext context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(authentication);
    SecurityContextHolder.setContext(context);
    httpRequest.getSession(true).setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);

    return ResponseEntity.ok(Map.of("message", "Admin login successful"));
  }

  @PostMapping("/auth/logout")
  public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) throws Exception {
    request.logout();
    return ResponseEntity.ok(Map.of("message", "Logged out"));
  }
}

