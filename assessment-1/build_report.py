# -*- coding: utf-8 -*-
"""Builds the Assessment 1 report DOCX for EC8208 (MediBook).
Formatting per assignment: Times New Roman 12, 1.5 line spacing.
Run:  python build_report.py
"""
import os
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

HERE = os.path.dirname(os.path.abspath(__file__))
DIAGRAMS = os.path.join(HERE, "diagrams")
OUT = os.path.join(HERE, "MediBook_Architecture_Report.docx")

doc = Document()

# ---------- base styles ----------
normal = doc.styles["Normal"]
normal.font.name = "Times New Roman"
normal.font.size = Pt(12)
normal.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
normal.paragraph_format.line_spacing = 1.5
normal.paragraph_format.space_after = Pt(6)

for name, size in (("Heading 1", 16), ("Heading 2", 14), ("Heading 3", 12)):
    st = doc.styles[name]
    st.font.name = "Times New Roman"
    st.font.size = Pt(size)
    st.font.bold = True
    st.font.color.rgb = RGBColor(0, 0, 0)
    st.paragraph_format.space_before = Pt(10)
    st.paragraph_format.space_after = Pt(4)
    st.paragraph_format.line_spacing = 1.5

FIG = {"n": 0}
TBL = {"n": 0}


def p(text, bold=False, italic=False, align=None, size=None, space_after=None):
    par = doc.add_paragraph()
    run = par.add_run(text)
    run.bold = bold
    run.italic = italic
    if size:
        run.font.size = Pt(size)
    if align:
        par.alignment = align
    if space_after is not None:
        par.paragraph_format.space_after = Pt(space_after)
    return par


def bullets(items):
    for it in items:
        par = doc.add_paragraph(style="List Bullet")
        par.add_run(it)
        par.paragraph_format.line_spacing = 1.5


def h1(text):
    doc.add_heading(text, level=1)


def h2(text):
    doc.add_heading(text, level=2)


def h3(text):
    doc.add_heading(text, level=3)


def figure(png, caption, width=6.2):
    FIG["n"] += 1
    par = doc.add_paragraph()
    par.alignment = WD_ALIGN_PARAGRAPH.CENTER
    par.add_run().add_picture(os.path.join(DIAGRAMS, png), width=Inches(width))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = cap.add_run("Figure %d: %s" % (FIG["n"], caption))
    run.italic = True
    run.font.size = Pt(10)
    cap.paragraph_format.space_after = Pt(12)


def table(header, rows, caption=None, widths=None):
    if caption:
        TBL["n"] += 1
        cap = doc.add_paragraph()
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = cap.add_run("Table %d: %s" % (TBL["n"], caption))
        run.italic = True
        run.font.size = Pt(10)
        cap.paragraph_format.space_after = Pt(4)
    t = doc.add_table(rows=1 + len(rows), cols=len(header))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for j, txt in enumerate(header):
        cell = t.rows[0].cells[j]
        cell.paragraphs[0].paragraph_format.line_spacing = 1.0
        run = cell.paragraphs[0].add_run(txt)
        run.bold = True
        run.font.size = Pt(11)
    for i, row in enumerate(rows):
        for j, txt in enumerate(row):
            cell = t.rows[i + 1].cells[j]
            cell.paragraphs[0].paragraph_format.line_spacing = 1.0
            run = cell.paragraphs[0].add_run(txt)
            run.font.size = Pt(11)
    if widths:
        for j, w in enumerate(widths):
            for row in t.rows:
                row.cells[j].width = Inches(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(0)
    return t


def page_break():
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)


def toc_field():
    par = doc.add_paragraph()
    run = par.add_run()
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = 'TOC \\o "1-3" \\h \\z \\u'
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    hint = OxmlElement("w:t")
    hint.text = "Right-click and choose 'Update Field' to generate the table of contents."
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(hint)
    run._r.append(fld_end)


# =====================================================================
# TITLE PAGE
# =====================================================================
for _ in range(4):
    doc.add_paragraph()
p("EC8208 – Software Architecture", bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, size=16)
p("Continuous Assessment 01", align=WD_ALIGN_PARAGRAPH.CENTER, size=14)
p("Architecture Analysis and Design Report", bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, size=20)
doc.add_paragraph()
p("MediBook — A Clinic Appointment and E-Channeling System",
  italic=True, align=WD_ALIGN_PARAGRAPH.CENTER, size=14)
for _ in range(5):
    doc.add_paragraph()
p("Group Members:", bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
p("[Name 1 — Index No.]", align=WD_ALIGN_PARAGRAPH.CENTER)
p("[Name 2 — Index No.]", align=WD_ALIGN_PARAGRAPH.CENTER)
p("[Name 3 — Index No.]", align=WD_ALIGN_PARAGRAPH.CENTER)
p("[Name 4 — Index No.]", align=WD_ALIGN_PARAGRAPH.CENTER)
doc.add_paragraph()
p("Date of Submission: [date]", align=WD_ALIGN_PARAGRAPH.CENTER)
page_break()

# =====================================================================
# TABLE OF CONTENTS
# =====================================================================
h1("Table of Contents")
toc_field()
page_break()

# =====================================================================
# 1. INTRODUCTION
# =====================================================================
h1("1. Introduction")

h2("1.1 Background")
p("Outpatient consultation in Sri Lanka relies heavily on private clinics and channeling "
  "centres. In the majority of small and medium clinics, the appointment process is still "
  "manual: patients telephone the clinic during working hours or physically visit and wait "
  "in a queue, while a receptionist records bookings in a paper register or a simple "
  "spreadsheet. Patient medical information — diagnoses, prescriptions and visit history — "
  "is typically kept on paper cards that are filed at the clinic.")
p("This manual process creates problems for every party involved. Patients cannot see "
  "doctor availability before travelling, cannot book outside clinic hours, and routinely "
  "wait long periods because queue positions are unpredictable. Receptionists spend a large "
  "portion of their day answering booking calls and resolving conflicts when two patients "
  "have been given the same time slot. Doctors begin consultations without convenient access "
  "to the patient's previous visit history, and paper records are easily misplaced, "
  "illegible, or unavailable when the patient visits a second branch. Clinic owners have no "
  "reliable data about utilisation, cancellations, or peak demand on which to base staffing "
  "decisions.")

h2("1.2 Problem Statement")
p("Small and medium clinics lack an affordable software system that lets patients discover "
  "doctor availability and book appointments at any time, prevents double-booking of "
  "consultation slots, maintains patient medical records securely and confidentially, and "
  "gives clinic staff a single reliable view of schedules — all without requiring the "
  "operational complexity and cost of hospital-grade information systems.")

h2("1.3 Objectives of the Proposed System")
p("The proposed system, MediBook, is a web-based clinic appointment and e-channeling "
  "platform. Its objectives are to:")
bullets([
    "Allow patients to search doctors by specialty, view available sessions, and book or cancel appointments online at any time of day.",
    "Guarantee that a consultation slot can never be double-booked, even when two patients attempt to book it simultaneously.",
    "Maintain digital patient medical records and prescriptions, accessible only to authorised roles, replacing paper cards.",
    "Enable clinic administrators to define doctor sessions, manage staff accounts, and view utilisation reports.",
    "Notify patients automatically of booking confirmations and cancellations by email.",
    "Provide these capabilities through an architecture that is secure, reliable, and maintainable, yet simple enough to operate at the scale of a single clinic.",
])

h2("1.4 Scope")
p("In scope: patient registration and authentication, doctor/session search, appointment "
  "booking and cancellation, digital prescriptions and visit history, session and staff "
  "management, email notifications, and basic utilisation reporting.")
p("Out of scope (deliberately, to keep the system deliverable and the architecture "
  "defensible): online payment processing, SMS gateways, insurance claim integration, "
  "laboratory system integration, and multi-clinic federation. Section 6 explains how the "
  "chosen architecture leaves room for these extensions without redesign.")

# =====================================================================
# 2. REQUIREMENTS ANALYSIS
# =====================================================================
h1("2. Requirements Analysis")

h2("2.1 Functional Requirements")
table(
    ["ID", "Functional Requirement", "Priority"],
    [
        ["FR1", "The system shall allow patients to register with name, email, phone number and password, and to log in.", "High"],
        ["FR2", "The system shall authenticate all users and enforce role-based access for the roles patient, doctor and administrator.", "High"],
        ["FR3", "The system shall allow patients to search doctors by name or specialty and view upcoming sessions with the number of available slots.", "High"],
        ["FR4", "The system shall allow a patient to book an available slot in a session and shall assign a sequential appointment number.", "High"],
        ["FR5", "The system shall reject a booking attempt for a slot that has already been taken, including under concurrent requests.", "High"],
        ["FR6", "The system shall allow a patient to cancel a booking up to a configurable cut-off time before the session.", "Medium"],
        ["FR7", "The system shall allow a doctor to view the ordered patient queue for each of their sessions.", "High"],
        ["FR8", "The system shall allow a doctor to view a patient's visit history and previously issued prescriptions.", "High"],
        ["FR9", "The system shall allow a doctor to record a diagnosis and issue a digital prescription for a completed appointment.", "High"],
        ["FR10", "The system shall allow an administrator to create, modify and cancel doctor sessions (date, time range, slot capacity).", "High"],
        ["FR11", "The system shall allow an administrator to create and deactivate doctor and staff accounts.", "Medium"],
        ["FR12", "The system shall send an email notification to the patient on booking confirmation and on cancellation of a session.", "Medium"],
        ["FR13", "The system shall provide administrators with a summary report of bookings, cancellations and session utilisation.", "Low"],
        ["FR14", "The system shall record an audit trail of who accessed or modified patient medical records.", "Medium"],
    ],
    caption="Functional requirements",
    widths=[0.7, 4.9, 0.9],
)

h2("2.2 Non-Functional Requirements")
p("Each non-functional requirement is stated with a measurable target; Section 6 traces "
  "each one to the design decisions that satisfy it.")
table(
    ["ID", "Category", "Requirement"],
    [
        ["NFR1", "Performance", "Slot-availability queries and booking submissions shall complete within 2 seconds under normal load."],
        ["NFR2", "Scalability", "The system shall support at least 500 concurrent users without architectural change, and shall be able to scale horizontally at the application tier."],
        ["NFR3", "Availability", "The booking function shall be available 24/7 with a target uptime of 99.5% excluding planned maintenance."],
        ["NFR4", "Security", "All traffic shall use HTTPS; passwords shall be stored only as salted bcrypt hashes; every API request shall be authenticated (JWT) and authorised (RBAC)."],
        ["NFR5", "Privacy", "A patient's medical records shall be readable only by that patient and by doctors of the clinic; administrative staff shall not read clinical notes."],
        ["NFR6", "Reliability", "No sequence of concurrent operations shall result in two confirmed appointments for the same slot; a failed booking shall leave no partial data."],
        ["NFR7", "Maintainability", "Presentation, business logic and data layers shall be independently replaceable; a new appointment-related feature shall not require changes outside the affected service."],
        ["NFR8", "Usability", "A first-time patient shall be able to complete a booking in five steps or fewer on a mobile browser."],
    ],
    caption="Non-functional requirements",
    widths=[0.75, 1.25, 4.5],
)

h2("2.3 Stakeholder Identification")
table(
    ["Stakeholder", "Interest in the System", "Interaction"],
    [
        ["Patients", "Convenient discovery and booking of appointments; confidentiality of their medical data.", "Primary end users via the patient web UI."],
        ["Doctors", "An accurate session queue; fast access to patient history; simple prescription entry.", "End users via the doctor portal."],
        ["Clinic administrators / receptionists", "Conflict-free schedules; reduced phone workload; staff account control.", "End users via the admin dashboard."],
        ["Clinic owner / management", "Utilisation and cancellation insight; low operating cost; regulatory compliance.", "Consumers of reports; system sponsor."],
        ["Regulatory bodies (health data protection)", "Lawful, confidential handling of patient health information.", "Indirect; shape the security and audit requirements (FR14, NFR4, NFR5)."],
        ["Development & maintenance team", "A codebase whose structure is easy to understand, test and extend.", "Build and operate the system; drive NFR7."],
    ],
    caption="Stakeholders and their concerns",
    widths=[1.6, 3.1, 1.8],
)

# =====================================================================
# 3. ARCHITECTURE SELECTION
# =====================================================================
h1("3. Architecture Selection")

h2("3.1 Candidate Architecture Styles")
p("Four architecture styles were considered as realistic candidates for MediBook.", space_after=4)
h3("3.1.1 Layered (n-tier) client–server architecture")
p("The system is organised into horizontal layers — presentation, business logic and data "
  "storage — where each layer may call only the layer directly beneath it. A web client "
  "communicates with a server-side application over a well-defined interface. This is the "
  "dominant style for form-and-transaction business systems because it maps cleanly onto "
  "separation of concerns and is straightforward to test and staff for.")
h3("3.1.2 Model–View–Controller (MVC)")
p("MVC is a pattern for structuring the interactive part of an application: views render "
  "state, controllers interpret user actions, and models hold domain state. MVC is not a "
  "complete system architecture by itself; it is typically applied inside the presentation "
  "and application layers of a larger style.")
h3("3.1.3 Microservices architecture")
p("The system is decomposed into independently deployable services (for example a booking "
  "service, a records service and a notification service), each owning its own data store "
  "and communicating over the network. Microservices excel when different parts of a system "
  "must scale independently or be developed by autonomous teams, at the cost of distributed-"
  "system complexity: inter-service communication, eventual consistency, service discovery "
  "and per-service operational overhead.")
h3("3.1.4 Event-driven architecture")
p("Components communicate by publishing and consuming events through a broker rather than "
  "by direct calls. This decouples producers from consumers and suits workflows that are "
  "naturally asynchronous, but it makes request/response interactions (such as a booking "
  "that must confirm immediately) harder to reason about, and adds broker infrastructure.")

h2("3.2 Evaluation")
p("The candidates were evaluated against criteria derived from the requirements in "
  "Section 2 and the delivery context: a small development team, a single-clinic deployment "
  "scale, strong consistency needs around bookings (NFR6), and strict confidentiality "
  "(NFR4, NFR5).")
table(
    ["Criterion", "Layered / client–server", "Microservices", "Event-driven"],
    [
        ["Fit to transactional booking with strong consistency (NFR6)", "High — single ACID database", "Low — cross-service consistency is hard", "Low — eventual consistency by default"],
        ["Operational complexity at clinic scale", "Low — one API, one database", "High — many deployables to run and monitor", "Medium — broker to operate"],
        ["Development effort for a small team", "Low", "High", "Medium"],
        ["Independent scaling of hotspots", "Medium — whole API tier scales together", "High", "High"],
        ["Ease of securing a single entry point (NFR4)", "High — one gateway to guard", "Medium — every service boundary must be secured", "Medium"],
        ["Maintainability / clear module boundaries (NFR7)", "High — enforced by layer rules", "High", "Medium — implicit flows are harder to trace"],
    ],
    caption="Comparison of candidate styles against MediBook's driving criteria",
    widths=[2.35, 1.45, 1.35, 1.35],
)

h2("3.3 Selected Architecture and Justification")
p("MediBook adopts a layered three-tier client–server architecture, with MVC structuring "
  "the application tier, and a deliberately limited use of asynchronous, event-style "
  "communication for notifications.")
p("The decisive argument is that MediBook's hardest requirement is transactional integrity "
  "of bookings (FR5, NFR6). In a single relational database this is solved directly with an "
  "ACID transaction and a uniqueness constraint; in a microservices decomposition the same "
  "guarantee would require distributed coordination (sagas or two-phase commit) — "
  "significant complexity purchased to solve a problem the system does not have. "
  "Microservices were therefore rejected: at the scale of one clinic (hundreds, not "
  "millions, of daily bookings) none of their benefits — independent team autonomy, "
  "independent scaling of hotspots, heterogeneous technology — applies, while all of their "
  "costs would be borne by a small student team. This trade-off is revisited in Section 6.1, "
  "which shows the chosen design still scales horizontally at the application tier.")
p("One idea from the event-driven style is adopted where it genuinely fits: notification "
  "delivery. Sending a confirmation email is not part of the booking transaction — a "
  "booking must succeed even if the email provider is slow or down. The BookingService "
  "therefore emits a domain event that the NotificationService consumes asynchronously "
  "(fire-and-forget with logged delivery status), keeping the user-facing booking path fast "
  "and reliable while decoupling the external SMTP dependency.")

# =====================================================================
# 4. ARCHITECTURAL DESIGN
# =====================================================================
h1("4. Architectural Design")
p("This section presents the design through six complementary views. The context diagram "
  "fixes the system boundary; the component diagram shows the internal structure; the "
  "deployment diagram maps components onto infrastructure; the class diagram defines the "
  "domain model; the data flow diagram traces information movement; and the architecture "
  "diagram summarises the layering rules that all other views obey.")

h2("4.1 Context Diagram")
figure("01_context.png", "System context diagram — MediBook and its external actors", width=5.6)
p("MediBook interacts with three human actor types and one external system. Patients "
  "search, book and cancel; doctors manage their queues and issue prescriptions; clinic "
  "administrators define sessions and manage staff. The only external software dependency "
  "is an SMTP email service used for confirmations — a deliberate choice that keeps the "
  "system boundary small and the integration surface easy to secure.")

h2("4.2 Component Diagram")
figure("02_component.png", "Component diagram — three layers and the components within them", width=6.4)
p("The presentation layer is a React single-page application with three role-based views "
  "sharing one API client, which attaches the JWT to every request. The business logic "
  "layer is a stateless Express REST API: requests enter through routes/controllers, pass "
  "through the authentication middleware — the single choke point where the JWT is verified "
  "and role-based access is enforced before any service executes — and are handled by four "
  "domain services (Auth, Booking, Record, Schedule). All persistence goes through one data "
  "access layer (Sequelize ORM) to MySQL.")
p("The dashed edge from BookingService to NotificationService is the one asynchronous "
  "communication path in the system: booking events are handed off and processed outside "
  "the request/response cycle, so the SMTP dependency can never slow down or fail a "
  "booking. This edge is the concrete realisation of the design decision in Section 3.3.")

h2("4.3 Deployment Diagram")
figure("03_deployment.png", "Deployment diagram — Docker Compose topology on a single cloud VM", width=6.4)
p("The prototype deploys as three Docker containers orchestrated by Docker Compose on one "
  "cloud VM. An nginx container terminates TLS, serves the compiled React bundle as static "
  "files, and reverse-proxies /api requests to the Node.js container. The MySQL container "
  "is reachable only on the internal Docker network — the database port is never exposed to "
  "the internet — and persists data to a named volume so the database survives container "
  "restarts. Because the API container is stateless (all session state lives in the signed "
  "JWT), this same topology scales by running additional API containers behind nginx's "
  "load balancing, with no code change (see Section 6.1).")

h2("4.4 Class Diagram")
figure("04_class.png", "Class diagram — the MediBook domain model", width=4.6)
p("A single User base class carries identity and credentials, specialised into Patient, "
  "Doctor and Admin — this is what makes role-based access control uniform: every request "
  "authenticates a User and authorises on its role. A Doctor conducts many Sessions; a "
  "Session contains up to capacity Appointments; each Appointment belongs to one Patient, "
  "may result in one Prescription, and triggers Notifications. The critical integrity rule "
  "lives on Appointment: the pair (session, slotNumber) is unique, enforced by a database "
  "constraint (Section 6.6). Appointment status is an explicit state machine "
  "(booked → completed / cancelled), which keeps queue logic and reporting unambiguous.")

h2("4.5 Data Flow Diagram")
figure("05_dfd.png", "Level-1 data flow diagram", width=6.4)
p("The level-1 DFD decomposes the system into five processes. Authenticate Users (1.0) "
  "exchanges credentials for a JWT against the Users store. Book Appointment (2.0) reads "
  "availability and writes bookings in the Sessions & Appointments store, and emits a "
  "booking event to Send Notifications (5.0), which delivers email and logs delivery "
  "status. Manage Medical Records (3.0) is the only process that touches the Medical "
  "Records store, which localises the privacy-sensitive data path (NFR5) to one place. "
  "Manage Schedules (4.0) is the administrative write path for sessions and staff "
  "accounts. The dashed flow between 2.0 and 5.0 again marks the asynchronous boundary.")

h2("4.6 Architecture Diagram")
figure("06_architecture.png", "Overall layered architecture with communication rules", width=4.4)
p("The architecture diagram consolidates the layering rules that every other view obeys: "
  "the browser reaches the system only over HTTPS; the SPA reaches the business logic only "
  "through the REST/JSON API; every request passes JWT verification, RBAC authorisation and "
  "input validation before reaching a domain service; and only the data access layer speaks "
  "SQL — always parameterised, over a connection pool. Strict one-way dependencies "
  "(presentation → logic → data) are what deliver the maintainability requirement NFR7: "
  "the React frontend could be replaced by a mobile application, or MySQL by PostgreSQL, "
  "without the other layers changing.")

# =====================================================================
# 5. TECHNOLOGY STACK SELECTION
# =====================================================================
h1("5. Technology Stack Selection")
table(
    ["Layer / concern", "Technology", "Role"],
    [
        ["Presentation", "React 18 (SPA), Axios", "Role-based UI views; API client attaching JWT"],
        ["Business logic", "Node.js 20, Express", "Stateless REST API; routes, middleware, domain services"],
        ["Authentication", "JSON Web Tokens (jsonwebtoken), bcrypt", "Stateless auth tokens; salted password hashing"],
        ["Data access", "Sequelize ORM", "Models, migrations, parameterised queries, transactions"],
        ["Data storage", "MySQL 8", "Relational store; ACID transactions; unique constraints"],
        ["Web entry / TLS", "nginx", "Static file serving, TLS termination, reverse proxy, load balancing"],
        ["Packaging / deployment", "Docker, Docker Compose", "One-command reproducible deployment of all three tiers"],
        ["Testing", "Jest, Supertest", "Unit tests for services; integration tests for API endpoints"],
    ],
    caption="Selected technology stack",
    widths=[1.5, 2.2, 2.8],
)
p("React was chosen for the presentation layer because component-based UIs map naturally "
  "onto the three role-based views, and its ecosystem makes form-heavy interfaces (booking, "
  "prescriptions) fast to build; the SPA compiles to static files that nginx can serve "
  "cheaply. Node.js with Express keeps the whole codebase in one language, lowering the "
  "learning curve for the team, and its non-blocking I/O model handles many concurrent, "
  "short, database-bound requests — exactly MediBook's workload — efficiently on modest "
  "hardware.")
p("MySQL was selected over a document database because the domain is inherently "
  "relational — patients, sessions, appointments and prescriptions are joined constantly — "
  "and because the double-booking guarantee (NFR6) is exactly what ACID transactions and "
  "unique constraints provide natively. Sequelize adds parameterised queries by default "
  "(closing the SQL-injection path), plus schema migrations that keep team databases "
  "consistent.")
p("JWT was preferred over server-side sessions specifically to keep the API stateless: any "
  "API container can serve any request, which is the property horizontal scaling depends "
  "on (Section 6.1). bcrypt is the industry-standard adaptive hash for password storage. "
  "Docker Compose was chosen for deployment because it makes the assessed deployment "
  "demonstration reproducible — the entire system starts with a single command on any "
  "machine with Docker — while mirroring a realistic small-scale production topology.")

# =====================================================================
# 6. QUALITY ATTRIBUTES
# =====================================================================
h1("6. Quality Attributes")
p("This section traces each quality attribute to the specific design decisions that "
  "address it, referencing the diagrams in Section 4 and the requirements in Section 2.")

h2("6.1 Scalability")
p("The application tier is stateless by construction: all authentication state travels in "
  "the signed JWT, and no user data is held in API-process memory. Consequently the system "
  "scales horizontally by running additional identical API containers behind nginx — a "
  "configuration change, not a code change (Figure 3). Read hotspots such as slot-"
  "availability queries are indexed (Section 6.2) and are natural candidates for caching if "
  "load grows. The single MySQL instance is the eventual scaling bottleneck; the mitigation "
  "path — read replicas for query traffic, with the primary handling booking writes — is "
  "standard for this architecture and requires no redesign. This is the argument promised "
  "in Section 3.3: rejecting microservices did not sacrifice the scalability the system "
  "actually needs (NFR2: 500 concurrent users), because that need is met at the tier level.")

h2("6.2 Performance")
p("The booking path is kept short: one authenticated request, one indexed availability "
  "query, one ACID transaction (NFR1: under 2 seconds). Composite indexes on Session "
  "(doctorId, date) and Appointment (sessionId, slotNumber) make the two hottest queries "
  "index lookups rather than scans. The API uses a database connection pool, avoiding "
  "per-request connection cost. Work that does not have to happen inside the request — "
  "email delivery — is pushed to the asynchronous notification path (Figure 2), so external "
  "SMTP latency never appears in user-perceived response time. The React bundle is served "
  "as pre-compressed static files by nginx, keeping first-load cost low on mobile "
  "connections (NFR8).")

h2("6.3 Security")
p("Security is layered along the request path shown in Figure 6. Transport: nginx "
  "terminates TLS, so all traffic is HTTPS (NFR4). Authentication: credentials are "
  "exchanged for a short-lived signed JWT; passwords exist only as salted bcrypt hashes "
  "(FR2, NFR4). Authorisation: a single auth middleware — one choke point, deliberately not "
  "per-endpoint ad-hoc checks — verifies the token and enforces RBAC before any service "
  "runs; the privacy rule that only the owning patient and clinic doctors may read medical "
  "records (NFR5) is enforced here and localised, in the data model, to the single "
  "RecordService path visible in Figure 5. Input handling: all input is validated at the "
  "controller boundary, and Sequelize parameterises every query, closing SQL injection. "
  "Infrastructure: the database is unreachable from outside the Docker network (Figure 3). "
  "Auditability: record accesses are logged per FR14, addressing the regulatory "
  "stakeholder's concern.")

h2("6.4 Availability")
p("The availability target (NFR3, 99.5%) is addressed proportionately to clinic scale. "
  "Docker's restart policies bring any crashed container back automatically; the stateless "
  "API means a restarted container loses nothing. The database volume persists data across "
  "restarts, and scheduled dumps provide point-in-time recovery. The asynchronous "
  "notification design also protects availability: an SMTP outage degrades email delivery "
  "(retried and logged, Figure 5) but never blocks booking — the system's core function "
  "stays available even when its one external dependency is down. A higher target would "
  "call for a second VM and a managed database; the layered design accommodates that "
  "without restructuring.")

h2("6.5 Maintainability")
p("Maintainability (NFR7) is delivered by the strict one-way layer dependencies of "
  "Figure 6 and the service decomposition of Figure 2. Each domain service owns one "
  "cohesive responsibility, so a new feature — for example, a follow-up-visit reminder — "
  "is a change to one service plus a route, not a cross-cutting rewrite. The ORM isolates "
  "SQL behind models, so schema evolution happens through versioned migrations. Layer "
  "boundaries are also test seams: services are unit-tested with a stubbed data layer, and "
  "the API is integration-tested end-to-end with Supertest, which keeps regressions cheap "
  "to catch. A single-language stack (JavaScript end to end) lowers the barrier for any "
  "team member to work on any layer.")

h2("6.6 Reliability")
p("The system's defining reliability requirement is that no slot is ever double-booked "
  "(FR5, NFR6). This is enforced at two levels, deliberately not in application logic "
  "alone: the BookingService checks availability and creates the appointment inside a "
  "single ACID transaction, and the database schema declares a UNIQUE constraint on "
  "(sessionId, slotNumber). Under a race — two patients confirming the same slot in the "
  "same instant — the constraint guarantees exactly one transaction commits; the loser "
  "receives a clean 'slot already taken' response, not partial data. Transactions likewise "
  "make every booking atomic: any failure rolls back completely. The asynchronous "
  "notification path logs delivery status (store D4, Figure 5) so failed emails are "
  "visible and retryable rather than silently lost. Consistent error handling in the API "
  "converts all failures into meaningful HTTP responses, so clients can always distinguish "
  "'rejected' from 'broken'.")

# =====================================================================
# 7. CONCLUSION
# =====================================================================
h1("7. Conclusion")
p("This report analysed the appointment and record-keeping problems of small and medium "
  "clinics and proposed MediBook, a web-based clinic appointment and e-channeling system. "
  "From the functional and non-functional requirements, three architectural drivers "
  "emerged: transactional integrity of bookings, confidentiality of medical records, and "
  "operational simplicity at single-clinic scale.")
p("Against these drivers, a layered three-tier client–server architecture was selected "
  "over microservices and fully event-driven alternatives: a single relational database "
  "provides the double-booking guarantee natively, a single API entry point concentrates "
  "security enforcement, and a stateless application tier preserves horizontal "
  "scalability — so the simpler style meets every stated quality target without the "
  "distributed-system costs. One asynchronous element was adopted where it genuinely "
  "fits: notification delivery is decoupled from the booking transaction, keeping the "
  "core function fast and available regardless of the external email service.")
p("The design was expressed in six views — context, component, deployment, class, data "
  "flow and overall architecture — that consistently realise the same rules, and a "
  "technology stack (React, Node.js/Express, MySQL, JWT, Docker) was selected to match "
  "both the architecture and the team. The key architectural decisions — layer boundaries "
  "as the maintainability mechanism, the database constraint as the reliability mechanism, "
  "the middleware choke point as the security mechanism, and statelessness as the "
  "scalability mechanism — give the prototype in Assessment 3 a precise blueprint: each "
  "decision in this report corresponds to a demonstrable element of the implementation.")

doc.save(OUT)
print("Saved:", OUT)
