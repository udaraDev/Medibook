# MediBook — Clinic Appointment & E-Channeling System (Prototype)

EC8208 Assessment 3. Implements the layered 3-tier client–server architecture proposed in
Assessment 1 (`../assessment-1/MediBook_Architecture_Report.docx`).

## Architecture → code map

| Report element (Assessment 1) | Where it lives in this repo |
|---|---|
| Presentation layer — React SPA (Fig. 2) | `client/src` (role-based pages: `pages/patient`, `pages/doctor`, `pages/admin`) |
| REST/JSON as the only path between layers (Fig. 6) | `client/src/api/client.js` → Express routes in `server/src/routes` |
| Auth middleware choke point — JWT + RBAC (§6.3) | `server/src/middleware/auth.js` (applied in every route file) |
| Domain services (Fig. 2) | `server/src/services/{auth,booking,record,schedule,notification}Service.js` |
| Data access layer — Sequelize ORM (Fig. 2) | `server/src/models/index.js`, `server/src/config/db.js` |
| Double-booking guarantee — UNIQUE(sessionId, slotNumber) + ACID txn (§6.6) | `server/src/models/index.js` (index) + `server/src/services/bookingService.js` (transaction) |
| Asynchronous notifications (§3.3, dashed edge in Fig. 2) | `server/src/services/notificationService.js` (fire-and-forget email + logged status) |
| Deployment topology (Fig. 3) | `docker-compose.yml`, `client/nginx.conf`, both `Dockerfile`s |
| Audit trail for record access (FR14) | `AuditLog` model, written in `recordService.js` |

Deliberate simplification vs. the report's class diagram: the User/Patient/Doctor/Admin
hierarchy is one `users` table with a `role` column (single-table inheritance).

## Run it — development mode (no Docker needed)

Requires Node 20+. Uses SQLite, so there is nothing else to install.

```bash
# Terminal 1 — API (http://localhost:5000)
cd server
npm install
npm run seed        # creates demo accounts + a week of sessions
npm run dev

# Terminal 2 — UI (http://localhost:5173, proxies /api to :5000)
cd client
npm install
npm run dev
```

In dev mode, notification emails are printed to the API console as JSON.

### Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@medibook.lk | Admin@123 |
| Doctor (Cardiology) | dr.silva@medibook.lk | Doctor@123 |
| Doctor (Dermatology) | dr.perera@medibook.lk | Doctor@123 |
| Patient | kamal@example.com | Patient@123 |
| Patient | nimali@example.com | Patient@123 |

## Run it — deployment demonstration (Docker)

Requires Docker Desktop. This is the topology from report Figure 3: nginx serves the
compiled SPA and reverse-proxies `/api`; MySQL is reachable only on the internal network;
MailHog plays the external SMTP service with a visible inbox.

```bash
docker compose up --build
docker compose exec api node src/seed.js   # first run only: seed demo data

# app:            http://localhost:8080
# email inbox:    http://localhost:8025
```

The API container is stateless: `docker compose up --scale api=3` demonstrates the
horizontal-scaling argument from report §6.1 (nginx round-robins across instances).

## Tests

```bash
cd server
npm test
```

- `tests/booking.race.test.js` — 10 parallel bookings against a capacity-3 session:
  exactly 3 succeed with slots 1–3; same-patient double booking rejected; cancelling
  releases the slot.
- `tests/auth.rbac.test.js` — 401 without/with tampered token; 403 for cross-role and
  cross-patient access; admin blocked from clinical records (NFR5); audit log written on
  doctor record access.

## Suggested demo script (10-minute presentation)

1. **Deployment** — `docker compose up`; show the three containers and that MySQL has no
   published port (`docker compose ps`).
2. **Feature 1: booking** — log in as Kamal, search Cardiology, book a slot; show the
   confirmation email in MailHog. Then open a second browser as Nimali and fill the
   session; show the "fully booked" 409 handled in the UI.
3. **Reliability decision** — run `npm test` live, or open `bookingService.js` and the
   unique index side by side: application check + database constraint.
4. **Feature 2: records & RBAC** — as Dr. Silva open the session queue, view Kamal's
   history (mention the audit log), issue a prescription; as Kamal see it under
   My Records. Then demonstrate 403: as Kamal, request another patient's records
   (`/api/records/patients/<other-id>`).
5. **Feature 3: schedule & notifications** — as admin create a session, then cancel one
   with bookings; show the cancellation email arriving in MailHog and the utilisation
   report.
6. **Security walkthrough** — `middleware/auth.js` on screen: the single choke point;
   bcrypt hashes in the users table; JWT in the request headers (browser dev tools).
