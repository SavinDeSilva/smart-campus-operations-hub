package com.smartcampus.hub.service;

import com.smartcampus.hub.dto.booking.BookingRequest;
import com.smartcampus.hub.exception.BadRequestException;
import com.smartcampus.hub.model.*;
import com.smartcampus.hub.repository.BookingRepository;
import com.smartcampus.hub.repository.ResourceRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {
  @Mock
  private BookingRepository bookingRepository;
  @Mock
  private ResourceRepository resourceRepository;
  @Mock
  private NotificationService notificationService;
  @InjectMocks
  private BookingService bookingService;

  @Test
  void rejectsOverlappingBooking() {
    Resource resource = resource();
    when(resourceRepository.findById(1L)).thenReturn(Optional.of(resource));
    when(bookingRepository.existsByResourceIdAndDateAndStartTimeLessThanAndEndTimeGreaterThanAndStatusIn(
        any(), any(), any(), any(), any()
    )).thenReturn(true);

    BookingRequest request = new BookingRequest(
        1L,
        LocalDate.now().plusDays(1),
        LocalTime.of(10, 0),
        LocalTime.of(11, 0),
        "Lecture",
        20
    );

    assertThrows(BadRequestException.class, () -> bookingService.create(new User(), request));
  }

  @Test
  void rejectsBookingOutsideAvailabilityWindow() {
    Resource resource = resource();
    when(resourceRepository.findById(1L)).thenReturn(Optional.of(resource));

    BookingRequest request = new BookingRequest(
        1L,
        LocalDate.now().plusDays(1),
        LocalTime.of(7, 0),
        LocalTime.of(9, 0),
        "Early workshop",
        20
    );

    assertThrows(BadRequestException.class, () -> bookingService.create(new User(), request));
  }

  private Resource resource() {
    Resource resource = new Resource();
    resource.setId(1L);
    resource.setAvailability(true);
    resource.setStatus(ResourceStatus.ACTIVE);
    resource.setCapacity(50);
    resource.setAvailableFrom(LocalTime.of(8, 0));
    resource.setAvailableTo(LocalTime.of(18, 0));
    return resource;
  }
}
