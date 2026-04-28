package com.smartcampus.hub.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "tickets")
@Getter
@Setter
public class Ticket extends AuditMetadata {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(optional = false)
  @JoinColumn(name = "requester_id")
  private User requester;

  @ManyToOne
  @JoinColumn(name = "assigned_technician_id")
  private User assignedTechnician;

  @ManyToOne
  @JoinColumn(name = "resource_id")
  private Resource resource;

  @Column(nullable = false, length = 120)
  private String location;

  @Column(nullable = false, length = 80)
  private String category;

  @Column(nullable = false, length = 1000)
  private String description;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 30)
  private TicketPriority priority;

  @Column(nullable = false, length = 100)
  private String preferredContactDetails;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 30)
  private TicketStatus status = TicketStatus.OPEN;

  @Column(length = 500)
  private String rejectionReason;

  @Column(columnDefinition = "TEXT")
  private String resolutionNotes;

  @ElementCollection
  @CollectionTable(name = "ticket_attachments", joinColumns = @JoinColumn(name = "ticket_id"))
  @Column(name = "file_path")
  private List<String> attachmentPaths = new ArrayList<>();
}

