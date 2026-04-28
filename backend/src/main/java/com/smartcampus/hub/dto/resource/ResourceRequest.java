package com.smartcampus.hub.dto.resource;

import com.smartcampus.hub.model.ResourceStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalTime;

public record ResourceRequest(
    @NotBlank String name,
    @NotBlank String type,
    @NotNull @Min(1) Integer capacity,
    @NotBlank String location,
    String imagePath,
    @NotNull Boolean availability,
    @NotNull ResourceStatus status,
    @NotNull LocalTime availableFrom,
    @NotNull LocalTime availableTo
) {
}

