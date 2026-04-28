package com.smartcampus.hub.dto.ticket;

import com.smartcampus.hub.model.TicketStatus;
import jakarta.validation.constraints.NotNull;

public record TicketStatusRequest(
    @NotNull TicketStatus status,
    String rejectionReason,
    String resolutionNotes
) {
}

