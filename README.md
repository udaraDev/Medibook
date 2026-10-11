# MediBook

MediBook is an EC8208 software architecture project: an architecture report, an individual study guide, and a working clinic appointment prototype. The prototype has patient, doctor, and administrator views. It supports booking, medical records and prescriptions, session and staff management, notifications, and a utilisation report.

## Repository

- `assessment-1/` contains the architecture report, its generator, and six diagrams.
- `assessment-2/` contains the written-assessment study guide.
- `prototype/client/` is a Next.js static export served by nginx in Docker.
- `prototype/server/` is an Express API using Sequelize and MySQL in Docker (SQLite for local Node development and tests).
- `prototype/README.md` has setup, demo accounts, deployment configuration, and prototype limitations.

## Run locally

For Node development, follow the two-terminal instructions in `prototype/README.md`. For the Docker demo, create `prototype/.env` from `prototype/.env.compose.example`, replace all sample secrets, then run `docker compose up --build` from `prototype/`. The application is at `http://localhost:8081` and the MailHog demo inbox is at `http://localhost:8025`.

## Checks

Run `npm test` in `prototype/server/`, then `npm run lint` and `npm run build` in `prototype/client/`.

The OCI deployment uses HTTPS and separate production configuration. It requires GitHub secrets and existing TLS certificates; see `prototype/README.md`. This repository alone does not verify the live server or its uptime.
