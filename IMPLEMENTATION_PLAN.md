# MediBook — Current Progress & Step-by-Step Implementation Plan

## Project Overview

**MediBook** is a clinic appointment & e-channeling system for the EC8208 Software Architecture module (Semester 8). It spans **3 continuous assessments** worth a total of **50 marks**.

---

## Current Progress Summary

### Overall Completion: ~85% ✅

```mermaid
pie title Project Completion by Assessment
    "CA1 - Done" : 90
    "CA1 - Remaining" : 10
    "CA2 - Done" : 95
    "CA2 - Remaining" : 5
    "CA3 - Done" : 75
    "CA3 - Remaining" : 25
```

---

## Assessment 1 — Architecture Report (20 marks) — 🟢 ~90% Complete

| Item | Status | Notes |
|---|---|---|
| 20-page Word doc (TNR 12, 1.5 spacing) | ✅ Done | [MediBook_Architecture_Report.docx](file:///c:/projects/MediCare/assessment-1/MediBook_Architecture_Report.docx) |
| Introduction & problem statement | ✅ Done | Background, objectives, scope |
| Requirements (14 FRs + 8 NFRs) | ✅ Done | Measurable NFRs, stakeholder table |
| Architecture selection (4 candidates + justification) | ✅ Done | Includes microservices rejection argument |
| 6 Required diagrams | ✅ Done | Context, Component, Deployment, Class, DFD, Overall Architecture |
| Technology stack with justifications | ✅ Done | React 18, Node 20, Express, Sequelize, MySQL 8, JWT |
| Quality attributes traced to design | ✅ Done | 6 attributes covered |
| Conclusion | ✅ Done | |
| Auto-generation script | ✅ Done | [build_report.py](file:///c:/projects/MediCare/assessment-1/build_report.py) regenerates `.docx` |
| **Title page (names/index/date)** | ❌ Pending | Humans must fill this in |
| **Group review & voice rewrite** | ❌ Pending | Each member must personalize |
| **Update TOC → Export PDF → Submit** | ❌ Pending | Final step |

### Diagrams Inventory (all 6 generated as PNGs + editable `.dot` sources):

| # | Diagram | File |
|---|---|---|
| 1 | Context | [01_context.png](file:///c:/projects/MediCare/assessment-1/diagrams/01_context.png) |
| 2 | Component | [02_component.png](file:///c:/projects/MediCare/assessment-1/diagrams/02_component.png) |
| 3 | Deployment | [03_deployment.png](file:///c:/projects/MediCare/assessment-1/diagrams/03_deployment.png) |
| 4 | Class | [04_class.png](file:///c:/projects/MediCare/assessment-1/diagrams/04_class.png) |
| 5 | DFD | [05_dfd.png](file:///c:/projects/MediCare/assessment-1/diagrams/05_dfd.png) |
| 6 | Overall Architecture | [06_architecture.png](file:///c:/projects/MediCare/assessment-1/diagrams/06_architecture.png) |

---

## Assessment 2 — Individual Written Exam (10 marks) — 🟢 ~95% Complete

| Item | Status | Notes |
|---|---|---|
| Study guide with architecture summary | ✅ Done | [Study_Guide.md](file:///c:/projects/MediCare/assessment-2/Study_Guide.md) |
| 15 model Q&As covering all categories | ✅ Done | Architecture justification, quality attributes, scenarios, definitions |
| Diagram drills (draw from memory) | ✅ Done | 5 diagram practice instructions |
| 8-question self-test | ✅ Done | Part C with answers in Part B |
| **Each member complete self-test closed-book** | ❌ Pending | Individual study required |

---

## Assessment 3 — Prototype + Presentation (20 marks) — 🟡 ~75% Complete

### Backend (Server) — 🟢 ~95% Complete

| Component | File(s) | Status | Details |
|---|---|---|---|
| Express app setup | [app.js](file:///c:/projects/MediCare/prototype/server/src/app.js), [index.js](file:///c:/projects/MediCare/prototype/server/src/index.js) | ✅ Done | Helmet, CORS, error handling |
| DB config (SQLite dev / MySQL prod) | [db.js](file:///c:/projects/MediCare/prototype/server/src/config/db.js) | ✅ Done | `DB_DIALECT` env switch, pool=1 for SQLite |
| Domain models (6 models) | [models/index.js](file:///c:/projects/MediCare/prototype/server/src/models/index.js) | ✅ Done | User, Session, Appointment, Prescription, Notification, AuditLog |
| Auth middleware (JWT + RBAC) | [middleware/auth.js](file:///c:/projects/MediCare/prototype/server/src/middleware/auth.js) | ✅ Done | Single choke point — `authenticate()` + `requireRole()` |
| Error handling middleware | [middleware/errors.js](file:///c:/projects/MediCare/prototype/server/src/middleware/errors.js) | ✅ Done | ApiError class + centralized handler |
| Validation middleware | [middleware/validate.js](file:///c:/projects/MediCare/prototype/server/src/middleware/validate.js) | ✅ Done | express-validator integration |
| Auth service (login/register/staff) | [authService.js](file:///c:/projects/MediCare/prototype/server/src/services/authService.js) | ✅ Done | bcrypt hashing, JWT signing, staff CRUD |
| Booking service (ACID + constraint) | [bookingService.js](file:///c:/projects/MediCare/prototype/server/src/services/bookingService.js) | ✅ Done | Transaction + retry + SQLite write lock |
| Record service (RBAC + audit) | [recordService.js](file:///c:/projects/MediCare/prototype/server/src/services/recordService.js) | ✅ Done | Privacy rules, audit logging |
| Schedule service (admin CRUD + report) | [scheduleService.js](file:///c:/projects/MediCare/prototype/server/src/services/scheduleService.js) | ✅ Done | Session management, utilisation report |
| Notification service (async email) | [notificationService.js](file:///c:/projects/MediCare/prototype/server/src/services/notificationService.js) | ✅ Done | Fire-and-forget, MailHog in Docker |
| API routes (7 route files) | [routes/](file:///c:/projects/MediCare/prototype/server/src/routes) | ✅ Done | auth, appointments, sessions, doctors, records, admin, notifications |
| Seed script | [seed.js](file:///c:/projects/MediCare/prototype/server/src/seed.js) | ✅ Done | 5 demo accounts + 14 sessions |
| Dockerfile | [Dockerfile](file:///c:/projects/MediCare/prototype/server/Dockerfile) | ✅ Done | |

### Frontend (Client) — 🟢 ~90% Complete

| Component | File(s) | Status | Details |
|---|---|---|---|
| Vite + React 18 setup | [vite.config.js](file:///c:/projects/MediCare/prototype/client/vite.config.js) | ✅ Done | API proxy to :5000 |
| Auth context (JWT storage) | [AuthContext.jsx](file:///c:/projects/MediCare/prototype/client/src/auth/AuthContext.jsx) | ✅ Done | Token in localStorage |
| API client (Axios + interceptor) | [client.js](file:///c:/projects/MediCare/prototype/client/src/api/client.js) | ✅ Done | Auto-attaches JWT |
| Navbar + Notification bell | [Navbar.jsx](file:///c:/projects/MediCare/prototype/client/src/components/Navbar.jsx), [NotificationsBell.jsx](file:///c:/projects/MediCare/prototype/client/src/components/NotificationsBell.jsx) | ✅ Done | Role-based nav links |
| Login / Register pages | [Login.jsx](file:///c:/projects/MediCare/prototype/client/src/pages/Login.jsx), [Register.jsx](file:///c:/projects/MediCare/prototype/client/src/pages/Register.jsx) | ✅ Done | |
| **Patient pages** (3) | Dashboard, MyAppointments, MyRecords | ✅ Done | Search doctors, book slots, view records |
| **Doctor pages** (3) | MySessions, SessionQueue, PatientRecords | ✅ Done | View queue, history, issue prescriptions |
| **Admin pages** (3) | ManageSessions, ManageStaff, Report | ✅ Done | CRUD sessions/staff, utilisation report |
| App routing (role-based guards) | [App.jsx](file:///c:/projects/MediCare/prototype/client/src/App.jsx) | ✅ Done | `RequireRole` component |
| Nginx config (Docker) | [nginx.conf](file:///c:/projects/MediCare/prototype/client/nginx.conf) | ✅ Done | SPA + reverse proxy |
| Dockerfile | [Dockerfile](file:///c:/projects/MediCare/prototype/client/Dockerfile) | ✅ Done | Multi-stage build |

### Testing — 🟢 Complete

| Test | File | Status | Results |
|---|---|---|---|
| Race condition test (10 parallel bookings) | [booking.race.test.js](file:///c:/projects/MediCare/prototype/server/tests/booking.race.test.js) | ✅ 12/12 pass | Capacity-3 session: exactly 3 succeed |
| RBAC tests (401/403 scenarios) | [auth.rbac.test.js](file:///c:/projects/MediCare/prototype/server/tests/auth.rbac.test.js) | ✅ All pass | Cross-role, cross-patient, admin-clinical block |
| 18-point E2E verification | Manual | ✅ All pass | Full UI→API→DB path verified 2026-07-05 |

### Docker Deployment — 🟢 Config Complete

| Component | Status |
|---|---|
| [docker-compose.yml](file:///c:/projects/MediCare/prototype/docker-compose.yml) (4 services) | ✅ Done |
| MySQL 8 with healthcheck | ✅ Done |
| API container (stateless, scalable) | ✅ Done |
| Nginx web container | ✅ Done |
| MailHog (email inbox for demo) | ✅ Done |

---

## What's Still Remaining — Step-by-Step Plan

### Phase 1: CA1 Finalization (Human Tasks)

> [!IMPORTANT]
> These are manual tasks that cannot be automated — each group member must participate.

- [ ] **Step 1.1** — Fill in team member names, index numbers, and submission date on the report title page
- [ ] **Step 1.2** — Group read-through of the full report; each member rewrites sections in their own voice (critical for CA2 where you're individually examined)
- [ ] **Step 1.3** — Update Table of Contents in Word after edits
- [ ] **Step 1.4** — Export final PDF
- [ ] **Step 1.5** — Submit

---

### Phase 2: CA2 Individual Preparation (Human Tasks)

- [ ] **Step 2.1** — Every member reads [Study_Guide.md](file:///c:/projects/MediCare/assessment-2/Study_Guide.md) thoroughly
- [ ] **Step 2.2** — Each member completes the Part C self-test **closed-book**
- [ ] **Step 2.3** — Cross-check answers against Part B model answers
- [ ] **Step 2.4** — Practice drawing all 5 diagrams from memory (pen, under 3 min each)
- [ ] **Step 2.5** — Quiz each other on weak spots before exam day

---

### Phase 3: CA3 Presentation & Demo Preparation

> [!WARNING]
> The prototype code is functionally complete and tested. The remaining work is **demo preparation**, which is high-stakes for the 20-mark assessment.

- [ ] **Step 3.1** — Install Docker Desktop on the presentation machine
- [ ] **Step 3.2** — Rehearse `docker compose up --build` end-to-end; verify all 4 containers start
- [ ] **Step 3.3** — Run `docker compose exec api node src/seed.js` to seed demo data
- [ ] **Step 3.4** — Verify the full demo flow:
  - [ ] Login as patient → search doctors → book slot → check MailHog email
  - [ ] Login as 2nd patient → fill session → verify "fully booked" 409
  - [ ] Login as doctor → view queue → view patient history → issue prescription
  - [ ] Login as patient → verify prescription in My Records
  - [ ] Test 403: patient tries to access another patient's records
  - [ ] Test 403: admin tries to access clinical records
  - [ ] Login as admin → create session → cancel session with bookings → verify cancellation emails
  - [ ] View utilisation report
- [ ] **Step 3.5** — Test horizontal scaling: `docker compose up --scale api=3`
- [ ] **Step 3.6** — Build presentation slides (suggested structure below)
- [ ] **Step 3.7** — Assign speakers — **every member must present a section**
- [ ] **Step 3.8** — Dry-run the 10-minute demo at least once **with a timer**

#### Suggested Slide Structure (10 min total)

| Slide | Content | Time | Speaker |
|---|---|---|---|
| 1 | Problem & stakeholders | 1 min | TBD |
| 2-3 | Architecture selection + why-not-microservices | 2 min | TBD |
| 4-5 | Diagrams walkthrough (component + deployment) | 2 min | TBD |
| 6-9 | **Live demo**: book → email → doctor prescribes → patient record → 409 → admin report | 4 min | TBD |
| 10 | Key decisions recap: constraint / choke point / statelessness / layers | 1 min | TBD |

---

## Architecture Quick Reference

```mermaid
graph TD
    Browser["Browser (React SPA)"]
    Nginx["nginx :8080"]
    API["Express API :5000<br/>(stateless)"]
    MySQL["MySQL 8 :3306<br/>(internal only)"]
    MailHog["MailHog :8025<br/>(SMTP)"]

    Browser -->|HTTPS| Nginx
    Nginx -->|reverse proxy /api| API
    Nginx -->|static SPA| Browser
    API -->|Sequelize ORM| MySQL
    API -->|async fire-and-forget| MailHog

    style Browser fill:#61dafb,color:#000
    style Nginx fill:#009639,color:#fff
    style API fill:#68a063,color:#fff
    style MySQL fill:#4479a1,color:#fff
    style MailHog fill:#f39c12,color:#000
```

## File Tree Summary

```
MediBook/
├── assessment-1/           ← CA1: Architecture Report (90% complete)
│   ├── MediBook_Architecture_Report.docx
│   ├── build_report.py
│   └── diagrams/ (6 PNGs + editable .dot sources)
│
├── assessment-2/           ← CA2: Exam Prep (95% complete)
│   └── Study_Guide.md (15 Q&As + self-test)
│
├── prototype/              ← CA3: Working System (75% complete — code done, demo prep remaining)
│   ├── docker-compose.yml  (4 services: db, api, web, mailhog)
│   ├── server/
│   │   ├── src/
│   │   │   ├── config/db.js
│   │   │   ├── middleware/ (auth.js, errors.js, validate.js)
│   │   │   ├── models/index.js (6 domain models)
│   │   │   ├── routes/ (7 route files)
│   │   │   ├── services/ (5 domain services)
│   │   │   └── seed.js
│   │   └── tests/ (race + RBAC tests — 12/12 pass)
│   └── client/
│       └── src/
│           ├── api/client.js (Axios + JWT)
│           ├── auth/AuthContext.jsx
│           ├── components/ (Navbar, NotificationsBell)
│           └── pages/
│               ├── Login.jsx, Register.jsx
│               ├── patient/ (Dashboard, MyAppointments, MyRecords)
│               ├── doctor/ (MySessions, SessionQueue, PatientRecords)
│               └── admin/ (ManageSessions, ManageStaff, Report)
│
├── PROJECT_OVERVIEW.md     ← Master documentation
└── README.md               ← Quick start guide
```

## Open Questions

> [!NOTE]
> No technical blockers exist. The remaining work is entirely human coordination tasks:
> 1. Who fills in the title page details for CA1?
> 2. Has Docker Desktop been installed on the demo machine?
> 3. Have presentation speakers been assigned?
> 4. When is the group dry-run scheduled?
