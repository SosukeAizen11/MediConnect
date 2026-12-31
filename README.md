# MediConnect

MediConnect is a full-stack healthcare platform connecting **patients**, **doctors**, and **clinic administrators** in one calm, organized workspace. It handles scheduled appointments, walk-in virtual token queues with a live waiting-room TV display, medical report uploads, PDF prescriptions, AI-assisted report summaries, a voice receptionist, a doctor-authored health feed, and Razorpay consultation billing.

---

## Key Features

### Implemented & Live
- **Role-Based Authentication:** JWT-based registration and sign-in for `PATIENT`, `DOCTOR`, and `ADMIN` accounts.
- **Clinic Approval Workflow:** Doctors register clinics; administrators approve or manage clinics and users before doctors gain access to clinical queues and publishing tools.
- **Scheduled Appointments:** Doctors configure weekly availability and leave dates; patients browse approved clinics, inspect open slots, and book consultations.
- **Smart Virtual Token Queue & TV Display:** Patients join walk-in clinic queues remotely and track their position. Public lobby display screens (`/display/:clinicId`) stay synchronized in real time via Socket.IO.
- **Consultations & Digital Prescriptions:** Doctors complete appointment or token consultations, record diagnoses and notes, and generate downloadable PDF prescriptions (PDFKit + Cloudinary).
- **Medical Records & Live AI Report Analysis:** Patients upload PDF/JPG/PNG reports (up to 10 MB) to Cloudinary and view past consultation history. Live AI report summaries run inside **Medical Records** via `POST /api/v1/ai-insights/analyze-report/:reportId` (Groq + PDF parsing / Tesseract OCR). *(Informational only — not a medical diagnosis.)*
- **AI Voice Receptionist:** Interactive voice booking assistant modal combining browser speech-to-text (Deepgram WebSocket), Groq intent handling, and optional ElevenLabs TTS playback.
- **Doctor Health Feed:** Approved doctors publish preventive care posts with images; patients can read, like, and comment.
- **Billing & Payments:** Invoice lookup and Razorpay Checkout flow with idempotent payment initiation and HMAC-SHA256 signature verification.

### Preview / Placeholder UI (Not Yet Backed by Live APIs)
- **`/patient/notifications`:** Displays representative session-only sample notifications (durable notification delivery is planned in the engineering roadmap).
- **`/patient/ai-insights`:** Standalone simulated preview screen that does not upload files; use **`/patient/records`** for live AI report analysis.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend (`client/`)** | React 18, Vite 5, React Router v7, Tailwind CSS v4, Axios, Socket.IO Client, Framer Motion, Lenis, Lucide React, Day.js |
| **Backend (`server/`)** | Node.js (ESM), Express 4, MongoDB & Mongoose 9, Socket.IO, JWT (`jsonwebtoken`), `bcryptjs` |
| **Storage & Documents** | Cloudinary, Multer, `multer-storage-cloudinary`, PDFKit, `pdf-parse`, Tesseract.js |
| **AI & Voice** | Groq SDK (`llama-3.1-8b-instant`), ElevenLabs TTS (optional), Deepgram WebSocket STT (client) |
| **Payments** | Razorpay SDK & Checkout |
| **Tooling** | `concurrently`, `nodemon`, Node built-in test runner (`node:test`) |

---

## Project Structure

```text
MediConnect/
├── package.json                        # Root scripts (install:all, start, server, client)
├── .env.example                        # Server & client environment variable reference
├── MediConnect_Engineering_Roadmap.md  # Current roadmap & phase status
├── client/                             # Vite + React frontend
│   ├── vercel.json
│   └── src/
│       ├── api/                        # 16 Axios domain API clients
│       ├── assets/                     # Bundled static assets (e.g. hero editorial photo)
│       ├── components/
│       │   ├── landing/                # Calm clinical landing page sections & motion config
│       │   ├── patient/                # Shared patient portal UI primitives
│       │   ├── AIReceptionistModal.jsx
│       │   ├── ApprovedDoctorRoute.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/AuthContext.jsx
│       ├── hooks/                      # useAuth.js, useSmoothScroll.js
│       ├── layouts/                    # MainLayout, PatientLayout, DoctorLayout, AdminLayout
│       ├── pages/
│       │   ├── LandingPage.jsx
│       │   ├── auth/                   # Login, Register
│       │   ├── public/                 # TokenDisplay (live Socket.IO lobby TV screen)
│       │   ├── common/                 # ReportViewer
│       │   ├── dashboards/             # AdminDashboard, DoctorDashboard, PatientDashboard
│       │   ├── patient/                # 11 patient portal pages
│       │   ├── doctor/                 # 14 doctor portal pages
│       │   └── admin/                  # AllClinics, ClinicApprovals, Users
│       ├── routes/AppRoutes.jsx
│       └── utils/deepgram.js
└── server/                             # Node.js + Express modular monolith backend
    ├── server.js                       # HTTP server, MongoDB connection & Socket.IO bootstrap
    ├── tests/
    │   ├── ai-contract-smoke.test.js   # AI boundary & middleware smoke tests (node:test)
    │   └── payment-reliability.test.js # Payment idempotency & verification unit tests
    └── src/
        ├── app.js                      # Express app & 18 /api/v1 route mounts
        ├── socket.js                   # Socket.IO clinic room handlers
        ├── config/                     # env.js, db.js, cloudinary.js
        ├── controllers/                # admin, clinic, doctor controllers
        ├── routes/                     # admin, clinic, doctor, health routes
        ├── middleware/                 # role, admin, approvedClinic, upload, reportUpload, errors
        ├── modules/                    # 12 domain modules:
        │   ├── ai/                     # AIInsight model, Groq/ElevenLabs clients, insights & receptionist routes
        │   ├── auth/                   # Registration, login & JWT protect middleware
        │   ├── billing/                # Invoices
        │   ├── clinic/                 # Clinic model & service
        │   ├── clinical/               # Consultations
        │   ├── identity/               # User & Doctor models/services
        │   ├── patient/                # Patient profile & dashboard stats
        │   ├── payments/               # Razorpay gateway & payment reliability
        │   ├── posts/                  # Doctor health feed posts, likes & comments
        │   ├── queue/                  # Walk-in token queue & Socket.IO updates
        │   ├── reports/                # Medical report uploads & management
        │   └── scheduling/             # Appointments, availability, leaves & slot generator
        ├── scripts/                    # Standalone audit & migration scripts
        └── utils/                      # generatePrescription.js (PDFKit), logger.js
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (required for built-in `node:test` and modern ESM support)
- **MongoDB** (local instance or MongoDB Atlas)
- External service accounts as needed for full features: **Cloudinary**, **Groq**, **Razorpay** (optional: **ElevenLabs**, **Deepgram**)

### 1. Install Dependencies
From the repository root:
```bash
npm run install:all
```

### 2. Configure Environment Variables
MediConnect uses **separate** `.env` files for `server/` and `client/`. Refer to [`.env.example`](./.env.example) for every variable and note:

- **`server/.env`** — copy the **Server** section from `.env.example` (`PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `GROQ_API_KEY`, optional `ELEVENLABS_API_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).
- **`client/.env`** — copy the **Client** section from `.env.example`:
  ```env
  VITE_API_URL=http://localhost:5000/api/v1
  VITE_RAZORPAY_KEY_ID=
  VITE_DEEPGRAM_API_KEY=
  ```

> **Security note:** `VITE_*` variables are embedded into the browser bundle. Only put the public Razorpay Key ID in `VITE_RAZORPAY_KEY_ID`, and use a restricted key if enabling `VITE_DEEPGRAM_API_KEY`. Always replace `JWT_SECRET` with a strong random value outside local development.

### 3. Run Locally
Start both the backend (port `5000`) and Vite frontend together from the repository root:
```bash
npm start
```

Or run them separately:
```bash
npm run server   # runs `cd server && npm run dev` (nodemon)
npm run client   # runs `cd client && npm run dev` (Vite)
```

Verify the backend health endpoint:
```text
GET http://localhost:5000/api/v1/health
```

---

## Available Scripts

| Scope | Command | Description |
|---|---|---|
| **Root** | `npm run install:all` | Installs root, `client/`, and `server/` dependencies |
| **Root** | `npm start` | Runs backend and frontend concurrently |
| **Root** | `npm run server` | Starts backend in dev mode (`nodemon`) |
| **Root** | `npm run client` | Starts Vite dev server |
| **Client** | `npm run build` | Builds production bundle into `client/dist/` |
| **Client** | `npm run preview` | Serves the production build locally |
| **Client** | `npm run lint` | Runs ESLint *(requires adding an `.eslintrc*` config file first)* |
| **Server** | `npm start` | Starts backend with `node server.js` |
| **Server** | `npm run dev` | Starts backend with `nodemon server.js` |

---

## Frontend Routes

| Access | Routes |
|---|---|
| **Public** | `/`, `/login`, `/register`, `/display/:clinicId`, `/report-viewer` |
| **Patient** | `/patient/dashboard`, `/patient/clinics`, `/patient/clinics/:clinicId`, `/patient/book/:clinicId/:doctorId`, `/patient/appointments`, `/patient/join-token/:clinicId`, `/patient/token`, `/patient/records`, `/patient/ai-insights` *(preview)*, `/patient/feed`, `/patient/notifications` *(preview)*, `/patient/profile` |
| **Doctor (any)** | `/doctor/dashboard`, `/doctor/register-clinic`, `/doctor/profile` |
| **Doctor (approved clinic)** | `/doctor/queue`, `/doctor/token-queue`, `/doctor/appointments`, `/doctor/availability`, `/doctor/consult/:appointmentId`, `/doctor/appointment-consult/:appointmentId`, `/doctor/token-consult/:tokenId`, `/doctor/prescription/:appointmentId`, `/doctor/patients`, `/doctor/create-post`, `/doctor/posts` |
| **Admin** | `/admin/dashboard`, `/admin/approvals`, `/admin/clinics`, `/admin/users` |

---

## REST API Overview (`/api/v1`)

All endpoints below are mounted under `/api/v1` in `server/src/app.js`.

| Base Path | Responsibility & Key Roles |
|---|---|
| `/health` | Service health check (public) |
| `/auth` | `POST /register`, `POST /login` (public) |
| `/clinics` | Browse approved clinics (public), register clinic (doctor), approve (admin) |
| `/doctors` | Public clinic doctor lookup; doctor profile, patients & dashboard |
| `/appointments` | Book & list patient visits; doctor list, status updates, consult & details |
| `/tokens` | Join queue, track active token (patient); call next & complete (doctor) |
| `/patient` | `GET`/`PUT /profile`, `GET /dashboard` (patient) |
| `/posts` | Read feed, like & comment (auth); create, edit & delete posts (approved doctor) |
| `/admin` | Manage clinics, pending approvals, users & analytics (admin) |
| `/availability` | Doctor weekly availability CRUD (doctor) |
| `/slots` | Public available slot lookup by `doctorId` and `date` |
| `/leaves` | Doctor leave date management (doctor) |
| `/reports` | Upload, list & delete patient reports; doctor read access per patient |
| `/ai-insights` | `POST /analyze-report/:reportId` (patient — Groq/OCR analysis) |
| `/ai-receptionist` | `POST /chat` (authenticated — Groq + optional ElevenLabs audio) |
| `/consultations` | `GET /patient` consultation history across appointment & token visits |
| `/invoices` | `GET /my` patient invoices |
| `/payments` | `POST /` (initiate with `Idempotency-Key`), `POST /verify` (patient) |

### Socket.IO Events
- **Client → Server:** `join:clinic` (`clinicId`), `leave:clinic` (`clinicId`)
- **Server → Client (room `clinic:<clinicId>`):** `token:update` with `{ currentToken, waitingTokens }`

---

## Testing & Maintenance Scripts

### Server Tests
Tests use Node's built-in `node:test` runner (no extra test framework required):
```bash
cd server
node --test tests/*.test.js
```
- `tests/ai-contract-smoke.test.js` — AI module facade boundary and route middleware checks.
- `tests/payment-reliability.test.js` — Mocked unit tests for payment verification idempotency, signature validation, and retry guards.

### Maintenance Scripts (`server/src/scripts/`)
Standalone scripts for clinical/doctor identity audits and backfills:
`auditClinicalData.js`, `auditDoctorIdentity.js`, `backfillConsultations.js`, `migrateDoctorIdentity.js`, `verifyMigration.js`.

---

## Current Engineering Notes

See [`MediConnect_Engineering_Roadmap.md`](./MediConnect_Engineering_Roadmap.md) for the active phase plan. Key items to be aware of before deploying to production:
- CORS is currently open (`cors()` / Socket.IO `origin: '*'`).
- `server/src/modules/ai/infrastructure/geminiClient.js` is an unused legacy adapter; active AI calls use Groq.
- `client/` does not yet include an `.eslintrc*` configuration file.
- Concurrency guards for booking/token allocation, strict RBAC/public payload scrubbing, durable background notifications, caching/rate limiting, CI, and containerization are tracked in the roadmap.
