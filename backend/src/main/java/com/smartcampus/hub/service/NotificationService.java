package com.smartcampus.hub.service;

import com.smartcampus.hub.model.Notification;
import com.smartcampus.hub.model.NotificationType;
import com.smartcampus.hub.model.User;
import com.smartcampus.hub.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {
  private final NotificationRepository notificationRepository;

  public NotificationService(NotificationRepository notificationRepository) {
    this.notificationRepository = notificationRepository;
  }

  public Notification create(User recipient, String message, NotificationType type) {
    Notification n = new Notification();
    n.setRecipient(recipient);
    n.setMessage(message);
    n.setType(type);
    return notificationRepository.save(n);
  }

  public List<Notification> myNotifications(Long userId) {
    return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId);
  }

  public Notification markRead(Notification notification) {
    notification.setReadFlag(true);
    return notificationRepository.save(notification);
  }
}

