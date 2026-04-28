package com.smartcampus.hub.controller;

import com.smartcampus.hub.dto.booking.BookingRequest;
import com.smartcampus.hub.dto.booking.BookingReviewRequest;
import com.smartcampus.hub.model.Booking;
import com.smartcampus.hub.service.BookingService;
import com.smartcampus.hub.util.SecurityUtil;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
  private final BookingService bookingService;
  private final SecurityUtil securityUtil;

  public BookingController(BookingService bookingService, SecurityUtil securityUtil) {
    this.bookingService = bookingService;
    this.securityUtil = securityUtil;
  }

  @PostMapping
  @PreAuthorize("isAuthenticated()")
  public Booking create(@Valid @RequestBody BookingRequest request) {
    return bookingService.create(securityUtil.currentUser(), request);
  }

  @GetMapping("/mine")
  public List<Booking> mine() {
    return bookingService.myBookings(securityUtil.currentUser().getId());
  }

  @GetMapping
  @PreAuthorize("hasRole('ADMIN')")
  public List<Booking> all() {
    return bookingService.allBookings();
  }

  @PatchMapping("/{id}/review")
  @PreAuthorize("hasRole('ADMIN')")
  public Booking review(@PathVariable Long id, @Valid @RequestBody BookingReviewRequest request) {
    return bookingService.review(id, request);
  }

  @PatchMapping("/{id}/cancel")
  public Booking cancel(@PathVariable Long id) {
    return bookingService.cancel(id, securityUtil.currentUser());
  }
}

