package com.smartcampus.hub.config;

import com.smartcampus.hub.model.Role;
import com.smartcampus.hub.model.RoleName;
import com.smartcampus.hub.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppStartupDataConfig {

  @Bean
  CommandLineRunner roleSeeder(RoleRepository roleRepository) {
    return args -> {
      for (RoleName roleName : RoleName.values()) {
        roleRepository.findByName(roleName).orElseGet(() -> {
          Role role = new Role();
          role.setName(roleName);
          return roleRepository.save(role);
        });
      }
    };
  }
}

