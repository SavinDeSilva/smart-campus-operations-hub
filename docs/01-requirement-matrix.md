# Smart Campus Operations Hub - Requirement Matrix

## Module A - Facilities & Assets Catalogue

- **Catalogue of bookable resources**  
  Implemented with `Resource` entity and resource management UI.  
  Backend: `/api/resources` endpoints.  
  Frontend: `frontend/src/pages/ResourcesPage.jsx`.

- **Metadata: type, capacity, location, availability windows, status**  
  Implemented fields: `type`, `capacity`, `location`, `availability`, `status`.  
  Note: availability windows can be derived through booking schedules; explicit recurring windows are not modeled yet.  
  Backend model: `backend/src/main/java/com/smartcampus/hub/model/Resource.java`.

- **Search and filtering**  
  Filters by `type`, `minCapacity`, and `location`.  
  Backend: `ResourceService.findAll(...)`.  
  Frontend filter controls: `ResourcesPage`.

## Module B - Booking Management

- **Booking request details (date, time range, purpose, attendees)**  
  Captured in `BookingRequest` DTO and `BookingsPage` form.

- **Workflow: PENDING -> APPROVED/REJECTED -> CANCELLED**  
  Implemented in `BookingStatus` enum and service review/cancel logic.

- **Prevent overlapping booking conflicts**  
  Implemented in `BookingService.create(...)` via overlap query.

- **Admin review with reason**  
  Endpoint: `PATCH /api/bookings/{id}/review`.

- **User sees own bookings, admin sees all**  
  Endpoints: `/api/bookings/mine`, `/api/bookings`.  
  UI sections in `BookingsPage`.

## Module C - Maintenance & Incident Ticketing

- **Create tickets with category/description/priority/contact**  
  `TicketRequest` DTO + ticket form in `TicketsPage`.

- **Up to 3 image attachments**  
  Enforced in `TicketService.create(...)`.

- **Workflow: OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED, REJECTED**  
  Implemented via `TicketStatus` enum and status update API.

- **Technician assignment and status updates**  
  Assignment endpoint implemented (`/api/tickets/{id}/assign`), status update endpoint implemented (`/api/tickets/{id}/status`).

- **Comments with ownership rules**  
  Add/update/delete comments implemented; owner-only edit/delete enforced in service layer.

## Module D - Notifications

- **Booking decision notifications**  
  Triggered in `BookingService.review(...)`.

- **Ticket status and comment notifications**  
  Triggered in `TicketService.updateStatus(...)` and `TicketService.addComment(...)`.

- **Notification panel in UI**  
  Implemented in `NotificationsPage` using `/api/notifications`.

## Module E - Authentication & Authorization

- **OAuth 2.0 Google sign-in**  
  Configured with Spring Security OAuth2 client.

- **Role support: USER/ADMIN (+ TECHNICIAN)**  
  Roles modeled and seeded via startup config.

- **Secure backend endpoints and protected frontend routes**  
  Backend method-level security (`@PreAuthorize`) + route protection via `ProtectedRoute`.

## Architecture, Validation, and API Quality

- Layered architecture: Controller -> Service -> Repository applied across modules.
- DTO validation via Jakarta Validation annotations.
- Global exception handling in `GlobalExceptionHandler`.
- RESTful endpoint design and proper status codes through Spring MVC responses.

## Database Coverage

- Core tables covered: `users`, `roles`, `resources`, `bookings`, `tickets`, `comments`, `notifications`.
- Additional relational tables: `user_roles`, `ticket_attachments`.

