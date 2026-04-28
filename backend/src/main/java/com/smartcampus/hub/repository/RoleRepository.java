package com.smartcampus.hub.repository;

import com.smartcampus.hub.model.Role;
import com.smartcampus.hub.model.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
  Optional<Role> findByName(RoleName name);
}

