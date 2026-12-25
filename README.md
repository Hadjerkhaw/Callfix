<div align="center">

# CALLFIX — Votre solution en un appel

**A full-stack home services platform connecting clients with trusted professionals, partner teams, training institutions, and an emergency home guide.**

[![Live Frontend](https://img.shields.io/badge/Live%20App-callfix--wk8t--six.vercel.app-0e4c73?style=for-the-badge&logo=vercel&logoColor=white)](https://callfix-wk8t-six.vercel.app/)
[![Live API](https://img.shields.io/badge/API%20Health-Online-16a34a?style=for-the-badge&logo=express&logoColor=white)](https://callfix-backend.vercel.app/api/health)
[![Database](https://img.shields.io/badge/Database-Neon%20PostgreSQL-00e599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech)
[![Frontend](https://img.shields.io/badge/Frontend-Vue%203%20%2B%20Vite-42b883?style=for-the-badge&logo=vue.js&logoColor=white)](https://vuejs.org/)

[Live Website](https://callfix-wk8t-six.vercel.app/) • [API Health Check](https://callfix-backend.vercel.app/api/health) • [Report an Issue](https://github.com/Hadjerkhaw/Callfix/issues)

</div>

---

## Overview

**CALLFIX** simplifies finding and managing home, personal, and family services. Built with **Vue 3**, **Express.js**, and **Neon PostgreSQL**, the platform supports public service discovery, community emergency guides, candidate applications with private CV storage, and a role-protected Admin Dashboard.

## Key Features

### Public & Client Experience
- **Home (`/home`)**: Hero showcase, service categories (*Maison*, *Personnel*, *Famille*), trust guarantees, and live client reviews with authenticated review submission and deletion.
- **Services Catalog (`/services`)**: Dynamic service cards fetched from PostgreSQL with category filters, real-time search, image uploads, and owner/admin CRUD.
- **Careers & Partners (`/`)**:
  - Job application form with private CV upload (`PDF`, `DOC`, `DOCX`, or image stored securely in PostgreSQL `BYTEA`).
  - **Partner Teams** carousel with expandable service/role/contact details and creation modal.
  - **Training Institutions** directory with modal details.
- **Emergency Home Guide (`/guide`)**: Step-by-step emergency procedures (gas leaks, power outages, water leaks, storms), community tip submission (`pending`), and admin moderation.
- **About (`/about`)**: Clean responsive presentation of CallFix's mission, story, and values.

### Authentication & Profile
- JWT-based authentication (`bcryptjs` password hashing + `jsonwebtoken`).
- Registration, login, logout, persistent sessions, password reset flow, and profile management (`/profile`).
- Role-based access control (`user` and `admin`) enforced on every protected Express endpoint.

### Admin Dashboard (`/dashboard` & `/dashboard/formulaire`)
- Live PostgreSQL statistics: registered users, admins, workers, clients, services, applications, reviews, pending/approved tips, partner teams, and institutions.
- Tabbed management interface with confirmation modals:
  - **Users**: search, role promotion/demotion (`user` ↔ `admin`), and account deletion.
  - **Services**: catalog overview and moderation.
  - **Reviews**: approve, reject, or delete client reviews.
  - **Emergency Tips**: approve, reject, or delete community submissions.
  - **Partners & Institutions**: manage partner teams and add/remove training schools.
  - **Candidate Applications (`/dashboard/formulaire`)**: search, status filtering, pagination, detail modal, private CV download, and accept/reject/delete actions.

---

## Architecture & Tech Stack

| Layer | Technology | Location |
| :--- | :--- | :--- |
| **Frontend** | Vue 3, Vite, Vue Router, Lucide Icons | [`apps/web/Frontend`](apps/web/Frontend) |
| **Backend API** | Node.js, Express, JWT, `bcryptjs`, `multer`, `helmet`, `express-rate-limit` | [`apps/backend`](apps/backend) |
| **Database** | Neon Serverless PostgreSQL (`pg`) | [`apps/backend/migrations`](apps/backend/migrations) |
| **File Storage** | PostgreSQL `BYTEA` (`files` table: `public-images` & `private-cvs`) | [`apps/backend/src/controllers/fileController.js`](apps/backend/src/controllers/fileController.js) |
| **Hosting** | Vercel (Frontend + Express Serverless API) | [`apps/backend/vercel.json`](apps/backend/vercel.json) |

---

## Database Schema

Migrations are located in [`apps/backend/migrations`](apps/backend/migrations):
- `users` — accounts, hashed passwords, roles (`user` | `admin`), password reset tokens
- `files` — binary storage (`BYTEA`) for public images and private CVs
- `services` — service listings across `Maison`, `Personnel`, and `Famille`
- `partner_teams` — partner teams, offered services, roles, and contacts
- `training_institutions` — certified partner schools and specialties
- `candidate_applications` — job applications linked to private CV files and review status
- `reviews` — client ratings (`1–5`) and comments with moderation status
- `emergency_tips` — emergency guides, steps, materials, warnings, and moderation status

---

## API Endpoints

| Group | Endpoints | Access |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` | Public (rate-limited) |
| **Profile** | `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/password` | Authenticated |
| **Files** | `GET /api/files/public/:id`, `POST /api/files/public-image`, `POST /api/files/cv`, `GET /api/files/cv/:id` | Public read for images; Auth + Owner/Admin for CVs |
| **Services** | `GET /api/services`, `POST /api/services`, `PUT /api/services/:id`, `DELETE /api/services/:id` | Public read; Owner/Admin write |
| **Partners** | `GET/POST/DELETE /api/partners/teams`, `GET/POST/DELETE /api/partners/institutions` | Public read; Auth/Admin write |
| **Applications** | `POST /api/applications`, `GET /api/applications`, `PATCH /api/applications/:id/status`, `DELETE /api/applications/:id` | Public submit; Owner/Admin read; Admin moderate |
| **Reviews** | `GET/POST /api/reviews`, `PATCH /api/reviews/:id/status`, `DELETE /api/reviews/:id` | Public read; Auth create; Owner/Admin delete |
| **Guide Tips** | `GET/POST /api/tips`, `PUT/DELETE /api/tips/:id` | Public read/submit; Admin moderate |
| **Admin** | `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/users/:id` | Admin only |

---

## Local Development

### 1. Environment Variables

**Backend (`apps/backend/.env`)** — copy from [`apps/backend/.env.example`](apps/backend/.env.example):
```env
PORT=5000
DATABASE_URL=postgresql://user:password@ep-example.neon.tech/neondb?sslmode=require
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@callfix.com
CORS_ORIGIN=http://localhost:5173
```

**Frontend (`apps/web/Frontend/.env`)** — copy from [`apps/web/Frontend/.env.example`](apps/web/Frontend/.env.example):
```env
VITE_API_URL=http://localhost:5000
```

### 2. Run Migrations & Start Servers

```bash
# 1. Install backend dependencies & apply Neon migrations
cd apps/backend
npm install
npm run migrate
npm run dev

# 2. In a second terminal, install frontend dependencies & start Vite
cd apps/web/Frontend
npm install
npm run dev
```

### 3. Tests & Production Build

```bash
# Backend integration tests
cd apps/backend
npm test

# Frontend production build
cd apps/web/Frontend
npm run build
```

---

## Deployment

- **Frontend (Vercel)**: Root Directory `apps/web/Frontend`, Build Command `npm run build`, Output Directory `dist`, Environment Variable `VITE_API_URL`.
- **Backend (Vercel Serverless)**: Root Directory `apps/backend`, Framework `express`, Environment Variables `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `CORS_ORIGIN`.
