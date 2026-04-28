package com.smartcampus.hub.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "bookings")
@Getter
@Setter
public class Booking extends AuditMetadata {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(optional = false)
  @JoinColumn(name = "resource_id")
  private Resource resource;

  @ManyToOne(optional = false)
  @JoinColumn(name = "requester_id")
  private User requester;

  @Column(nullable = false)
  private LocalDate date;

  @Column(nullable = false)
  private LocalTime startTime;

  @Column(nullable = false)
  private LocalTime endTime;

  @Column(nullable = false, length = 255)
  private String purpose;

  @Column(name = "attendees")
  private Integer expectedAttendees;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 30)
  private BookingStatus status = BookingStatus.PENDING;

  @Column(length = 255)
  private String rejectionReason;
}

