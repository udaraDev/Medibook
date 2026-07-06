# MediBook

Clinic appointment & e-channeling system — EC8208 Software Architecture group project (Semester 8).

One scenario carried across all three continuous assessments: architecture report, individual written exam, and a working prototype.

> Full project details (problem statement, architecture decisions, run instructions, remaining work) live in [`PROJECT_OVERVIEW.md`](PROJECT_OVERVIEW.md) — read that first.

## Architecture at a glance

Layered 3-tier client–server, MVC in the application tier:

```
Browser (React SPA) → REST/JSON → Express API (stateless) → MySQL 8
                                        └─(async)─► Notifications → SMTP
```

- **Reliability** — ACID transaction + `UNIQUE (sessionId, slotNumber)` constraint prevents double-booking
- **Security** — single auth middleware choke point (JWT + RBAC), bcrypt password hashes, parameterised SQL
- **Scalability** — stateless API, JWT carries session state, horizontal scaling is a config change
- **Maintainability** — one-way layer dependencies (presentation → logic → data)

## Repository map

```
project/
├── Software Architecture Assignment.pdf   ← assignment brief
├── PROJECT_OVERVIEW.md                    ← start here: full write-up + run guide
├── assessment-1/                          ← CA1: architecture report (.docx) + diagrams
├── assessment-2/                          ← CA2: exam study guide
└── prototype/                             ← CA3: working system (React + Express + MySQL/SQLite)
```

## Quick start (prototype)

```bash
# API
cd prototype/server
npm install
npm run seed
npm run dev        # http://localhost:5000

# Client
cd prototype/client
npm install
npm run dev         # http://localhost:5173
```

Demo accounts and Docker-based deployment instructions are in [`prototype/README.md`](prototype/README.md).

## Stack

React 18 · Node.js 20 / Express · Sequelize ORM · MySQL 8 (SQLite in dev) · JWT + bcrypt · Docker Compose · Jest / Supertest
