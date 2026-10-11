# EC8208 — Assessment 2 Preparation Pack (Individual Written Assessment, 10 marks)

Based on the MediBook architecture proposed in Assessment 1. **Every group member must be able to answer every question here without notes.** The examiner is testing whether you *personally* understand the architecture your group proposed — not whether the group produced a good report.

The report states architectural targets. The Assessment 3 prototype uses Next.js static export with React 19, and its API runs on port 5000. Performance, capacity, and uptime targets have not been measured. Failed email is recorded but automatic retry, database migrations, and scheduled backups are future work; do not present them as completed features.

---

## Part A — The one-page architecture summary (memorize this)

**System:** MediBook — a web-based clinic appointment & e-channeling system.
**Problem:** manual clinic booking → double-bookings, no after-hours booking, paper records, no privacy control, no utilisation data.

**Architecture:** Layered **3-tier client–server**, MVC in the application tier, one deliberate asynchronous element (notifications).

| Layer | Contents | Talks to |
|---|---|---|
| 1. Presentation | Next.js static export (patient / doctor / admin views), Axios API client with JWT | Layer 2 via REST/JSON; HTTPS on OCI |
| 2. Business logic | Express REST API: routes → **auth middleware (JWT + RBAC)** → domain services (Auth, Booking, Record, Schedule) → Notification (async) | Layer 3 only, via Sequelize ORM |
| 3. Data | MySQL 8, ACID transactions, `UNIQUE (sessionId, slotNumber)` | — |

**Deployment:** nginx, Node API, MySQL, and a private MailHog demo service on one VM via Docker Compose. nginx terminates TLS on OCI; local Docker uses HTTP. MySQL is internal and has a persistent volume.

**The four key decisions (know these cold):**
1. **Reliability** = database `UNIQUE (sessionId, slotNumber)` constraint + ACID transaction — not application logic alone.
2. **Security** = single auth-middleware choke point (JWT verify + RBAC) before any service runs.
3. **Scalability** = stateless API tier (state lives in the signed JWT) → add containers behind nginx, no code change.
4. **Maintainability** = strict one-way layer dependencies; each domain service owns one responsibility.

**Why not microservices (the trade-off argument):** our hardest requirement is transactional booking integrity. One relational DB solves it with a constraint; microservices would need sagas/2PC — heavy complexity with none of the benefits (no independent teams, no hotspot scaling need, no tech heterogeneity at single-clinic scale). We kept the *useful* idea from event-driven style: notifications are async fire-and-forget so SMTP can never slow or fail a booking.

---

## Part B — Likely exam questions with model answers

### Category 1: Justify your architecture choice

**Q1. Why did your group select a layered architecture? (state at least three reasons)**
1. Our driving requirement is transactional integrity of bookings; a single relational database behind one business-logic tier provides this natively with ACID transactions and a unique constraint.
2. A single API entry point lets us concentrate security (JWT + RBAC + validation) at one middleware choke point — critical for medical data privacy.
3. Strict layer boundaries give maintainability: the React frontend or the database can be replaced without touching other layers, and layers are natural test seams.
4. Operational simplicity: one API and one database matches single-clinic scale and a small team.

**Q2. Why did you reject microservices? When *would* microservices be appropriate for this system?**
Rejected because: (a) distributed booking consistency would need sagas or two-phase commit to prevent double-booking, versus one DB constraint in our design; (b) each service adds deployment, monitoring and security surface a small team must operate; (c) none of the benefits apply at one-clinic scale.
Appropriate when: the system federates hundreds of clinics with millions of bookings, separate teams own booking vs records vs billing, and hotspots (e.g., search) need independent scaling.

**Q3. Your design is called "layered client–server with MVC" — explain how these three terms relate.**
Client–server is the top-level split: browser client, remote server. Layered is how responsibilities are organised: presentation → business logic → data, with one-way dependencies. MVC is a pattern *inside* the tiers: React views + controllers (Express routes) + models (Sequelize domain models). MVC alone is not a system architecture; it structures the interactive part of one.

**Q4. Which element of your architecture is event-driven, and why exactly that one?**
Notification delivery. Sending a confirmation email is not part of the booking's correctness — a booking must succeed even if SMTP is down. The prototype first records a notification, then schedules email delivery asynchronously and logs delivery status. It does not use a message broker or automatically retry failed email. Booking itself needs an immediate, strongly consistent confirm/reject answer.

### Category 2: Quality attributes (one question per attribute is near-certain)

**Q5. How does the design guarantee no double-booking? (reliability)**
Two levels, deliberately: (1) BookingService checks availability and inserts the appointment inside a single ACID transaction; (2) the schema declares `UNIQUE (sessionId, slotNumber)`. Under a race, the database guarantees exactly one insert commits; the other transaction fails cleanly and the patient gets "slot already taken." Application-level checking alone would have a time-of-check-to-time-of-use race; the constraint closes it.

**Q6. How does the system scale if the clinic chain grows? (scalability)**
The API tier keeps no user session in process memory — auth state travels in a signed JWT, checked against the current user record — so any API container can serve a request. Additional replicas and nginx load balancing would require deployment configuration. MySQL would eventually become the next bottleneck. The 500-user target is a design goal, not a benchmark result.

**Q7. List the security mechanisms along the path of one API request. (security)**
HTTPS from browser (nginx terminates TLS) → JWT signature + expiry verified by auth middleware → RBAC check (e.g., only role=doctor may call prescription endpoints; a patient may only read *their own* records) → input validation at the controller → parameterised SQL via ORM (no injection) → DB reachable only on the internal Docker network → record access written to audit log. Passwords stored only as salted bcrypt hashes.

**Q8. What happens if the email provider goes down? (availability)**
Booking commits normally because email delivery is outside the transaction. A failed send is marked `failed` in the notifications table. An operator would need to retry it manually; automatic retry is not implemented.

**Q9. A new feature is requested: reminder emails 24h before appointments. What changes? (maintainability)**
A scheduled job in the NotificationService reading tomorrow's appointments, plus a new notification type. No changes to booking, records, schedule, the UI contract, or the schema beyond a notification enum value — evidence that one-responsibility services localise change.

**Q10. State your performance target and three design decisions that meet it.**
Target: booking and availability queries under 2 s. (1) Indexes on Session(doctorId, date) and Appointment(sessionId, slotNumber) support hot queries; (2) MySQL connection pooling avoids per-request connection setup; (3) SMTP delivery is outside the request path; (4) the Next.js client is exported as static files for nginx. A load test is still needed to show that the target is met.

### Category 3: Diagrams — be ready to DRAW from memory

Practise sketching, with a pen, each of these in under 3 minutes:
- **Context:** MediBook circle in the middle; Patient, Doctor, Clinic Admin boxes with labelled two-way flows; SMTP as an external system (dashed).
- **Component:** three layer boxes; inside layer 2 show routes → auth middleware → four services → ORM; dashed arrow BookingService → NotificationService → SMTP.
- **Deployment:** browser → nginx container (443 on OCI; 8081 to 80 locally) → API container (5000) → MySQL container (3306, internal only) + volume; MailHog receives demo email on the private network.
- **Class:** User ←(inheritance)— Patient/Doctor/Admin; Doctor 1..* Session 1..* Appointment; Appointment 0..1 Prescription, 1..* Notification; Patient 1..* Appointment. Mark the unique (session, slot) rule.
- **DFD level 1:** 5 processes (Authenticate, Book, Manage Records, Manage Schedules, Send Notifications), 4 stores (Users; Sessions & Appointments; Medical Records; Notifications), 3 external entities + Email Service.

Common trick question: *"Show on your diagram where authorisation is enforced"* → the auth middleware in layer 2, before any service.

### Category 4: Definitions you must know

- **Software architecture:** the fundamental structures of a system — components, their relationships, and the principles governing their design and evolution.
- **Architecture style vs pattern:** style = system-wide organisation (layered, microservices); pattern = reusable solution at a smaller scope (MVC, repository).
- **Coupling / cohesion:** we minimise coupling via one-way layer dependencies and single REST contract; maximise cohesion via one-responsibility domain services.
- **Quality attribute / NFR:** a measurable property of *how* the system works (e.g., 99.5% uptime), versus FR = *what* it does.
- **Trade-off:** improving one attribute at another's cost. Our canonical example: choosing simplicity + consistency (single DB) over independent scalability (microservices).
- **Stateless service:** holds no client state between requests; enables horizontal scaling and painless restarts. Achieved via JWT.
- **ACID:** Atomicity, Consistency, Isolation, Durability — why the booking transaction either fully happens or leaves nothing.
- **JWT:** signed token carrying identity + role + expiry; server verifies signature instead of storing sessions.
- **RBAC:** authorisation by role (patient / doctor / admin), enforced at the middleware choke point.
- **Idempotency / race condition / TOCTOU:** relevant to Q5 — check-then-insert without a constraint is a time-of-check-to-time-of-use race.

### Category 5: Scenario / what-if questions

**Q11. Two patients tap "confirm" on the last slot at the same instant. Trace what happens.**
Both requests pass auth; both BookingService calls open transactions and see the slot free; both attempt INSERT; MySQL's unique constraint lets exactly one commit; the second INSERT violates the constraint, its transaction rolls back, the API maps the violation to HTTP 409 "slot already taken," and the UI refreshes availability. No partial data exists at any point.

**Q12. The clinic asks to add online payments. How does the architecture accommodate it?**
A new PaymentService in layer 2 integrating a payment gateway (a second external system on the context diagram); Appointment gains a payment status; booking becomes a two-step state (reserved → confirmed on payment) with a timeout releasing unpaid reservations. Layers, auth, and deployment topology are unchanged — the extension is additive, which is the maintainability argument in practice.

**Q13. Why is the database not exposed outside the Docker network, and what attack does this prevent?**
Only the API needs to reach MySQL; exposing 3306 would allow direct connection attempts (credential stuffing, exploiting DB vulnerabilities), bypassing all layer-2 security. Defence in depth: even leaked DB credentials are unusable remotely.

**Q14. Where would you add caching if slot-search traffic grew 10×, and what is the risk?**
Cache doctor/session availability in the API tier (or Redis) with short TTL. Risk: staleness — a patient may see a slot that was just taken. Acceptable because the booking transaction re-verifies against the constraint; the cache optimises reads, never decides writes.

**Q15. Your API container crashes at 2 a.m. What is lost and how does the system recover?**
Nothing is lost: the API is stateless (JWTs live client-side; data in MySQL). Docker's restart policy relaunches the container in seconds; in-flight requests fail and are retried by clients. This is why statelessness is also an availability tactic, not just a scalability one.

---

## Part C — Self-test (write answers, then check against Part B)

1. Draw the deployment diagram from memory. (Q: where is TLS terminated?)
2. Name all 8 NFRs with their measurable targets.
3. Give the three-sentence microservices rejection.
4. Explain how RBAC differs from authentication, and where each happens in MediBook.
5. Why JWT instead of server-side sessions? (Hint: which quality attribute?)
6. Trace a prescription-issuing request through every component it touches.
7. Which single component would you change to switch MySQL → PostgreSQL? Why is the blast radius that small?
8. What is the one asynchronous edge in the whole system, and what two attributes does it protect?

---

*Sources: Assessment 1 report (`assessment-1\MediBook_Architecture_Report.docx`) — sections 3.3 (selection), 4 (diagrams), 6 (quality attributes). If the report changes, update this guide.*
