package com.smartcampus.hub.controller;

import com.smartcampus.hub.dto.admin.AdminSendNotificationRequest;
import com.smartcampus.hub.exception.BadRequestException;
import com.smartcampus.hub.exception.NotFoundException;
import com.smartcampus.hub.model.Notification;
import com.smartcampus.hub.model.NotificationType;
import com.smartcampus.hub.model.Role;
import com.smartcampus.hub.model.RoleName;
import com.smartcampus.hub.model.User;
import com.smartcampus.hub.repository.RoleRepository;
import com.smartcampus.hub.repository.UserRepository;
import com.smartcampus.hub.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
  private final UserRepository userRepository;
  private final RoleRepository roleRepository;
  private final NotificationService notificationService;

  public AdminController(
      UserRepository userRepository,
      RoleRepository roleRepository,
      NotificationService notificationService
  ) {
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
    this.notificationService = notificationService;
  }

  @GetMapping("/users")
  public List<User> users() {
    return userRepository.findAll();
  }

  /**
   * Send an in-app notification to a campus user. Admin-only accounts cannot receive notifications.
   * Automatic notifications (booking/ticket/comment) remain system-triggered for eligible users only.
   */
  @PostMapping("/notifications")
  public Notification sendNotification(@Valid @RequestBody AdminSendNotificationRequest request) {
    User recipient = userRepository.findById(request.recipientUserId())
        .orElseThrow(() -> new NotFoundException("User not found"));
    boolean adminOnly = recipient.getRoles().size() == 1
        && recipient.getRoles().iterator().next().getName() == RoleName.ADMIN;
    if (adminOnly) {
      throw new BadRequestException("Notifications cannot be sent to admin-only accounts");
    }
    return notificationService.create(recipient, request.message(), NotificationType.ANNOUNCEMENT);
  }

  @PatchMapping("/users/{id}/roles")
  public User updateRoles(@PathVariable Long id, @RequestBody Set<RoleName> roleNames) {
    User user = userRepository.findById(id).orElseThrow(() -> new NotFoundException("User not found"));
    if (roleNames != null && roleNames.contains(RoleName.ADMIN)) {
      Role adminRole = roleRepository.findByName(RoleName.ADMIN).orElseThrow(() -> new NotFoundException("Role not found: ADMIN"));
      HashSet<Role> onlyAdmin = new HashSet<>();
      onlyAdmin.add(adminRole);
      user.setRoles(onlyAdmin);
      return userRepository.save(user);
    }
    Set<Role> roles = new HashSet<>();
    for (RoleName roleName : roleNames == null ? Set.<RoleName>of() : roleNames) {
      roles.add(roleRepository.findByName(roleName).orElseThrow(() -> new NotFoundException("Role not found: " + roleName)));
    }
    user.setRoles(roles);
    return userRepository.save(user);
  }
}

