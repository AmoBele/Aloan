# Aloan (Not Alone Finance) — System Overview & Documentation

**Aloan (Not Alone Finance)** is a student micro-lending web platform built for university and TVET students in South Africa (based in Thohoyandou, Limpopo). It connects a React + Vite frontend hosted on Netlify with a Python Flask API hosted on Render, backed by Firebase Firestore and automated email notifications.

---

## 1. The Problem We Are Solving

1. **Short-term student cash-flow gaps**
   University and TVET students regularly face urgent academic and living expenses—textbooks and study supplies, daily taxi/transport fares, accommodation deposits, and unexpected emergencies—while waiting on NSFAS/bursary allowances or family support.
2. **Barriers with traditional lenders**
   Conventional banks and credit providers require formal credit history, long approval turnaround times, and complex paperwork that exclude students who only need small, short-term amounts (**R50 – R5,000** for **1 – 30 days**).
3. **Manual, error-prone loan administration**
   Managing student loan applications manually over WhatsApp messages and spreadsheets leads to lost ID/registration documents, slow verification, unclear repayment dates, and students constantly asking for status updates.

---

## 2. What Our Website Solves

- **Instant Cost Transparency**: Students use the interactive calculator on the homepage (`R50`–`R5,000`, `1`–`30` days) to see their exact **35% flat interest** repayment amount in **Rands (`R`)** before applying.
- **Structured Online Application**: A 3-step guided application collects personal details, residential info (Home or University Residence), emergency contact, banking details, and all 4 required verification documents in one place.
- **Self-Service Status Tracking**: Every application generates a unique Loan ID (`ALN-YYYY-XXXX`) so students can check their status (`Pending`, `Approved`, `Rejected`) anytime on the **Track Loan** page.
- **Automated Notifications**: Students automatically receive confirmation, approval, rejection, payment reminder, and payment receipt emails, while the admin receives instant `[NEW APPLICATION]` email alerts.
- **Centralized Admin Operations**: Staff can review applications, inspect uploaded verification documents, approve/reject loans, track repayments and overdue accounts, record payments, and export PDF reports from one portal.

---

## 3. System Architecture & How It Works

```mermaid
flowchart LR
    S["Student / Admin Browser"] -->|"React + Vite SPA"| N["Netlify Frontend (aloan2026.netlify.app)"]
    N -->|"HTTPS JSON REST API"| R["Render Flask Backend (aloan-jm0f.onrender.com)"]
    R -->|"Read/Write loans & payments"| F["Firebase Firestore (aloan-db)"]
    R -->|"Send HTML Emails"| W["Google Apps Script Webhook / SMTP"]
```

### A. Frontend (`Aloan/`) — React + Vite on Netlify
- **Entry & Routing**: [index.html](Aloan/index.html), [src/main.jsx](Aloan/src/main.jsx), and [src/App.jsx](Aloan/src/App.jsx) (with `netlify.toml` and `public/_redirects` for SPA routing, plus `.html` route aliases).
- **Shared Layout & Data**: [src/components/Layout.jsx](Aloan/src/components/Layout.jsx), [src/components/PageHeader.jsx](Aloan/src/components/PageHeader.jsx), [src/config/api.js](Aloan/src/config/api.js), and [src/data/siteData.js](Aloan/src/data/siteData.js).
- **[HomePage.jsx](Aloan/src/pages/HomePage.jsx)**: Landing page with hero slider, loan calculator (`R50`–`R5,000`, `1`–`30` days, `35%` interest), loan categories (**Study Essentials**, **Transport**, **Accommodation**, **Emergency Relief**), 4-step process, Aloan team grid, FAQs, student testimonials, and contact details.
- **[ApplyLoanPage.jsx](Aloan/src/pages/ApplyLoanPage.jsx)**: 3-step application form with GPS/location capture, accommodation details, live 35% Rands slider, drag-and-drop Base64 document uploads, and `POST /api/loans/apply`.
- **[TrackLoanPage.jsx](Aloan/src/pages/TrackLoanPage.jsx)**: Students enter their `ALN-YYYY-XXXX` Loan ID to fetch live status from `GET /api/loans/track/<loan_id>`.
- **[PolicyPage.jsx](Aloan/src/pages/PolicyPage.jsx)**, **[AboutPage.jsx](Aloan/src/pages/AboutPage.jsx)**, **[TeamPage.jsx](Aloan/src/pages/TeamPage.jsx)**, **[ServicesPage.jsx](Aloan/src/pages/ServicesPage.jsx)**, **[FaqPage.jsx](Aloan/src/pages/FaqPage.jsx)**, **[ContactPage.jsx](Aloan/src/pages/ContactPage.jsx)**.
- **[LoginPage.jsx](Aloan/src/pages/LoginPage.jsx)** & **[AdminPage.jsx](Aloan/src/pages/AdminPage.jsx)**: Token-authenticated staff portal (`POST /api/loans/admin/login`) with browser back/forward session protection and **Safe Demo Mode** (`/admin?demo=true` using synthetic sample data).

### B. Backend (`backend/`) — Hosted on Render
- **[app.py](backend/app.py)**: Initializes Flask, loads [config.py](backend/config.py), connects to Firebase via [services/db_service.py](backend/services/db_service.py), enables CORS, registers the `/api/loans` blueprint, and serves uploaded documents at `/uploads/<filename>` (protected by `@require_admin`).
- **[services/auth_service.py](backend/services/auth_service.py)**: Verifies admin credentials against `ADMIN_USERNAME` and `ADMIN_PASSWORD`, issues and validates expiring signed Bearer tokens via `itsdangerous`, and enforces `@require_admin` across admin and upload routes.
- **[routes/loans.py](backend/routes/loans.py)**:
  - `GET /` — Service health check.
  - `POST /api/loans/admin/login` & `GET /api/loans/admin/verify` — Authenticates staff and verifies active admin tokens.
  - `POST /api/loans/apply` — Validates required fields, saves Base64 document uploads to `backend/uploads/`, generates `ALN-YYYY-XXXX`, writes the application to Firestore (`loans` collection), and triggers student + admin emails.
  - `GET /api/loans/track/<loan_id>` — Public student tracking returning only non-PII status fields (`loan_id`, `status`, `loan_type`, `created_at`).
  - `GET /api/loans/all` *(admin)* — Streams all loan applications from Firestore `loans` for the Admin Portal.
  - `POST /api/loans/notify/approved` *(admin)* — Sets status to `Approved` in Firestore and emails the student.
  - `POST /api/loans/notify/rejected` *(admin)* — Sets status to `Rejected` in Firestore and emails the student.
  - `POST /api/loans/notify/reminder` *(admin)* — Sends a repayment reminder email.
  - `POST /api/loans/payments` & `GET /api/loans/payments` *(admin)* — Records and retrieves payments in Firestore (`payments` collection) and emails a payment receipt.
  - `GET /api/loans/test-email` *(admin)* — Sends a test application email to `ADMIN_EMAIL` (or `?email=...`).
- **[services/email_service.py](backend/services/email_service.py)**: Sends HTML emails asynchronously in background threads using `EMAIL_WEBHOOK_URL` (Google Apps Script, bypassing Render SMTP port restrictions), with Flask-Mail SMTP fallback when configured.

### C. Database (`Firebase Firestore`)
- **`loans` collection**: Keyed by `loan_id` (`ALN-YYYY-XXXX`), storing applicant profile, residential/emergency contact, banking info, category, amount, uploaded document URLs, `status` (`Pending`, `Approved`, `Rejected`), and `created_at`.
- **`payments` collection**: Keyed by `PAY-...`, storing payment records linked to loan IDs.

---

## 4. Key Improvements Implemented (Security, Speed & Cleanup)

1. **Eliminated Credential Exposure**:
   - Removed committed Firebase service account keys, Gmail credentials, webhook URLs, local SQLite DBs, and uploaded documents from git tracking and git history.
   - Configured [config.py](backend/config.py), [db_service.py](backend/services/db_service.py), and [email_service.py](backend/services/email_service.py) to load all secrets from environment variables (`FIREBASE_CREDENTIALS_JSON`, `FIREBASE_CREDENTIALS_PATH`, `EMAIL_WEBHOOK_URL`, `ADMIN_EMAIL`, `SECRET_KEY`, `FRONTEND_URL`).
   - Added [.gitignore](.gitignore) and [backend/.env.example](backend/.env.example) to prevent future secret leaks.
2. **Performance & React + Vite Architecture**:
   - Converted multi-megabyte hero PNGs to progressive JPEGs (`img8.jpg`, `img9.jpg`) and compressed oversized graphics, logos, and team photos (reducing asset sizes by ~85–97%).
   - Migrated the frontend to **React + Vite** (`Aloan/src/`) with shared layout components, code-split lazy loading for [AdminPage.jsx](Aloan/src/pages/AdminPage.jsx), hero image preloading, and lazy-loaded below-the-fold images.
3. **Backend Admin Auth & Safe Demo Mode**:
   - Moved admin login to server-side verification (`POST /api/loans/admin/login`) with signed expiring Bearer tokens and browser back/forward session protection.
   - Added **Safe Demo Mode** (`/admin?demo=true`) so public visitors can explore the Admin Portal using synthetic sample data without accessing real student PII.
4. **Currency & Content Consistency**:
   - Standardized currency to South African Rands (`R`) across sliders, calculators, and loan application links.
   - Removed unused template HTML/JS/CSS files and one-off setup/test Python scripts, keeping only active application code.

---

## 5. Running Locally

### Backend
```powershell
cd backend
pip install -r requirements.txt
copy .env.example .env
# Fill in FIREBASE_CREDENTIALS_PATH (or FIREBASE_CREDENTIALS_JSON), SECRET_KEY, ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_EMAIL, EMAIL_WEBHOOK_URL
python app.py
```
Runs on `http://localhost:5000`.

### Frontend (React + Vite)
```powershell
cd Aloan
npm install
npm run dev
```
Runs on `http://localhost:5173` (automatically targeting `http://localhost:5000/api/loans` locally, and `https://aloan-jm0f.onrender.com/api/loans` when deployed on Netlify). Build for production with `npm run build` (`dist/`).

---

## 6. Recommended Next Enhancements

- **Persistent Document Storage**: Replace local disk storage (`backend/uploads/`, which resets when Render restarts/redeploys) with cloud object storage such as Firebase Storage so uploaded student documents persist permanently.
- **Contact Form Email Delivery**: Wire [ContactPage.jsx](Aloan/src/pages/ContactPage.jsx) to a backend endpoint so inquiries sent from the Contact page are forwarded to `ADMIN_EMAIL`.
