# Smart Campus Operations Hub - Demo Script (3-5 Minutes)

## 1) Login and Access Control (45s)

1. Open frontend at `http://localhost:5173`.
2. Click **Continue with Google** and sign in.
3. Show dashboard and role badges.
4. If logged in as non-admin, confirm admin menu is hidden.  
   (Optional) Log in with admin to show admin route access.

## 2) Resource Catalogue and Filters (45s)

1. Navigate to **Resources**.
2. Demonstrate search by type/location/capacity.
3. As admin/technician, create a new resource.
4. Show resource status badge (`ACTIVE` / `OUT_OF_SERVICE`).

## 3) Booking Workflow (60s)

1. Navigate to **Bookings**.
2. Submit a booking request (status starts as `PENDING`).
3. Switch to admin view and approve/reject booking.
4. Return to user view and show updated booking status.
5. Mention overlap prevention rule for same resource/time slot.

## 4) Ticketing Workflow (60s)

1. Navigate to **Tickets**.
2. Create a ticket with category, priority, description, and optional images.
3. As technician/admin, update ticket to `IN_PROGRESS` and then `RESOLVED`.
4. Add comment and explain ownership restrictions for edit/delete.

## 5) Notifications (30s)

1. Open **Notifications** page.
2. Show auto-generated notifications for booking/ticket/comment events.
3. Mark one as read and show state change.

## 6) Admin Role Management (30s)

1. Open **Admin** page.
2. Show user directory and role update control.
3. Update one user role and refresh to confirm persistence.

## 7) Wrap-up (15s)

- Mention architecture and quality features:
  - Layered backend design
  - Validation + exception handling
  - Role-based endpoint security
  - CI workflow and API collection

