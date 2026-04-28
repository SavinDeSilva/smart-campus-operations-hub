# Smart Campus Operations Hub

Full-stack web app for campus resource management, booking workflow, ticketing, and notifications.

## Tech Stack
- Backend: Java 17, Spring Boot, Spring Security OAuth2 (Google), JPA/Hibernate, MySQL, Maven
- Frontend: React (Vite), React Router, Axios
- CI: GitHub Actions

## Project Structure
- `backend/` Spring Boot REST API
- `frontend/` React client
- `.github/workflows/ci.yml` build/test pipeline

## Features
- Google OAuth2 login with role-based authorization (`USER`, `ADMIN`, `TECHNICIAN`)
- Facilities & assets CRUD with filtering by type/capacity/location
- Booking workflow (`PENDING -> APPROVED/REJECTED -> CANCELLED`) with overlap prevention
- Ticketing workflow (`OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED -> REJECTED`) with up to 3 attachments
- Comment system with owner-only edit/delete
- Notification panel for booking/ticket/comment events

## Backend Setup
1. Create MySQL database (or let app create it): `smart_campus_hub`.
2. Set environment variables:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
3. Configure Google OAuth redirect URI:
   - `http://localhost:8080/login/oauth2/code/google`
4. Run backend:
   - `cd backend`
   - `mvn spring-boot:run`

Backend runs on `http://localhost:8080`.

### API Endpoint List
- Auth:
  - `GET /api/public/health`
  - `GET /api/public/auth/login-url`
  - `GET /api/auth/me`
  - `POST /api/auth/logout`
- Resources:
  - `GET /api/resources`
  - `GET /api/resources/{id}`
  - `POST /api/resources` (ADMIN/TECHNICIAN)
  - `PUT /api/resources/{id}` (ADMIN/TECHNICIAN)
  - `DELETE /api/resources/{id}` (ADMIN)
- Bookings:
  - `POST /api/bookings`
  - `GET /api/bookings/mine`
  - `GET /api/bookings` (ADMIN)
  - `PATCH /api/bookings/{id}/review` (ADMIN)
  - `PATCH /api/bookings/{id}/cancel`
- Tickets:
  - `POST /api/tickets` (multipart form: `payload` JSON + `attachments[]`)
  - `GET /api/tickets/mine`
  - `GET /api/tickets` (ADMIN/TECHNICIAN)
  - `PATCH /api/tickets/{id}/status` (ADMIN/TECHNICIAN)
  - `PATCH /api/tickets/{id}/assign` (ADMIN)
  - `GET /api/tickets/{ticketId}/comments`
  - `POST /api/tickets/{ticketId}/comments`
  - `PUT /api/tickets/comments/{commentId}`
  - `DELETE /api/tickets/comments/{commentId}`
- Notifications:
  - `GET /api/notifications`
  - `PATCH /api/notifications/{id}/read`
- Admin:
  - `GET /api/admin/users`
  - `PATCH /api/admin/users/{id}/roles`
- Files:
  - `GET /api/files/{folder}/{filename}`

### Database Design
Core tables:
- `users`
- `roles`
- `resources`
- `bookings`
- `tickets`
- `comments`
- `notifications`

Additional relation tables:
- `user_roles`
- `ticket_attachments`

SQL schema provided in `backend/src/main/resources/schema.sql`.

### Test Data & API Testing
- Seed data in `backend/src/main/resources/data.sql`
- Postman collection in `backend/src/main/resources/postman/smart-campus-hub.postman_collection.json`

## Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

Frontend runs on `http://localhost:5173`.

## Frontend Pages
- `/login`
- `/dashboard`
- `/resources`
- `/bookings`
- `/tickets`
- `/notifications`
- `/admin` (ADMIN only)

## Notes
- Attachments are stored locally under `backend/uploads/tickets`.
- Session authentication is cookie-based (`withCredentials: true` in Axios).
- Role mapping is applied from DB-backed user roles after OAuth login.

