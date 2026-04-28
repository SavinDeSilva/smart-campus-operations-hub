package com.smartcampus.hub.repository;

import com.smartcampus.hub.model.Booking;
import com.smartcampus.hub.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
  List<Booking> findByRequesterId(Long requesterId);

  List<Booking> findByResourceIdAndDateAndStatusIn(
      Long resourceId,
      LocalDate date,
      List<BookingStatus> statuses
  );

  boolean existsByResourceIdAndDateAndStartTimeLessThanAndEndTimeGreaterThanAndStatusIn(
      Long resourceId,
      LocalDate date,
      LocalTime endTime,
      LocalTime startTime,
      List<BookingStatus> statuses
  );
}

