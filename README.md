# 🏥 MediBook — Clinic Management Platform

![Live Deployment](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

**Live Demo:** [https://medibookapp.tech](https://medibookapp.tech)

MediBook is a comprehensive, production-ready full-stack Clinic Management System designed to streamline healthcare operations. It provides dedicated, role-based dashboards for Patients, Doctors, and Clinic Administrators to manage appointments, schedules, and analytics seamlessly.

---

## ✨ Key Features

- **🔒 Secure Authentication:** JWT-based authentication with bcrypt password hashing.
- **👥 Role-Based Access Control (RBAC):** Distinct interfaces and permissions for Patients, Doctors, and Admins.
- **📅 Appointment Scheduling:** Real-time booking and queue management system.
- **✉️ Asynchronous Notifications:** Integrated email notification system (via Nodemailer & Mailhog).
- **📊 Admin Analytics:** Real-time metrics for completed appointments and revenue tracking.
- **🛡️ High Security:** Nginx reverse proxy with automated Let's Encrypt SSL/HTTPS encryption.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** Next.js 13+ (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **Icons:** Lucide React

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL 8.0
- **ORM:** Sequelize

### DevOps & Cloud Infrastructure
- **Containerization:** Docker & Docker Compose
- **CI/CD Pipeline:** GitHub Actions
- **Registry:** GitHub Container Registry (GHCR)
- **Web Server:** Nginx
- **Hosting:** Oracle Cloud Infrastructure (OCI)
- **Domain & DNS:** Custom `.tech` domain with A-Records and TXT verification

---

## 🏗️ Architecture & Deployment

This project utilizes a modern cloud-native architecture. 
1. **GitHub Actions** automatically builds and tags Docker images for the Next.js Frontend and Node.js Backend on every push to the `main` branch.
2. The images are securely pushed to **GHCR**.
3. The pipeline securely SSHs into the **Oracle Cloud** Linux server, pulls the latest images, and orchestrates them via `docker-compose`.
4. An **Nginx** container acts as a reverse proxy, handling Port 80/443 traffic and terminating **SSL** via Certbot.

---

## 🚀 Running Locally (Development)

To run the entire stack locally, ensure you have [Docker Desktop](https://www.docker.com/) installed.

1. Clone the repository:
   ```bash
   git clone https://github.com/udaraDev/Medibook.git
   cd Medibook
   ```

2. Start the development environment using Docker Compose:
   ```bash
   cd prototype
   docker-compose up --build
   ```

3. The application will be available at:
   - **Frontend:** `http://localhost:8081`
   - **Backend API:** `http://localhost:8080/api`
   - **Mailhog (Emails):** `http://localhost:8025`

---
*Built with ❤️ for Modern Healthcare Management.*
