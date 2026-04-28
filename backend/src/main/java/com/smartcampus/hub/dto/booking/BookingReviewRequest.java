package com.smartcampus.hub.dto.booking;

import com.smartcampus.hub.model.BookingStatus;
import jakarta.validation.constraints.NotNull;

public record BookingReviewRequest(
    @NotNull BookingStatus status,
    String rejectionReason
) {
}

