package com.smartcampus.hub.controller;

import com.smartcampus.hub.exception.NotFoundException;
import com.smartcampus.hub.model.Notification;
import com.smartcampus.hub.repository.NotificationRepository;
import com.smartcampus.hub.service.NotificationService;
import com.smartcampus.hub.util.SecurityUtil;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
  private final NotificationService notificationService;
  private final NotificationRepository notificationRepository;
  private final SecurityUtil securityUtil;

  public NotificationController(NotificationService notificationService, NotificationRepository notificationRepository, SecurityUtil securityUtil) {
    this.notificationService = notificationService;
    this.notificationRepository = notificationRepository;
    this.securityUtil = securityUtil;
  }

  @GetMapping
  public List<Notification> mine() {
    return notificationService.myNotifications(securityUtil.currentUser().getId());
  }

  @PatchMapping("/{id}/read")
  public Notification markRead(@PathVariable Long id) {
    Notification notification = notificationRepository.findById(id).orElseThrow(() -> new NotFoundException("Notification not found"));
    if (!notification.getRecipient().getId().equals(securityUtil.currentUser().getId())) {
      throw new NotFoundException("Notification not found");
    }
    return notificationService.markRead(notification);
  }
}

