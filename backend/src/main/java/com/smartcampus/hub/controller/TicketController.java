package com.smartcampus.hub.controller;

import com.smartcampus.hub.dto.comment.CommentRequest;
import com.smartcampus.hub.dto.ticket.TicketAssignRequest;
import com.smartcampus.hub.dto.ticket.TicketRequest;
import com.smartcampus.hub.dto.ticket.TicketStatusRequest;
import com.smartcampus.hub.model.Ticket;
import com.smartcampus.hub.model.TicketComment;
import com.smartcampus.hub.service.TicketService;
import com.smartcampus.hub.util.SecurityUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {
  private final TicketService ticketService;
  private final SecurityUtil securityUtil;
  private final ObjectMapper objectMapper;

  public TicketController(TicketService ticketService, SecurityUtil securityUtil, ObjectMapper objectMapper) {
    this.ticketService = ticketService;
    this.securityUtil = securityUtil;
    this.objectMapper = objectMapper;
  }

  @PostMapping(consumes = "multipart/form-data")
  public Ticket create(
      @RequestPart("payload") String payload,
      @RequestPart(value = "attachments", required = false) MultipartFile[] attachments
  ) throws IOException {
    TicketRequest request = objectMapper.readValue(payload, TicketRequest.class);
    return ticketService.create(securityUtil.currentUser(), request, attachments);
  }

  @GetMapping("/mine")
  public List<Ticket> mine() {
    return ticketService.myTickets(securityUtil.currentUser());
  }

  @GetMapping
  @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
  public List<Ticket> all() {
    return ticketService.allTickets();
  }

  @PatchMapping("/{id}/status")
  @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
  public Ticket updateStatus(@PathVariable Long id, @RequestBody @Valid TicketStatusRequest request) {
    return ticketService.updateStatus(id, request, securityUtil.currentUser());
  }

  @PatchMapping("/{id}/assign")
  @PreAuthorize("hasRole('ADMIN')")
  public Ticket assign(@PathVariable Long id, @RequestBody @Valid TicketAssignRequest request) {
    return ticketService.assignTechnician(id, request.technicianId());
  }

  @GetMapping("/{ticketId}/comments")
  public List<TicketComment> comments(@PathVariable Long ticketId) {
    return ticketService.commentsByTicket(ticketId);
  }

  @PostMapping("/{ticketId}/comments")
  public TicketComment addComment(@PathVariable Long ticketId, @RequestBody @Valid CommentRequest request) {
    return ticketService.addComment(ticketId, securityUtil.currentUser(), request);
  }

  @PutMapping("/comments/{commentId}")
  public TicketComment updateComment(@PathVariable Long commentId, @RequestBody @Valid CommentRequest request) {
    return ticketService.updateComment(commentId, securityUtil.currentUser(), request);
  }

  @DeleteMapping("/comments/{commentId}")
  public void deleteComment(@PathVariable Long commentId) {
    ticketService.deleteComment(commentId, securityUtil.currentUser());
  }
}

