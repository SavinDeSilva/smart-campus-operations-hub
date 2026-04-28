package com.smartcampus.hub.service;

import com.smartcampus.hub.dto.auth.AuthUserDto;
import com.smartcampus.hub.model.RoleName;
import com.smartcampus.hub.model.User;
import com.smartcampus.hub.util.SecurityUtil;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {
  private final SecurityUtil securityUtil;

  public AuthService(SecurityUtil securityUtil) {
    this.securityUtil = securityUtil;
  }

  public AuthUserDto me() {
    User user = securityUtil.currentUser();
    Set<RoleName> roles = user.getRoles().stream().map(role -> role.getName()).collect(Collectors.toSet());
    return new AuthUserDto(user.getId(), user.getEmail(), user.getFullName(), user.getAvatarUrl(), roles);
  }
}

