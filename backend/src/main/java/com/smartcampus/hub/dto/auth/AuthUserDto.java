package com.smartcampus.hub.dto.auth;

import com.smartcampus.hub.model.RoleName;

import java.util.Set;

public record AuthUserDto(
    Long id,
    String email,
    String fullName,
    String avatarUrl,
    Set<RoleName> roles
) {
}

