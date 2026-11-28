# ArenaSlot — Sports Ground & Indoor Court Booking Marketplace

ArenaSlot is a full-stack sports venue booking marketplace for Pakistan connecting **Players**, **Ground Owners**, and **Hosts** through a unified React + Django REST Framework + MySQL platform.

---

## 1. Architecture Overview

- **`frontend/`**: React 18, Vite, React Router v6, TanStack Query, Axios, React Hook Form, Lucide React, Recharts, and centralized CSS design tokens extracted from the official ArenaSlot logo (`#010120` Deep Midnight Navy & `#89C601` Lime Green).
- **`backend/`**: Python 3.12, Django 5.1, Django REST Framework, SimpleJWT, `drf-spectacular` (OpenAPI/Swagger), MySQL (`PyMySQL`), `pandas`, `scikit-learn`, `statsmodels`, and an isolated `EasypaisaSandboxAdapter`.
- **Current Scope**:
  - Module 01: Player / User Marketplace
  - Module 02: Ground Owner Portal
  - Module 03: Host Operations Portal
  - **Future Admin Phase Boundary**: Admin UI pages are excluded from this phase, while all database models, approval states (`submitted`, `pending_review`, `approved`, `rejected`, `suspended`), Admin-controlled pricing boundaries (`PriceSuggestion.admin_decision`, `GroundSport.approved_price`), subscription records, payout records, and support ticket reply structures are preserved in the backend.

---

## 2. Environment Setup

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure MySQL credentials:
```env
DB_ENGINE=mysql
DB_NAME=arenaslot_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
EASYPAISA_MODE=sandbox_adapter
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

---

## 3. Running Backend & Seeding Data

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py makemigrations
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_arenaslot
.\.venv\Scripts\python.exe manage.py runserver 8000
```

### Development Accounts (Seed Data)
Password for all seeded accounts: `ArenaSlot@2026`
- **Player 1:** `player1@arenaslot.pk`
- **Player 2:** `player2@arenaslot.pk`
- **Ground Owner 1:** `owner1@arenaslot.pk`
- **Ground Owner 2:** `owner2@arenaslot.pk`
- **Host 1:** `host1@arenaslot.pk`
- **Host 2:** `host2@arenaslot.pk`

---

## 4. Running Frontend & Production Build

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Production build:
```powershell
npm.cmd run build
```

---

## 5. API Documentation & Payment Adapter Status

- OpenAPI Schema: `GET /api/schema/`
- Swagger UI: `GET /api/docs/`
- **Easypaisa Payment Integration**: Because live Easypaisa merchant credentials (`EASYPAISA_STORE_ID`, `EASYPAISA_HASH_KEY`) are not supplied in development, `EASYPAISA_MODE=sandbox_adapter` activates `EasypaisaSandboxAdapter` (`backend/apps/payments/adapters.py`). It signs and verifies sandbox transactions server-side using HMAC-SHA256 and clearly identifies simulated transactions in the UI. To enable live Easypaisa payments, set `EASYPAISA_MODE=live`, populate merchant credentials in `backend/.env`, and implement the Easypaisa Status Inquiry HTTP call inside `EasypaisaProductionAdapter.verify()`.

---

## 6. Testing

Run backend automated tests (including concurrency/double-booking, authorization, payment idempotency, review eligibility, and AI fallback checks):
```powershell
cd backend
$env:DB_ENGINE="sqlite"
.\.venv\Scripts\pytest.exe -v
```

---

## 7. SRS Requirements Traceability Checklist

| SRS ID | Requirement Summary | Status | Notes |
| --- | --- | --- | --- |
| `FR-ACC-01`..`06` | Registration, login, JWT auth, RBAC, profile, logout | Implemented & Tested | Admin public registration blocked |
| `FR-SRC-01`..`06` | Approved venue listing, city/area/sport/price/rating filters & detail view | Implemented & Tested | Unapproved grounds hidden |
| `FR-BKG-01`..`08` | Calendar, slot lock (`select_for_update`), summary, history, cancellation | Implemented & Tested | Configurable cancellation window (`ARENASLOT_CANCELLATION_HOURS`) |
| `FR-PAY-01`..`06` | Easypaisa payment initiation, verification, idempotency, records | Implemented (Dev Adapter) | `EasypaisaSandboxAdapter`; live merchant credentials required for prod |
| `FR-OWN-01`..`08` | Owner ground CRUD, photos, base prices, slots, bookings, earnings, deals | Implemented & Tested | Approval state enforced |
| `FR-HST-01`..`06` | Owner host assignment; Host scoped access, slots, bookings, deals, reports | Implemented & Tested | Object-level backend scoping |
| `FR-REV-01`..`05` | Post-completion ratings/reviews, follow/unfollow, followed deals feed | Implemented & Tested | `FR-REV-06` Admin moderation deferred |
| `FR-ADM-01`..`10` | Admin portal & moderation | Deferred to Admin Phase | `FR-ADM-09` Owner support submission implemented; Admin UI deferred |
| `FR-SUB-01`..`07` | PKR 800 / 1,200 / 1,500 monthly plans, revenue share & payouts | Implemented & Tested | Configurable commission rate (`ARENASLOT_PLATFORM_COMMISSION_RATE`) |
| `FR-REC-01`..`05` | ML TF-IDF recommendation + cold-start fallback | Implemented & Tested | Honest cold-start notice |
| `FR-AI-01`..`06` | `statsmodels` demand forecast + historical average fallback | Implemented & Tested | Distinguishes observed vs predicted |
| `FR-PRC-01`..`06` | AI price suggestion queued for Admin approval | Implemented & Tested | Owners cannot self-approve live overrides |
| `FR-RPT-01`..`06` | Scoped analytics, busy/less busy slots, Recharts visualizations | Implemented & Tested | Owner & Host scoped separately |
