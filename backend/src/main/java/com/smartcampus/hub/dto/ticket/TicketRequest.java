package com.smartcampus.hub.dto.ticket;

import com.smartcampus.hub.model.TicketPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TicketRequest(
    Long resourceId,
    @NotBlank String location,
    @NotBlank String category,
    @NotBlank String description,
    @NotNull TicketPriority priority,
    @NotBlank String preferredContactDetails
) {
}

