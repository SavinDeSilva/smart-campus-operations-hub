package com.smartcampus.hub.service;

import com.smartcampus.hub.dto.comment.CommentRequest;
import com.smartcampus.hub.dto.ticket.TicketRequest;
import com.smartcampus.hub.dto.ticket.TicketStatusRequest;
import com.smartcampus.hub.exception.BadRequestException;
import com.smartcampus.hub.exception.ForbiddenException;
import com.smartcampus.hub.exception.NotFoundException;
import com.smartcampus.hub.model.*;
import com.smartcampus.hub.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class TicketService {
  private final TicketRepository ticketRepository;
  private final TicketCommentRepository commentRepository;
  private final ResourceRepository resourceRepository;
  private final UserRepository userRepository;
  private final NotificationService notificationService;

  @Value("${app.upload-dir:uploads}")
  private String uploadDir;
  private static final long MAX_ATTACHMENT_BYTES = 5L * 1024 * 1024;
  private static final Set<String> ALLOWED_ATTACHMENT_TYPES = Set.of("image/jpeg", "image/png", "application/pdf");

  public TicketService(
      TicketRepository ticketRepository,
      TicketCommentRepository commentRepository,
      ResourceRepository resourceRepository,
      UserRepository userRepository,
      NotificationService notificationService
  ) {
    this.ticketRepository = ticketRepository;
    this.commentRepository = commentRepository;
    this.resourceRepository = resourceRepository;
    this.userRepository = userRepository;
    this.notificationService = notificationService;
  }

  public Ticket create(User creator, TicketRequest req, MultipartFile[] attachments) throws IOException {
    if (attachments != null && attachments.length > 3) {
      throw new BadRequestException("Maximum 3 attachments allowed");
    }

    Ticket ticket = new Ticket();
    ticket.setRequester(creator);
    ticket.setLocation(req.location());
    ticket.setCategory(req.category());
    ticket.setDescription(req.description());
    ticket.setPriority(req.priority());
    ticket.setPreferredContactDetails(req.preferredContactDetails());

    if (req.resourceId() != null) {
      ticket.setResource(resourceRepository.findById(req.resourceId()).orElseThrow(() -> new NotFoundException("Resource not found")));
    }

    if (attachments != null) {
      Path dir = Path.of(uploadDir, "tickets");
      Files.createDirectories(dir);
      for (MultipartFile file : attachments) {
        if (file.isEmpty()) {
          continue;
        }
        if (file.getSize() > MAX_ATTACHMENT_BYTES) {
          throw new BadRequestException("Attachment size cannot exceed 5MB");
        }
        if (file.getContentType() == null || !ALLOWED_ATTACHMENT_TYPES.contains(file.getContentType())) {
          throw new BadRequestException("Only jpg, png, and pdf attachments are allowed");
        }
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path path = dir.resolve(filename);
        Files.copy(file.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);
        ticket.getAttachmentPaths().add("tickets/" + filename);
      }
    }

    return ticketRepository.save(ticket);
  }

  public List<Ticket> allTickets() {
    return ticketRepository.findAll();
  }

  public List<Ticket> myTickets(User user) {
    return ticketRepository.findByRequesterId(user.getId());
  }

  public Ticket updateStatus(Long ticketId, TicketStatusRequest req, User actor) {
    Ticket ticket = ticketRepository.findById(ticketId).orElseThrow(() -> new NotFoundException("Ticket not found"));
    boolean isAdmin = actor.getRoles().stream().anyMatch(r -> r.getName() == RoleName.ADMIN);
    boolean isTechnician = actor.getRoles().stream().anyMatch(r -> r.getName() == RoleName.TECHNICIAN);
    if (req.status() == TicketStatus.REJECTED) {
      if (!isAdmin) {
        throw new ForbiddenException("Only ADMIN can reject a ticket");
      }
      if (req.rejectionReason() == null || req.rejectionReason().isBlank()) {
        throw new BadRequestException("Rejection reason is required when ticket is rejected");
      }
      ticket.setRejectionReason(req.rejectionReason());
    }
    if (req.status() == TicketStatus.RESOLVED) {
      if (!(isAdmin || isTechnician)) {
        throw new ForbiddenException("Only ADMIN or TECHNICIAN can resolve a ticket");
      }
      if (req.resolutionNotes() == null || req.resolutionNotes().isBlank()) {
        throw new BadRequestException("Resolution notes are required when ticket is resolved");
      }
      ticket.setResolutionNotes(req.resolutionNotes());
    }
    ticket.setStatus(req.status());
    Ticket saved = ticketRepository.save(ticket);
    notificationService.create(saved.getRequester(), "Ticket #" + saved.getId() + " status updated to " + saved.getStatus(), NotificationType.TICKET);
    return saved;
  }

  public Ticket assignTechnician(Long ticketId, Long techId) {
    Ticket ticket = ticketRepository.findById(ticketId).orElseThrow(() -> new NotFoundException("Ticket not found"));
    User technician = userRepository.findById(techId).orElseThrow(() -> new NotFoundException("Technician user not found"));
    boolean validTechRole = technician.getRoles().stream().anyMatch(r -> r.getName() == RoleName.TECHNICIAN);
    if (!validTechRole) {
      throw new BadRequestException("Assigned user does not have TECHNICIAN role");
    }
    ticket.setAssignedTechnician(technician);
    return ticketRepository.save(ticket);
  }

  public TicketComment addComment(Long ticketId, User author, CommentRequest req) {
    Ticket ticket = ticketRepository.findById(ticketId).orElseThrow(() -> new NotFoundException("Ticket not found"));
    TicketComment c = new TicketComment();
    c.setTicket(ticket);
    c.setAuthor(author);
    c.setContent(req.content());
    TicketComment saved = commentRepository.save(c);
    if (!ticket.getRequester().getId().equals(author.getId())) {
      notificationService.create(ticket.getRequester(), "New comment added on ticket #" + ticket.getId(), NotificationType.COMMENT);
    }
    return saved;
  }

  public TicketComment updateComment(Long commentId, User author, CommentRequest req) {
    TicketComment c = commentRepository.findById(commentId).orElseThrow(() -> new NotFoundException("Comment not found"));
    if (!c.getAuthor().getId().equals(author.getId())) {
      throw new ForbiddenException("Only comment owner can edit this comment");
    }
    c.setContent(req.content());
    return commentRepository.save(c);
  }

  public void deleteComment(Long commentId, User author) {
    TicketComment c = commentRepository.findById(commentId).orElseThrow(() -> new NotFoundException("Comment not found"));
    if (!c.getAuthor().getId().equals(author.getId())) {
      throw new ForbiddenException("Only comment owner can delete this comment");
    }
    commentRepository.delete(c);
  }

  public List<TicketComment> commentsByTicket(Long ticketId) {
    return commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId);
  }
}

