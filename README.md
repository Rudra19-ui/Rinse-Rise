# Rinse & Rise — Laundry Management System

**Rinse. Rise. Repeat.**

A full-stack laundry management platform for customers and business operators. Customers book pickups, track orders, and pay online. Admins run operations from a separate enterprise dashboard — orders, inventory, payments, support, and analytics — all backed by one Django API and database.

> **Design reference:** [Luxury Laundry Mobile App (Figma)](https://www.figma.com/design/ulehvwb0MoSn7qV88D8SQC/Luxury-Laundry-Mobile-App)

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Running the Project Locally](#running-the-project-locally)
- [Default Accounts & Seed Data](#default-accounts--seed-data)
- [Environment Variables](#environment-variables)
- [Applications](#applications)
  - [Customer App](#customer-app-frontendcustomer)
  - [Admin Panel](#admin-panel-frontendadmin)
  - [Backend API](#backend-api)
- [Authentication & Roles](#authentication--roles)
- [Order Lifecycle](#order-lifecycle)
- [API Reference](#api-reference)
- [Development Guide](#development-guide)
- [Production Build](#production-build)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Overview

| | Description |
|---|-------------|
| **What it does** | End-to-end laundry service: booking, pickup, processing, delivery, payments, and admin operations |
| **Who it's for** | Laundry businesses needing a customer-facing web app plus an internal admin panel |
| **How it's built** | Two independent React frontends sharing one Django REST API |
| **Platforms** | Web only (responsive — desktop, tablet, mobile browsers) |

### Key capabilities

**Customers can:**
- Register / log in (email, password, or OTP)
- Manage profile, addresses, and wallet
- Book laundry services with pickup scheduling
- Track orders on a live timeline
- Pay via Cash, UPI, or Razorpay
- Download invoices, leave reviews, get notifications

**Admins can:**
- View dashboard metrics and activity feed
- Manage customers, orders, pickups, and deliveries
- Configure services, coupons, and business settings
- Track inventory and send broadcast notifications
- Handle support tickets and payment refunds
- Run revenue and analytics reports

---

## Architecture

```
┌─────────────────────┐     ┌─────────────────────┐
│  Customer Web App   │     │    Admin Panel      │
│  localhost:5173     │     │  localhost:5174     │
│  frontend/customer  │     │  frontend/admin     │
└──────────┬──────────┘     └──────────┬──────────┘
           │                           │
           │    JWT (Bearer token)     │
           └───────────┬───────────────┘
                       ▼
           ┌───────────────────────┐
           │   Django REST API     │
           │   localhost:8001      │
           │   backend/            │
           └───────────┬───────────┘
                       ▼
           ┌───────────────────────┐
           │  SQLite (dev) or      │
           │  PostgreSQL (prod)    │
           └───────────────────────┘
```

- **Single source of truth:** Both frontends read/write the same database through the API.
- **No duplicated business logic:** Order status, payments, and inventory rules live in the backend only.
- **Separate sessions:** Customer tokens (`access_token`) and admin tokens (`admin_access_token`) are stored independently so both apps can run side by side.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Customer UI** | React 18, Vite 6, Tailwind CSS 4, Redux Toolkit, React Router 7 |
| **Admin UI** | React 18, Vite 6, Tailwind CSS 4, Redux Toolkit, Recharts, Lucide Icons |
| **API** | Django 6, Django REST Framework, django-filter |
| **Auth** | Simple JWT (access + refresh tokens) |
| **Database** | PostgreSQL (production) · SQLite (local default) |
| **Payments** | Razorpay, UPI, Cash, Wallet |
| **PDF Invoices** | ReportLab |
| **Push (optional)** | Firebase Cloud Messaging |
| **Maps (optional)** | Google Maps Embed API |

### Brand colors

| Token | Hex | Usage |
|-------|-----|-------|
| Primary Orange | `#FF6B35` | Buttons, accents, CTAs |
| Dark | `#1C0A00` | Text, admin sidebar |
| Secondary | `#993C1D` | Supporting accents |
| Background | `#FFF5EC` | Page backgrounds |

---

## Repository Structure

```
Luxury Laundry Mobile App/
│
├── backend/                      # Django REST API (shared)
│   ├── accounts/                 # Users, profiles, addresses, OTP, customers
│   ├── orders/                   # Orders, items, pickup/delivery schedules, tracking
│   ├── services/                 # Laundry services, cloth categories, promo codes, settings
│   ├── payments/                 # Payments, Razorpay, invoices (PDF)
│   ├── inventory/                # Stock items, transactions, low-stock alerts
│   ├── employees/                # Workers, pickup agents, delivery agents
│   ├── notifications_app/        # In-app + push notifications
│   ├── reviews/                  # Order ratings and feedback
│   ├── reports/                  # Dashboard stats and analytics
│   ├── support/                  # Customer support tickets
│   ├── rinse_rise/               # Project settings, URLs, permissions
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── customer/                 # Customer-facing web app
│   │   ├── src/
│   │   │   ├── api/              # API client & typed endpoints
│   │   │   ├── store/            # Redux slices (auth, orders, etc.)
│   │   │   └── app/components/   # Screens and UI components
│   │   ├── package.json
│   │   ├── vite.config.ts        # Dev server on port 5173
│   │   └── .env.example
│   │
│   └── admin/                    # Admin enterprise dashboard
│       ├── src/
│       │   ├── api/              # Admin API client
│       │   ├── store/            # Admin auth state
│       │   └── app/
│       │       ├── layout/       # Sidebar layout
│       │       └── pages/        # Dashboard, orders, customers, etc.
│       ├── package.json
│       ├── vite.config.ts        # Dev server on port 5174
│       └── .env
│
├── README.md
└── .gitignore
```

---

## Prerequisites

Install these before cloning:

| Tool | Version | Purpose |
|------|---------|---------|
| **Python** | 3.12+ | Backend API |
| **Node.js** | 18+ | Frontends |
| **npm** | 9+ | Package management |
| **PostgreSQL** | 14+ | Optional — SQLite works out of the box for local dev |
| **Git** | Latest | Clone the repository |

---

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd "Luxury Laundry Mobile App"
```

### 2. Set up the backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows
.\venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env        # Windows
# cp .env.example .env        # macOS / Linux

# Create database tables and seed demo data
python manage.py migrate
python manage.py seed_data
```

### 3. Set up the customer frontend

```bash
cd ../frontend/customer
npm install
copy .env.example .env        # Windows
# cp .env.example .env        # macOS / Linux
```

### 4. Set up the admin panel

```bash
cd ../admin
npm install
# .env already contains VITE_API_URL=/api for local proxy
```

---

## Running the Project Locally

You need **three terminals** running at the same time:

### Terminal 1 — Backend API

```bash
cd backend
.\venv\Scripts\activate          # Windows
# source venv/bin/activate         # macOS / Linux

python manage.py runserver 8001
```

→ API available at **http://localhost:8001**

### Terminal 2 — Customer app

```bash
cd frontend/customer
npm run dev
```

→ Customer app at **http://localhost:5173**

### Terminal 3 — Admin panel

```bash
cd frontend/admin
npm run dev
```

→ Admin panel at **http://localhost:5174**

### Local proxy

Both Vite dev servers proxy API requests automatically:

| Frontend path | Proxied to |
|---------------|------------|
| `/api/*` | `http://localhost:8001/api/*` |
| `/media/*` | `http://localhost:8001/media/*` |

Set `VITE_API_URL=/api` in frontend `.env` files so requests go through the proxy (no CORS issues during development).

---

## Default Accounts & Seed Data

After running `python manage.py seed_data`, the following data is available:

### Accounts

| Role | Username / Phone | Password | Where to use |
|------|------------------|----------|--------------|
| **Admin** | `admin` | `admin123` | Admin panel → http://localhost:5174 |
| **Customer** | `demo_customer` | `demo123` | Customer app → email/password login |
| **Customer (OTP)** | Phone: `9876543210` | OTP from API* | Customer app → OTP login |
| **Pickup agent** | `pickup_agent` | *(employee)* | Backend employee record for assignment |

\* When `DEBUG=True`, the OTP is returned in the API response for testing (no real SMS).

### Seeded business data

- **5 laundry services:** Wash & Fold, Wash & Iron, Dry Cleaning, Premium Cleaning, Express Service
- **6 cloth categories:** Shirts, Pants, T-Shirts, Jeans, Dresses, Bedsheets
- **Promo code:** `RISE30` (30% off)
- **Inventory items:** Detergent, packaging, hangers, chemicals
- **Demo customer address** in Mumbai with wallet balance and loyalty points
- **Business settings:** Tax rate, fees, operating hours

Re-run seeding safely (idempotent):

```bash
python manage.py seed_data
```

---

## Environment Variables

### Backend (`backend/.env`)

Copy from `backend/.env.example` and adjust:

| Variable | Required | Description |
|----------|----------|-------------|
| `SECRET_KEY` | Yes | Django secret key — change in production |
| `DEBUG` | Yes | `True` for development, `False` in production |
| `ALLOWED_HOSTS` | Yes | Comma-separated hostnames |
| `DATABASE_URL` | Prod | PostgreSQL connection string (Railway/Heroku format) |
| `DB_ENGINE` | Dev | `sqlite` (default) or `postgresql` |
| `CORS_ALLOWED_ORIGINS` | Yes | Frontend URLs, e.g. `http://localhost:5173,http://localhost:5174` |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | No | Default: 60 |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | No | Default: 7 |
| `RAZORPAY_KEY_ID` | Payments | Razorpay test/live key |
| `RAZORPAY_KEY_SECRET` | Payments | Razorpay secret |
| `GOOGLE_MAPS_API_KEY` | Maps | Order tracking map |
| `FIREBASE_CREDENTIALS_PATH` | Push | Path to Firebase service account JSON |
| `FIREBASE_PROJECT_ID` | Push | Firebase project ID |
| `EMAIL_HOST` | Email | SMTP host for password reset |
| `EMAIL_HOST_USER` | Email | SMTP username |
| `EMAIL_HOST_PASSWORD` | Email | SMTP password |
| `FRONTEND_URL` | Email | Customer app URL for reset links |

> **Note:** If `DATABASE_URL` is not set, the backend uses SQLite (`backend/db.sqlite3`) automatically.

### Customer frontend (`frontend/customer/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base URL — use `/api` for local dev |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps for order tracking |
| `VITE_RAZORPAY_KEY_ID` | Razorpay checkout key |

### Admin frontend (`frontend/admin/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base URL — use `/api` for local dev |

---

## Applications

### Customer App (`frontend/customer`)

**URL:** http://localhost:5173

| Route | Screen | Auth required |
|-------|--------|---------------|
| `/` | Splash | No |
| `/onboarding` | Onboarding | No |
| `/login` | Login (email / OTP) | No |
| `/register` | Registration | No |
| `/forgot-password` | Password reset | No |
| `/app` | Home dashboard | Yes |
| `/app/book` | Book laundry | Yes |
| `/app/tracking/:orderId` | Live order tracking | Yes |
| `/app/order/:orderId` | Order details | Yes |
| `/app/notifications` | Notifications | Yes |
| `/app/wallet` | Wallet & loyalty | Yes |
| `/app/referral` | Referral program | Yes |
| `/app/support` | Customer support | Yes |
| `/app/profile` | Profile settings | Yes |
| `/app/addresses` | Saved addresses | Yes |

### Admin Panel (`frontend/admin`)

**URL:** http://localhost:5174 · **Login:** `admin` / `admin123`

| Route | Module |
|-------|--------|
| `/` | Dashboard — orders, revenue, activity feed |
| `/customers` | Customer list, search, block/unblock, export CSV |
| `/orders` | Order management, status updates, agent assignment |
| `/pickup` | Pickup requests and worker assignment |
| `/delivery` | Delivery tracking and completion |
| `/services` | Service catalog and pricing |
| `/inventory` | Stock management, stock in/out, alerts |
| `/notifications` | Broadcast push notifications |
| `/coupons` | Promo code CRUD |
| `/support` | Support tickets — reply, escalate, close |
| `/payments` | Payments, refunds, invoice download |
| `/reports` | Revenue charts, trends, top customers |
| `/settings` | Business info, tax, fees, operating hours |

### Backend API

**Base URL:** http://localhost:8001/api

**Django admin (optional):** http://localhost:8001/admin/

| App | Responsibility |
|-----|----------------|
| `accounts` | User registration, JWT auth, OTP, profiles, addresses |
| `orders` | Order CRUD, status workflow, pickup/delivery schedules, tracking |
| `services` | Laundry services, categories, promo codes, business settings |
| `payments` | Payment processing, Razorpay, UPI, PDF invoices, refunds |
| `inventory` | Inventory items, stock transactions, low-stock alerts |
| `employees` | Staff, pickup agents, delivery agents, GPS location |
| `notifications_app` | In-app notifications and FCM push |
| `reviews` | Post-delivery ratings |
| `reports` | Admin dashboard and analytics |
| `support` | Support ticket system |

---

## Authentication & Roles

### How JWT auth works

1. Client sends credentials to `POST /api/auth/login/` (or OTP verify).
2. Server returns `access` and `refresh` tokens.
3. Client sends `Authorization: Bearer <access_token>` on every API request.
4. When access token expires, client refreshes via `POST /api/auth/token/refresh/`.

### User roles

| Role | Value | Access |
|------|-------|--------|
| **Customer** | `customer` | Customer app, own orders/profile/payments |
| **Admin** | `admin` | Full admin API + admin panel |
| **Employee** | `employee` | Agent features (pickup/delivery — future-ready) |

Admin-only endpoints use the `IsAdminUser` permission class in `backend/rinse_rise/permissions.py`.

### Token storage

| App | localStorage keys |
|-----|-------------------|
| Customer | `access_token`, `refresh_token` |
| Admin | `admin_access_token`, `admin_refresh_token` |

---

## Order Lifecycle

Orders move through an 11-step pipeline. Admin status changes sync instantly to the customer tracking view.

```
Pending (placed)
    → Pickup Assigned
    → Picked Up
    → Washing
    → Dry Cleaning
    → Ironing
    → Quality Check
    → Ready for Delivery
    → Out for Delivery
    → Delivered

(Cancelled — available before processing starts)
```

| Status key | Display name |
|------------|--------------|
| `placed` | Pending |
| `pickup_assigned` | Pickup Assigned |
| `picked_up` | Picked Up |
| `washing` | Washing |
| `dry_cleaning` | Dry Cleaning |
| `ironing` | Ironing |
| `quality_check` | Quality Check |
| `ready_for_delivery` | Ready for Delivery |
| `out_for_delivery` | Out for Delivery |
| `delivered` | Delivered |
| `cancelled` | Cancelled |

---

## API Reference

All endpoints are prefixed with `/api`. Admin-only routes require a user with `role: admin`.

### Authentication — `/api/auth/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/register/` | Register new customer | Public |
| POST | `/login/` | JWT login | Public |
| POST | `/token/refresh/` | Refresh access token | Public |
| POST | `/logout/` | Blacklist refresh token | Auth |
| POST | `/otp/send/` | Send OTP to phone | Public |
| POST | `/otp/verify/` | Verify OTP and login | Public |
| POST | `/password/forgot/` | Request reset OTP | Public |
| POST | `/password/reset/` | Reset password with OTP | Public |
| GET/PATCH | `/profile/` | User profile | Auth |
| GET/POST | `/addresses/` | List/create addresses | Auth |
| GET/PATCH/DELETE | `/addresses/{id}/` | Address detail | Auth |
| POST | `/fcm-token/` | Save push notification token | Auth |
| GET | `/customers/` | List customers | Admin |
| GET | `/customers/export/` | Export customers CSV | Admin |
| GET | `/customers/{id}/` | Customer detail | Admin |
| POST | `/customers/{id}/block/` | Block/unblock customer | Admin |

### Orders — `/api/orders/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET/POST | `/` | List/create orders | Auth |
| GET | `/{order_number}/` | Order detail | Auth |
| POST | `/{order_number}/cancel/` | Cancel order | Auth |
| PATCH | `/{order_number}/status/` | Update status | Admin |
| POST | `/{order_number}/assign-agent/` | Assign pickup/delivery agent | Admin |
| GET | `/{order_number}/tracking/` | Tracking timeline | Auth |

**Query params (admin list):** `?status=placed&search=ORD123`

### Services — `/api/services/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/` | Active services (public) | Public |
| GET/POST | `/admin/` | Manage services | Admin |
| GET/PATCH/DELETE | `/admin/{id}/` | Service detail | Admin |
| GET | `/categories/` | Cloth categories | Public |
| GET/PATCH | `/settings/` | Business settings | Public GET / Admin PATCH |
| GET/POST | `/promo-codes/` | Promo codes | Admin |
| GET/PATCH/DELETE | `/promo-codes/{id}/` | Promo code detail | Admin |

### Payments — `/api/payments/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/` | Payment list | Auth |
| POST | `/razorpay/create/` | Create Razorpay order | Auth |
| POST | `/razorpay/verify/` | Verify Razorpay payment | Auth |
| POST | `/upi/` | Record UPI payment | Auth |
| GET | `/invoice/{order_number}/` | Download PDF invoice | Auth |
| POST | `/{payment_id}/refund/` | Process refund | Admin |

### Inventory — `/api/inventory/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET/POST | `/` | List/create items | Admin |
| GET | `/low-stock/` | Low stock alerts | Admin |
| GET | `/transactions/` | Stock history | Admin |
| GET/PATCH/DELETE | `/{id}/` | Item detail | Admin |
| POST | `/{id}/stock/` | Stock in/out/adjust | Admin |

### Employees — `/api/employees/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET/POST | `/` | List/create employees | Admin |
| GET/PATCH/DELETE | `/{id}/` | Employee detail | Admin |
| PATCH | `/{id}/location/` | Update agent GPS | Auth |

**Query params:** `?type=pickup_agent` or `?type=delivery_agent`

### Notifications — `/api/notifications/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/` | User notifications | Auth |
| POST | `/send/` | Send notification | Admin |
| POST | `/{id}/read/` | Mark as read | Auth |
| POST | `/read-all/` | Mark all read | Auth |

### Support — `/api/support/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET/POST | `/tickets/` | List/create tickets | Auth |
| GET/PATCH | `/tickets/{ticket_number}/` | Ticket detail | Auth |
| POST | `/tickets/{ticket_number}/reply/` | Add reply | Auth |
| POST | `/tickets/{ticket_number}/escalate/` | Escalate ticket | Admin |
| POST | `/tickets/{ticket_number}/close/` | Close ticket | Admin |

### Reports — `/api/reports/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/dashboard/` | Dashboard stats + activity | Admin |
| GET | `/analytics/` | Charts data, top customers | Admin |
| GET | `/daily/` | Daily report | Admin |
| GET | `/weekly/` | Weekly report | Admin |
| GET | `/monthly/` | Monthly report | Admin |
| GET | `/revenue/?days=30` | Revenue breakdown | Admin |

### Reviews — `/api/reviews/`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET/POST | `/` | List/create reviews | Auth |

---

## Development Guide

### Useful backend commands

```bash
cd backend
.\venv\Scripts\activate

python manage.py check              # Validate project config
python manage.py makemigrations     # Create new migrations
python manage.py migrate            # Apply migrations
python manage.py seed_data          # Load demo data
python manage.py createsuperuser    # Django admin superuser
python manage.py runserver 8001     # Start dev server
```

### Useful frontend commands

```bash
# Customer app
cd frontend/customer
npm run dev       # Dev server (5173)
npm run build     # Production build
npm run preview   # Preview production build

# Admin panel
cd frontend/admin
npm run dev       # Dev server (5174)
npm run build     # Production build
```

### Adding a new API endpoint

1. Add model changes in the relevant `backend/<app>/models.py`
2. Run `makemigrations` and `migrate`
3. Add serializer in `serializers.py`
4. Add view in `views.py`
5. Register URL in `urls.py`
6. Call from `frontend/customer/src/api/client.ts` or `frontend/admin/src/api/client.ts`

### CORS for production

Add all deployed frontend URLs to `CORS_ALLOWED_ORIGINS` in backend `.env`:

```
CORS_ALLOWED_ORIGINS=https://your-customer-app.com,https://admin.your-domain.com
```

---

## Production Build

### Backend

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
gunicorn rinse_rise.wsgi --bind 0.0.0.0:8001
```

### Customer frontend

```bash
cd frontend/customer
# Set VITE_API_URL=https://your-api-domain.com/api in .env before build
npm install
npm run build
# Serve the dist/ folder with nginx, Vercel, Netlify, or `npx serve dist -s`
```

### Admin frontend

```bash
cd frontend/admin
# Set VITE_API_URL=https://your-api-domain.com/api in .env before build
npm install
npm run build
# Deploy dist/ to a separate domain or subdomain
```

> **Important:** `VITE_*` variables are baked in at build time. Set the correct API URL before running `npm run build`.

---

## Deployment

### Railway (recommended layout)

Deploy as **three separate services** from the same repository:

| Service | Root directory | Build | Start |
|---------|----------------|-------|-------|
| API | `backend/` | `pip install -r requirements.txt` | `python manage.py migrate && gunicorn rinse_rise.wsgi` |
| Customer | `frontend/customer/` | `npm install && npm run build` | `npx serve dist -s -l $PORT` |
| Admin | `frontend/admin/` | `npm install && npm run build` | `npx serve dist -s -l $PORT` |

**Backend checklist:**
- Set `DATABASE_URL` (add Railway PostgreSQL plugin)
- Set `DEBUG=False` and a strong `SECRET_KEY`
- Set `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`
- Configure Razorpay, email, and optional Firebase keys

**Frontend checklist:**
- Set `VITE_API_URL` to your deployed API URL + `/api` before build
- Redeploy frontends whenever the API URL changes

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| **API returns 401** | Check token in localStorage; try logging in again |
| **CORS errors in browser** | Use `VITE_API_URL=/api` locally; add frontend URL to `CORS_ALLOWED_ORIGINS` in prod |
| **Admin login says "Access denied"** | User must have `role: admin`. Use seeded `admin` / `admin123` |
| **OTP not received** | In `DEBUG=True`, OTP is in the API response body (no SMS in dev) |
| **Razorpay fails** | Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in backend `.env` |
| **Port already in use** | Change port: `runserver 8002` or edit `vite.config.ts` |
| **Migration errors** | Run `python manage.py migrate` from `backend/` with venv active |
| **Empty dashboard** | Run `python manage.py seed_data` to populate demo data |
| **Customer can't see order updates** | Status changes are instant via shared DB — refresh tracking page |

---

## What is NOT committed to Git

The following are excluded via `.gitignore` and must be created locally:

- `backend/venv/` — Python virtual environment
- `backend/.env` — Secret keys and credentials
- `backend/db.sqlite3` — Local database file
- `backend/media/` — Uploaded files
- `frontend/customer/node_modules/` and `frontend/admin/node_modules/`
- `frontend/customer/dist/` and `frontend/admin/dist/`
- `frontend/customer/.env` and `frontend/admin/.env`

**Never commit `.env` files, API keys, or database files.**

---

## License

MIT — See [ATTRIBUTIONS.md](ATTRIBUTIONS.md) for third-party credits.

---

## Quick Reference Card

```
┌──────────────────────────────────────────────────────────────┐
│  RINSE & RISE — LOCAL DEVELOPMENT                            │
├──────────────────────────────────────────────────────────────┤
│  Backend API     →  http://localhost:8001                    │
│  Customer App    →  http://localhost:5173                    │
│  Admin Panel     →  http://localhost:5174                    │
├──────────────────────────────────────────────────────────────┤
│  Admin login     →  admin / admin123                         │
│  Customer login  →  demo_customer / demo123                  │
│  OTP customer    →  phone 9876543210 (OTP in API if DEBUG)   │
├──────────────────────────────────────────────────────────────┤
│  Setup once:                                                 │
│    backend:  migrate + seed_data                             │
│    frontends: npm install                                    │
└──────────────────────────────────────────────────────────────┘
```
