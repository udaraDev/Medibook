# MediBook

Clinic appointment & e-channeling system — EC8208 Software Architecture group project (Semester 8).

One scenario carried across all three continuous assessments: architecture report (CA1), individual written exam (CA2), and a working prototype (CA3).

---

## Architecture at a Glance

Layered 3-tier client–server, MVC in the application tier:

```
Browser (Next.js SPA) → REST/JSON → Express API (stateless) → MySQL 8
                                          └─(async)─► Notifications → SMTP
```

| Quality Attribute | How it is implemented |
|---|---|
| **Reliability** | ACID transaction + `UNIQUE(sessionId, slotNumber)` prevents double-booking at the database level |
| **Security** | Single auth middleware choke point (JWT + RBAC), bcrypt password hashes, parameterised SQL |
| **Scalability** | Stateless API; JWT carries session state; horizontal scaling is a single config change |
| **Maintainability** | One-way layer dependencies (presentation → logic → data); replacing the frontend proved NFR7 |

---

## Repository Map

```
Medibook/
├── Software Architecture Assignment.pdf   ← assignment brief
├── README.md                              ← you are here
├── assessment-1/                          ← CA1: architecture report + diagrams
├── assessment-2/                          ← CA2: individual exam study guide
└── prototype/
    ├── docker-compose.yml                 ← full 4-container stack
    ├── server/                            ← Business Logic Layer (Node.js / Express)
    │   ├── Dockerfile
    │   ├── .env.example                   ← copy to .env for local dev
    │   └── src/
    │       ├── routes/                    ← REST endpoints
    │       ├── services/                  ← domain logic (auth, booking, record, …)
    │       ├── models/                    ← Sequelize ORM models
    │       └── middleware/                ← JWT auth + RBAC choke point
    └── client/                            ← Presentation Layer (Next.js static export)
        ├── Dockerfile                     ← 2-stage: Node build → Nginx serve
        ├── nginx.conf                     ← serves static files + proxies /api
        └── app/                           ← Next.js App Router pages
            ├── page.tsx                   ← Login
            ├── register/
            ├── dashboard/                 ← Patient dashboard
            ├── appointments/
            ├── records/
            ├── doctor/sessions/
            └── admin/
```

---

## Quick Start — Development (No Docker)

Requires **Node 20+**. Uses **SQLite** by default — no database setup needed.

```bash
# Terminal 1 — API server (http://localhost:5000)
cd prototype/server
cp .env.example .env
npm install
npm run seed        # creates demo accounts + a week of sessions
npm run dev

# Terminal 2 — Next.js frontend (http://localhost:5173)
cd prototype/client
npm install
npm run dev
```

> In development mode, the Next.js dev server proxies `/api/*` requests to the Express backend on port 5000. Notification emails are printed to the API console as JSON (no SMTP needed).

### Demo Accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@medibook.lk | Admin@123 |
| Doctor (Cardiology) | dr.silva@medibook.lk | Doctor@123 |
| Doctor (Dermatology) | dr.perera@medibook.lk | Doctor@123 |
| Patient | kamal@example.com | Patient@123 |
| Patient | nimali@example.com | Patient@123 |

---

## Quick Start — Docker Deployment (Full Stack Demo)

Requires **Docker Desktop**. Spins up all 4 containers matching the deployment diagram in Figure 3 of the architecture report.

```bash
cd prototype
docker compose up --build

# First run only — seed demo data
docker compose exec api node src/seed.js
```

| Service | URL |
|---|---|
| Web app (Nginx → Next.js static export) | http://localhost:8081 |
| MailHog email inbox | http://localhost:8025 |
| Express API (internal only) | http://api:5000 |
| MySQL (internal only) | db:3306 |

> MySQL and the Express API are **not exposed to the host machine** — they are only reachable on the internal Docker network, matching the security requirements (NFR4, NFR5) from the architecture report.

---

## Running Tests

```bash
cd prototype/server
npm test
```

- **`tests/booking.race.test.js`** — 10 parallel bookings against a capacity-3 session: exactly 3 succeed; double-booking by the same patient is rejected; cancelling a slot releases it.
- **`tests/auth.rbac.test.js`** — 401 without/with tampered token; 403 for cross-role and cross-patient access; admin blocked from clinical records (NFR5).

---

## Technology Stack

| Layer | Technology |
|---|---|
| Presentation | Next.js 16 (static export) · React 19 · Tailwind CSS · Shadcn UI |
| Business Logic | Node.js 20 · Express 4 · Sequelize ORM · JWT + bcrypt |
| Data Storage | MySQL 8 (production / Docker) · SQLite (local development) |
| Infrastructure | Docker Compose · Nginx · MailHog (SMTP for demo) |
| Testing | Jest · Supertest |
