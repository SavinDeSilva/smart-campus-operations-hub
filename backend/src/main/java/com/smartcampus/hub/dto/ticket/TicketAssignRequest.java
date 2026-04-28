package com.smartcampus.hub.dto.ticket;

import jakarta.validation.constraints.NotNull;

public record TicketAssignRequest(
    @NotNull Long technicianId
) {
}

