package com.smartcampus.hub.service;

import com.smartcampus.hub.dto.ticket.TicketStatusRequest;
import com.smartcampus.hub.exception.BadRequestException;
import com.smartcampus.hub.exception.ForbiddenException;
import com.smartcampus.hub.model.*;
import com.smartcampus.hub.repository.ResourceRepository;
import com.smartcampus.hub.repository.TicketCommentRepository;
import com.smartcampus.hub.repository.TicketRepository;
import com.smartcampus.hub.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {
  @Mock
  private TicketRepository ticketRepository;
  @Mock
  private TicketCommentRepository commentRepository;
  @Mock
  private ResourceRepository resourceRepository;
  @Mock
  private UserRepository userRepository;
  @Mock
  private NotificationService notificationService;
  @InjectMocks
  private TicketService ticketService;

  @Test
  void nonAdminCannotRejectTicket() {
    Ticket ticket = new Ticket();
    ticket.setId(1L);
    ticket.setRequester(new User());
    when(ticketRepository.findById(1L)).thenReturn(Optional.of(ticket));

    User technician = userWithRole(RoleName.TECHNICIAN);
    TicketStatusRequest request = new TicketStatusRequest(TicketStatus.REJECTED, "Insufficient data", null);

    assertThrows(ForbiddenException.class, () -> ticketService.updateStatus(1L, request, technician));
  }

  @Test
  void resolveRequiresResolutionNotes() {
    Ticket ticket = new Ticket();
    ticket.setId(1L);
    ticket.setRequester(new User());
    when(ticketRepository.findById(1L)).thenReturn(Optional.of(ticket));

    User technician = userWithRole(RoleName.TECHNICIAN);
    TicketStatusRequest request = new TicketStatusRequest(TicketStatus.RESOLVED, null, "");

    assertThrows(BadRequestException.class, () -> ticketService.updateStatus(1L, request, technician));
  }

  private User userWithRole(RoleName roleName) {
    Role role = new Role();
    role.setName(roleName);
    User user = new User();
    user.setRoles(Set.of(role));
    return user;
  }
}
