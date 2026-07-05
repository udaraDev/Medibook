# MediBook — EC8208 Software Architecture Project

**Read this first.** This document is the single entry point to everything in this project:
what we are building, why it is designed the way it is, what has already been produced for
each assessment, how to run it, and what is still left for the group to do.

---

## 1. The assignment at a glance

EC8208 has three linked continuous assessments (50 marks total). **One scenario must be
used across all three** — ours is a clinic appointment & e-channeling system called
**MediBook**.

| Assessment | What it is | Marks | Type | Status |
|---|---|---|---|---|
| CA1 | Architecture Analysis & Design Report (10–20 pages) | 20 | Group, take-home | **Drafted — needs names + group review** |
| CA2 | Written assessment on our architecture | 10 | Individual, in class | **Prep pack ready — everyone must study it** |
| CA3 | Prototype + 10-min presentation + 5-min Q&A | 20 | Group | **Prototype built & tested — Docker rehearsal + slides remaining** |

The original brief is `Software Architecture Assignment.pdf` in this folder.

---

## 2. The problem and the system

**Problem:** small/medium clinics handle appointments by phone or walk-in queues and keep
patient records on paper. Consequences: no after-hours booking, unpredictable waits,
double-bookings, lost/illegible records, zero privacy control, and no utilisation data
for the clinic owner.

**MediBook** is a web system with three user roles:

- **Patients** — register, search doctors by specialty, see available slots, book/cancel
  appointments, view their own prescriptions, receive email confirmations.
- **Doctors** — see the ordered patient queue per session, open a patient's visit
  history, issue digital prescriptions.
- **Clinic admins** — create/cancel doctor sessions, create staff accounts, view a
  booking/utilisation report. Admins **cannot** read clinical records (privacy rule).

Deliberately **out of scope** (defensible in Q&A): payments, SMS, insurance/lab
integration, multi-clinic federation.

---

## 3. The architecture (what every member must be able to explain)

**Style:** layered **3-tier client–server**, MVC in the application tier, with exactly
one asynchronous element (notifications).

```
Browser (React SPA)
   │  REST/JSON over HTTPS — the ONLY path between layers
   ▼
Express REST API (stateless)
   routes → auth middleware (JWT verify + RBAC) → domain services → ORM
   │                                    └──(async)──► NotificationService ──► SMTP
   ▼
MySQL 8 (ACID transactions, UNIQUE (sessionId, slotNumber))
```

### The four key decisions — memorise these; they anchor all three assessments

1. **Reliability = the database constraint.** Booking is one ACID transaction plus a
   `UNIQUE (sessionId, slotNumber)` index. Under a race, the DB guarantees exactly one
   insert commits; the loser gets a clean 409. Application checks alone would have a
   time-of-check-to-time-of-use race.
2. **Security = one choke point.** Every protected request passes a single auth
   middleware (JWT signature/expiry → role check → ownership check) before any service
   runs. Passwords exist only as bcrypt hashes; the ORM parameterises all SQL; the DB is
   unreachable from outside the Docker network; record access is audit-logged.
3. **Scalability = statelessness.** All session state travels in the signed JWT, so any
   API container can serve any request → horizontal scaling is a config change
   (`docker compose up --scale api=3`), not a code change.
4. **Maintainability = one-way layer dependencies.** Presentation → logic → data, never
   backwards. Each domain service owns one responsibility; the UI or the DB can be
   replaced without touching other layers.

### Why NOT microservices (the trade-off argument examiners will probe)

Our hardest requirement is transactional booking integrity. One relational DB solves it
with a constraint; microservices would need sagas or two-phase commit — heavy distributed-
systems complexity purchased to solve a problem we don't have. At single-clinic scale,
none of the microservices benefits (independent teams, hotspot scaling, tech
heterogeneity) applies. We kept the one genuinely useful event-driven idea: notification
delivery is asynchronous fire-and-forget, so a slow or dead SMTP server can never slow
down or fail a booking.

---

## 4. Repository map

```
project/
├── Software Architecture Assignment.pdf     ← the brief
├── PROJECT_OVERVIEW.md                      ← this file
│
├── assessment-1/
│   ├── MediBook_Architecture_Report.docx    ← THE CA1 DELIVERABLE (20 pages, TNR 12, 1.5)
│   ├── MediBook_Architecture_Report_preview.pdf
│   ├── build_report.py                      ← regenerates the .docx (python build_report.py)
│   └── diagrams/                            ← 6 PNGs; editable Graphviz sources in src/
│                                              (regenerate: dot -Tpng -Gdpi=180 -o out.png src/x.dot)
├── assessment-2/
│   └── Study_Guide.md                       ← CA2 prep: summary, 15 model Q&As, diagram drills
│
└── prototype/                               ← THE CA3 DELIVERABLE
    ├── README.md                            ← run instructions, demo accounts, demo script
    ├── docker-compose.yml                   ← deployment demo (mysql + api + nginx + mailhog)
    ├── server/                              ← Express API (business logic + data layers)
    │   ├── src/middleware/auth.js           ← the security choke point
    │   ├── src/services/bookingService.js   ← the transactional booking algorithm
    │   ├── src/models/index.js              ← domain model + the UNIQUE constraint
    │   └── tests/                           ← race test + RBAC tests (npm test)
    └── client/                              ← React SPA (presentation layer)
        └── src/pages/{patient,doctor,admin} ← role-based views
```

---

## 5. Assessment 1 — the report (drafted)

`assessment-1\MediBook_Architecture_Report.docx`, exactly 20 pages, already meets the
format rules (Times New Roman 12, 1.5 spacing, live table of contents). Contents:

1. **Introduction** — background, problem statement, objectives, scope
2. **Requirements** — 14 functional requirements, 8 measurable NFRs, stakeholder table
3. **Architecture selection** — 4 candidate styles, comparison table, justification
   (including the microservices rejection above)
4. **Design** — all six required diagrams (context, component, deployment, class, DFD,
   overall architecture), each with prose explaining the key decision it shows
5. **Technology stack** — React 18, Node 20/Express, Sequelize, MySQL 8, JWT+bcrypt,
   nginx, Docker — with justifications and rejected alternatives
6. **Quality attributes** — each of the six traced to specific design elements
7. **Conclusion**

**Still to do (humans):** fill in names/index numbers/date on the title page, group
read-through (reword into your own voice — CA2 examines you on it individually), update
the TOC in Word after edits, export to PDF, submit.

To change content: edit `build_report.py` (all text lives there), run
`python build_report.py`, and the document regenerates in seconds.

---

## 6. Assessment 2 — individual written exam (prep ready)

There is nothing to submit — it is an in-class written test on *our* architecture. The
marks come from each member being able to independently explain and defend the design.

**`assessment-2\Study_Guide.md`** contains: a one-page memorisable architecture summary,
15 likely exam questions with model answers (architecture justification, one per quality
attribute, scenario questions like tracing the concurrent-booking race), definitions
(coupling/cohesion, ACID, JWT, RBAC, TOCTOU), drills for sketching all six diagrams from
memory, and an 8-question self-test.

**Recommended:** everyone writes the Part C self-test closed-book, then checks against
Part B. Quiz whoever struggles before exam day.

---

## 7. Assessment 3 — the prototype (built and verified)

### Stack

React 18 + Vite + Axios · Node 20 / Express · Sequelize ORM · **SQLite in dev** (zero
install) / **MySQL 8 in Docker** (same code, `DB_DIALECT` env switch) · JWT + bcryptjs ·
express-validator + helmet · nodemailer (console in dev, MailHog inbox in Docker) ·
Jest + Supertest.

### The three assessed major functionalities

1. **Appointment booking with double-booking prevention** — transactional slot
   assignment; duplicate patient bookings and full sessions rejected with 409; cancelling
   releases the slot (sets `slotNumber = NULL`, keeping history without blocking rebooking).
2. **Medical records & prescriptions with RBAC** — doctors see queues/histories and issue
   prescriptions; patients see only their own records; admins are blocked from clinical
   data; every record access writes an audit log row.
3. **Schedule management + notifications + report** — admin session/staff CRUD; booking
   and cancellation emails sent asynchronously with delivery status logged; in-app
   notification bell; utilisation report.

### How to run (development — nothing to install except Node)

```bash
# Terminal 1
cd prototype/server
npm install
npm run seed          # demo accounts + 14 sessions over the next 7 days
npm run dev           # API on http://localhost:5000

# Terminal 2
cd prototype/client
npm install
npm run dev           # UI on http://localhost:5173
```

| Role | Email | Password |
|---|---|---|
| Admin | admin@medibook.lk | Admin@123 |
| Doctor (Cardiology) | dr.silva@medibook.lk | Doctor@123 |
| Doctor (Dermatology) | dr.perera@medibook.lk | Doctor@123 |
| Patient | kamal@example.com | Patient@123 |
| Patient | nimali@example.com | Patient@123 |

### How to run (deployment demo — requires Docker Desktop)

```bash
cd prototype
docker compose up --build
docker compose exec api node src/seed.js   # first run only
# app: http://localhost:8080   emails: http://localhost:8025 (MailHog)
```

### Verification already done (2026-07-05)

- `npm test` in `server/`: **12/12 pass**, including the headline test — 10 parallel
  bookings against a capacity-3 session → exactly 3 succeed with slots 1, 2, 3.
- 18-check end-to-end script through the real UI→API→DB path: **all pass** (login, search,
  book, 409 duplicate, doctor queue, prescription, patient record visibility, 403
  cross-patient, 403 admin-to-clinical, session creation, report, notifications, 401
  unauthenticated, cancel + slot release).
- Confirmation emails observed firing asynchronously in the API log.

### Engineering notes / gotchas (so nobody re-debugs these)

- **SQLite concurrency:** SQLite exposes a single connection, so `config/db.js` pins the
  pool to 1 and `bookingService.js` queues booking transactions behind an app-level write
  lock **in SQLite only**. MySQL (the demo deployment) skips the lock and uses real row
  locks (`SELECT … FOR UPDATE`) + the unique constraint. Know this — it is a great Q&A
  answer about dialect differences.
- **Cancelled bookings** keep their row (history, reporting) but set `slotNumber = NULL`;
  NULLs never collide in the unique index, so the slot is instantly rebookable.
- **Single-table users:** the report's User/Patient/Doctor/Admin hierarchy is one `users`
  table with a `role` column — a documented, deliberate simplification.
- **JWT secret / DB passwords** in `.env` and `docker-compose.yml` are dev-only values;
  say so if asked about production hardening.

---

## 8. Remaining work checklist

- [ ] CA1: title-page names + index numbers + date → group review → update TOC → export PDF → submit
- [ ] CA2: every member completes the study-guide self-test closed-book
- [ ] CA3: install Docker Desktop on the demo machine and rehearse `docker compose up --build` end-to-end **well before demo day**
- [ ] CA3: build presentation slides (structure below) and assign speakers — *every member must present*
- [ ] CA3: dry-run the 10-minute demo at least once with a timer

### Suggested presentation structure (10 min)

1. Problem & stakeholders (1 min)
2. Architecture selection + why-not-microservices (2 min)
3. Diagrams walkthrough — component + deployment (2 min)
4. Live demo: book → email in MailHog → doctor prescribes → patient sees record →
   double-book 409 → admin report (4 min)
5. Key decisions recap: constraint / choke point / statelessness / layers (1 min)

A fuller demo script, including the `--scale api=3` scalability moment and the negative
demos (409, 403), is in `prototype/README.md`.

---

*Maintained note: the report text regenerates from `assessment-1/build_report.py`; the
diagrams from `assessment-1/diagrams/src/*.dot`. If the architecture changes, update the
report, this overview, and the study guide together so all three stay consistent.*
