package com.smartcampus.hub.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminSendNotificationRequest(
    @NotNull Long recipientUserId,
    @NotBlank @Size(max = 255) String message
) {
}
