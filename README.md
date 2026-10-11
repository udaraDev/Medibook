# MediBook — Clinic Appointment & E-Channeling Platform

[![CI/CD Pipeline](https://github.com/udaraDev/Medibook/actions/workflows/deploy.yml/badge.svg)](https://github.com/udaraDev/Medibook/actions/workflows/deploy.yml)
[![Node.js Version](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![Next.js Version](https://img.shields.io/badge/Next.js-16.x-black.svg)](https://nextjs.org/)
[![Database](https://img.shields.io/badge/MySQL-8.0-blue.svg)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-Academic-lightgrey.svg)]()
[![Production Live](https://img.shields.io/badge/Live-medibookapp.tech-success)](https://medibookapp.tech)

> **EC8208 · Software Architecture · Continuous Assessment 03**  
> *Department of Computer Engineering · Faculty of Engineering · University of Ruhuna*

MediBook is a production-hardened, three-tier healthcare management and appointment scheduling platform designed for small-to-medium private clinics. It replaces paper-based records and phone queues with a unified, role-based digital system featuring strict concurrency guarantees, medical audit trails, and automated notifications.

---

## 🌐 Live Production Deployment

* **Production URL:** [https://medibookapp.tech](https://medibookapp.tech) *(Secured with Let's Encrypt TLS/HTTPS)*
* **Infrastructure:** Oracle Cloud Infrastructure (OCI) Compute Instance
* **CI/CD Automation:** GitHub Actions ➔ GitHub Container Registry (GHCR) ➔ Automated SSH Cloud Deployment

---

## 🏛️ Architectural Highlights & Key Decisions

MediBook implements a **Layered Client–Server (N-Tier)** architecture with MVC code organization within the application tier:

1. **Dual-Level Double-Booking Guarantee (NFR6 · Reliability):**
   * **Level 1 (Application):** `bookingService.js` wraps slot availability checks and inserts inside an atomic ACID transaction with row-level locks (`LOCK.UPDATE`).
   * **Level 2 (Database Engine):** A database constraint `UNIQUE(sessionId, slotNumber)` prevents race conditions under high concurrency. Exactly $N$ bookings succeed for a session of capacity $N$.
2. **Strict Role-Based Access Control & Privacy (NFR4/NFR5 · Security):**
   * Authentication is enforced at a single entry point (`middleware/auth.js`) using stateless signed JWTs and `bcrypt` password hashing.
   * Access to clinical history requires patient ownership or active doctor privilege; administrators are strictly restricted from viewing clinical data.
   * Every access to sensitive patient history is permanently recorded in the `audit_logs` table.
3. **Decoupled Asynchronous Notifications:**
   * Appointment confirmations and cancellation alerts are dispatched in background microtasks (`setImmediate`). Slow or unreachable SMTP gateways never block or fail booking transactions.
4. **Static Site Generation (SSG) with Edge Nginx Proxy:**
   * The Next.js frontend is pre-rendered at build time (`output: 'export'`) and served via an optimized `nginx:alpine` edge container. This avoids running a heavy Node.js SSR runtime on the cloud VM, conserving memory and reducing the web attack surface.

---

## 📐 System Architecture Diagram

```mermaid
graph TD
    Client["🌐 Web Browser<br/>(Client SPA)"] -->|"HTTPS :443"| Nginx["🛡️ Nginx Reverse Proxy<br/>& Static Edge"]
    
    subgraph DockerNet ["Docker Bridge Network (Isolated)"]
        Nginx -->|"Static Files"| WebFiles["📁 Static SPA Assets<br/>(Next.js Export)"]
        Nginx -->|"Proxy /api/*"| API["⚡ Node.js 20 Express<br/>REST API"]
        
        API -->|"Connection Pool"| DB[("🗄️ MySQL 8<br/>Database")]
        API -.->|"Async SMTP"| MailHog["📧 MailHog<br/>Mock SMTP Server"]
    end

    subgraph Storage ["Persistent Storage"]
        DB --- MySQLVol[("💾 mysql-data<br/>Named Volume")]
    end

    classDef edgeNode fill:#1e293b,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef appNode fill:#0f172a,stroke:#64748b,stroke-width:1.5px,color:#fff;
    class Client,Nginx edgeNode;
    class WebFiles,API,DB,MailHog,MySQLVol appNode;
```

---

## 🛠️ Technology Stack

| Layer | Technologies & Tools | Rationale |
|---|---|---|
| **Presentation Tier** | **Next.js 16**, **React 19**, **Tailwind CSS**, **Lucide Icons** | Component-driven SPA with App Router; pre-rendered static export (SSG) for fast edge delivery and SEO. |
| **Application Tier** | **Node.js 20 LTS**, **Express.js**, **Sequelize ORM** | Lightweight asynchronous I/O optimized for database-bound transactional workloads. |
| **Data Storage Tier** | **MySQL 8.0** (Production) / **SQLite** (Unit Tests & Local Dev) | Strong ACID transactional guarantees; indexed relational constraints; private internal network. |
| **Edge & Proxy** | **Nginx (Alpine)** | Reverse proxy for API routing, static caching, and TLS termination. |
| **Security** | **JWT**, **bcryptjs**, **Helmet**, **express-validator** | Stateless signed authentication, cryptographic password hashing, HTTP security headers, input sanitization. |
| **DevOps & CI/CD** | **Docker Compose v2**, **GitHub Actions**, **GHCR**, **OCI** | Multi-stage Docker builds, automated test gates, container registry distribution, zero-touch deployment. |
| **Testing** | **Jest**, **Supertest** | Concurrency race condition tests, RBAC access boundaries, schedule rule enforcement. |

---

## 🚀 Quick Start — Local Development

### Option A: Local Docker Compose (Recommended — Full Stack)

Run the full multi-container stack (Nginx, API, MySQL 8, MailHog) with one command:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/udaraDev/Medibook.git
   cd Medibook
   ```

2. **Configure environment variables:**
   ```bash
   cp prototype/.env.compose.example prototype/.env
   ```

3. **Start containers and seed demo data:**
   ```bash
   cd prototype
   docker compose up -d --build
   docker compose exec api node src/seed.js
   ```

4. **Access the local services:**
   * **Web Application:** [http://localhost:8081](http://localhost:8081)
   * **MailHog Email Inbox:** [http://localhost:8025](http://localhost:8025)

---

### Option B: Native Node.js (Zero-Dependency Development)

Runs without Docker using an embedded SQLite database. Requires **Node.js 20+**.

1. **Start the API Server (Terminal 1):**
   ```bash
   cd prototype/server
   npm ci
   npm run seed       # Seeds SQLite database
   npm run dev        # Runs on http://localhost:5000
   ```

2. **Start the Frontend Client (Terminal 2):**
   ```bash
   cd prototype/client
   npm ci
   npm run dev        # Runs on http://localhost:5173 (proxies /api to :5000)
   ```

---

## 👥 Demo User Accounts

The seed script (`src/seed.js`) provisions test accounts for all roles:

| Role | Email Address | Password | Permissions & Capabilities |
|---|---|---|---|
| **Administrator** | `admin@medibook.lk` | `Admin@123` | Create/edit sessions, cancel sessions, staff management, view clinic utilization report. |
| **Doctor (Cardiology)** | `dr.silva@medibook.lk` | `Doctor@123` | View appointment queue, review medical history (audit logged), issue prescriptions. |
| **Doctor (Dermatology)** | `dr.perera@medibook.lk` | `Doctor@123` | View specialized queue, issue diagnosis notes and prescriptions. |
| **Patient** | `kamal@example.com` | `Patient@123` | Search doctors, book appointment slots, cancel bookings, view personal medical records. |
| **Patient** | `nimali@example.com` | `Patient@123` | Search doctors, book appointment slots, view personal medical history. |

*Note: Public self-registration (`/register`) creates patient accounts only. Doctor and administrator accounts must be provisioned by an administrator.*

---

## 🧪 Automated Testing & Quality Gates

The codebase enforces strict test coverage and quality gates in GitHub Actions before any deployment:

```bash
# Run backend integration & concurrency test suite
cd prototype/server
npm test

# Run frontend linting & static build verification
cd ../client
npm run lint
npm run build
```

### Key Automated Test Suites:
* **`tests/booking.race.test.js`:** Simulates 10 concurrent requests competing for a session with capacity 3. Verifies that exactly 3 succeed with sequential slots `[1, 2, 3]` and 7 receive handled `409 Conflict` responses.
* **`tests/auth.rbac.test.js`:** Tests JWT tampering, role segregation, audit log creation, and verifies that deactivated user accounts are rejected immediately.
* **`tests/schedule.rules.test.js`:** Validates session overlap collision detection, past-date rejections, capacity reduction limits, and 2-hour cancellation cutoff rules.

---

## 🔒 Production Security & MailHog SSH Tunneling

In production (`docker-compose.prod.yml`):
* **MySQL (Port 3306)** is strictly bound to the internal Docker network. It has no published host port.
* **MailHog (Port 8025)** is bound strictly to `127.0.0.1:8025` to protect patient privacy and health information (PHI).

### Accessing Live Production MailHog via Encrypted SSH Tunnel:

To view live emails captured on the Oracle Cloud server from your local machine:

```bash
# Open an encrypted tunnel from your local machine to the server loopback
ssh -i /path/to/ssh-key.key -L 8025:localhost:8025 ubuntu@144.24.155.32
```

While the SSH session is open, navigate to **[http://localhost:8025](http://localhost:8025)** in your local browser to inspect confirmation and cancellation emails live.

---

## 📁 Repository Structure

```text
Medibook/
├── .github/
│   └── workflows/
│       └── deploy.yml            # CI/CD: Verification, Docker Build, GHCR, OCI Deployment
├── assessment-1/                 # Architecture analysis report, models, and C4 diagrams
├── assessment-2/                 # Study guide and architectural defense review
├── prototype/
│   ├── client/                   # Next.js 16 Presentation Layer (SPA Static Export)
│   │   ├── app/                  # App Router: /dashboard, /doctor, /admin, /records
│   │   ├── Dockerfile            # Multi-stage build (Node builder -> Nginx Alpine edge)
│   │   └── nginx.conf            # Reverse proxy and SSL/TLS configuration
│   ├── server/                   # Express.js 20 Business Logic Layer
│   │   ├── src/
│   │   │   ├── models/           # Sequelize ORM schema (User, Session, Appointment, etc.)
│   │   │   ├── routes/           # REST endpoints (auth, appointments, records, admin)
│   │   │   ├── services/         # Domain services (booking, schedule, record, notification)
│   │   │   └── middleware/       # Auth choke point (JWT/RBAC) and error handling
│   │   └── tests/                # Automated Jest concurrency and security test suites
│   ├── docker-compose.yml        # Local development multi-container orchestration
│   ├── docker-compose.prod.yml   # Production container orchestration (OCI VM)
│   └── .env.compose.example      # Example environment variable template
└── README.md                     # Master project documentation
```

---

## 👥 Academic Team & Contributors

* **Adeesha M.G.P.**
* **Karunarathne S.M.G.S.**
* **Kodikara A.W.**
* **Sellahewa I.A.**
* **Senevirathna P.U.S.**
* **Threemavithana T.M.**

**Department of Computer Engineering**  
**Faculty of Engineering · University of Ruhuna**
