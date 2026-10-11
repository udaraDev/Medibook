# MediBook prototype

This is the Assessment 3 implementation of the layered architecture proposed in Assessment 1. The Next.js client calls the Express REST API; routes and middleware enforce authentication and roles; services use Sequelize with SQLite in Node development and MySQL in Docker.

## Run with Node

Requires Node 20+. In separate terminals:

```bash
cd prototype/server
npm ci
npm run seed
npm run dev
```

```bash
cd prototype/client
npm ci
npm run dev
```

Open `http://localhost:5173`. Next.js proxies `/api` to port 5000. The seed command resets the development database and creates the demo users listed below. Do not run it against real data.

## Run the local Docker demo

Copy `.env.compose.example` to `.env` in `prototype/`. Replace all three sample values with separate random secrets. Then run:

```bash
cd prototype
docker compose up --build
docker compose exec api node src/seed.js
```

Open the app at `http://localhost:8081` and the local MailHog inbox at `http://localhost:8025`. Local nginx serves HTTP for this demonstration. The production nginx configuration uses HTTPS. MySQL and SMTP ports are not published.

The seed command resets the database. Run it only on a disposable demo database.

| Role | Email | Demo password |
|---|---|---|
| Admin | admin@medibook.lk | Admin@123 |
| Doctor | dr.silva@medibook.lk | Doctor@123 |
| Doctor | dr.perera@medibook.lk | Doctor@123 |
| Patient | kamal@example.com | Patient@123 |
| Patient | nimali@example.com | Patient@123 |

Public registration creates patients only. An administrator creates doctor and administrator accounts through the staff screen.

## OCI deployment prerequisites

The GitHub workflow expects these repository secrets: `MEDIBOOK_JWT_SECRET` (at least 32 random characters), `MEDIBOOK_MYSQL_PASSWORD`, `MEDIBOOK_MYSQL_ROOT_PASSWORD`, plus the existing OCI SSH secrets. It passes the three application secrets to Compose during deployment. The production web container expects valid certificates at `/etc/letsencrypt/live/medibookapp.tech/`. The MailHog inbox has no public port in production.

For an existing MySQL volume, changing the Compose password variables does not change passwords already stored inside MySQL. Rotate the database user and root passwords in MySQL first, then update the GitHub secrets and deploy. Rotating the JWT secret invalidates all existing login tokens. The previous public JWT value and database passwords should be treated as compromised. Confirm the OCI firewall also blocks port 8025 and inspect the live server after deployment.

## Checks and architecture map

```bash
cd prototype/server && npm ci && npm test
cd ../client && npm ci && npm run lint && npm run build
```

| Architectural concern | Implementation |
|---|---|
| UI and REST client | `client/app/`, `client/lib/api.ts` |
| JWT and RBAC | `server/src/middleware/auth.js` and route guards |
| Booking and slot integrity | `server/src/services/bookingService.js`, unique appointment index |
| Records and audit | `server/src/services/recordService.js`, `AuditLog` model |
| Sessions and staff | `server/src/services/scheduleService.js`, admin routes |
| Email | `server/src/services/notificationService.js` |
| Docker topology | `docker-compose.yml`, `docker-compose.prod.yml`, nginx configurations |

The cancellation cut-off defaults to two hours before the clinic session. `CANCELLATION_CUTOFF_HOURS` changes it. `CLINIC_UTC_OFFSET_MINUTES` defaults to 330 (Sri Lanka time).

## Prototype limits

The backend integration suite covers concurrent booking and role access. There is no measured proof yet of the report's two-second latency, 500-concurrent-user capacity, or 99.5% uptime targets. Email failures are recorded but automatic retry is not implemented. Schema migrations and scheduled database backups are not included; arrange these before using the system with real patient data. The demo credentials and MailHog are only for demonstration, not clinical production use.
