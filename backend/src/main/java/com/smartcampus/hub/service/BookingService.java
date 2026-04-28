package com.smartcampus.hub.service;

import com.smartcampus.hub.dto.booking.BookingRequest;
import com.smartcampus.hub.dto.booking.BookingReviewRequest;
import com.smartcampus.hub.exception.BadRequestException;
import com.smartcampus.hub.exception.NotFoundException;
import com.smartcampus.hub.model.*;
import com.smartcampus.hub.repository.BookingRepository;
import com.smartcampus.hub.repository.ResourceRepository;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.List;

@Service
public class BookingService {
  private final BookingRepository bookingRepository;
  private final ResourceRepository resourceRepository;
  private final NotificationService notificationService;

  public BookingService(BookingRepository bookingRepository, ResourceRepository resourceRepository, NotificationService notificationService) {
    this.bookingRepository = bookingRepository;
    this.resourceRepository = resourceRepository;
    this.notificationService = notificationService;
  }

  public Booking create(User requester, BookingRequest req) {
    if (!req.startTime().isBefore(req.endTime())) {
      throw new BadRequestException("Start time must be before end time");
    }
    Resource resource = resourceRepository.findById(req.resourceId()).orElseThrow(() -> new NotFoundException("Resource not found"));
    if (!resource.getAvailability() || resource.getStatus() == ResourceStatus.OUT_OF_SERVICE) {
      throw new BadRequestException("Resource is not available");
    }
    LocalTime availableFrom = resource.getAvailableFrom();
    LocalTime availableTo = resource.getAvailableTo();

    // Backward compatibility for legacy rows that accidentally stored 00:00-00:00.
    // Treat that as "no explicit window configured" and allow normal daytime bookings.
    if (availableFrom == null || availableTo == null || availableFrom.equals(availableTo)) {
      availableFrom = LocalTime.MIN;
      availableTo = LocalTime.MAX;
    }

    if (req.startTime().isBefore(availableFrom) || req.endTime().isAfter(availableTo)) {
      throw new BadRequestException("Booking time must fall within resource availability window");
    }
    if (req.expectedAttendees() != null && resource.getCapacity() != null && req.expectedAttendees() > resource.getCapacity()) {
      throw new BadRequestException("Expected attendees cannot exceed resource capacity");
    }
    boolean overlap = bookingRepository.existsByResourceIdAndDateAndStartTimeLessThanAndEndTimeGreaterThanAndStatusIn(
        req.resourceId(),
        req.date(),
        req.endTime(),
        req.startTime(),
        List.of(BookingStatus.PENDING, BookingStatus.APPROVED)
    );
    if (overlap) {
      throw new BadRequestException("Overlapping booking exists for this resource");
    }

    Booking booking = new Booking();
    booking.setRequester(requester);
    booking.setResource(resource);
    booking.setDate(req.date());
    booking.setStartTime(req.startTime());
    booking.setEndTime(req.endTime());
    booking.setPurpose(req.purpose());
    booking.setExpectedAttendees(req.expectedAttendees() != null ? req.expectedAttendees() : 1);
    return bookingRepository.save(booking);
  }

  public Booking review(Long id, BookingReviewRequest req) {
    Booking booking = bookingRepository.findById(id).orElseThrow(() -> new NotFoundException("Booking not found"));
    if (req.status() != BookingStatus.APPROVED && req.status() != BookingStatus.REJECTED) {
      throw new BadRequestException("Review status must be APPROVED or REJECTED");
    }
    if (req.status() == BookingStatus.REJECTED && (req.rejectionReason() == null || req.rejectionReason().isBlank())) {
      throw new BadRequestException("Rejection reason is required when booking is rejected");
    }
    booking.setStatus(req.status());
    booking.setRejectionReason(req.rejectionReason());
    Booking saved = bookingRepository.save(booking);
    notificationService.create(saved.getRequester(), "Booking #" + saved.getId() + " has been " + saved.getStatus(), NotificationType.BOOKING);
    return saved;
  }

  public Booking cancel(Long id, User requester) {
    Booking booking = bookingRepository.findById(id).orElseThrow(() -> new NotFoundException("Booking not found"));
    if (!booking.getRequester().getId().equals(requester.getId())) {
      throw new BadRequestException("You can cancel only your own booking");
    }
    booking.setStatus(BookingStatus.CANCELLED);
    return bookingRepository.save(booking);
  }

  public List<Booking> myBookings(Long userId) {
    return bookingRepository.findByRequesterId(userId);
  }

  public List<Booking> allBookings() {
    return bookingRepository.findAll();
  }
}

