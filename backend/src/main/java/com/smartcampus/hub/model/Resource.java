package com.smartcampus.hub.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalTime;

@Entity
@Table(name = "resources")
@Getter
@Setter
public class Resource extends AuditMetadata {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 120)
  private String name;

  @Column(nullable = false, length = 60)
  private String type;

  @Column(nullable = false)
  private Integer capacity;

  @Column(nullable = false, length = 120)
  private String location;

  @Column(length = 255)
  private String imagePath;

  @Column(nullable = false)
  private Boolean availability = true;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 30)
  private ResourceStatus status = ResourceStatus.ACTIVE;

  @Column
  private LocalTime availableFrom = LocalTime.of(8, 0);

  @Column
  private LocalTime availableTo = LocalTime.of(18, 0);

  @PrePersist
  @PreUpdate
  private void ensureAvailabilityDefaults() {
    if (availableFrom == null) {
      availableFrom = LocalTime.of(8, 0);
    }
    if (availableTo == null) {
      availableTo = LocalTime.of(18, 0);
    }
  }
}

