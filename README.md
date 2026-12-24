# CALLFIX — Full-Stack Home Services Platform

CALLFIX connects customers with trusted home service professionals, training institutions, partner teams, and an emergency home guide.

## Architecture

- **Frontend (`apps/web/Frontend`)**: Vue 3 + Vite + Vue Router
- **Backend (`apps/backend`)**: Node.js + Express + `pg` (PostgreSQL) + JWT + `bcryptjs` + `multer` (BYTEA file storage)
- **Database**: Neon PostgreSQL Free (linked project `still-glade-37656503`)

## 1. Environment Variables

### Backend (`apps/backend/.env`)
Copy `apps/backend/.env.example` to `apps/backend/.env`:
```env
PORT=5000
DATABASE_URL=postgresql://user:password@ep-example.neon.tech/neondb?sslmode=require
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@callfix.com
CORS_ORIGIN=http://localhost:5173
```
> Note: `neon init` also writes `DATABASE_URL` to the repository root `.env.local`, which `apps/backend/src/config/db.js` loads automatically if present.

### Frontend (`apps/web/Frontend/.env`)
Copy `apps/web/Frontend/.env.example` to `apps/web/Frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

## 2. Database Migrations (Neon PostgreSQL)

Apply the schema (`001_initial_schema.sql`) and seed data (`002_seed_data.sql`) to your Neon database:
```bash
cd apps/backend
npm run migrate
```

## 3. First Admin Bootstrap

Set `ADMIN_EMAIL` in `apps/backend/.env` to your administrator email before registering that account via `/signup`. Any user registering with `ADMIN_EMAIL` is automatically assigned `role = 'admin'`; all other registrations default to `role = 'user'`. Admins can also promote/demote users from the Dashboard.

## 4. Running Locally

```bash
# Terminal 1 — Backend API (port 5000)
cd apps/backend
npm install
npm run dev

# Terminal 2 — Vue Frontend (port 5173)
cd apps/web/Frontend
npm install
npm run dev
```

## 5. Testing

```bash
# Backend API tests
cd apps/backend
npm test

# Frontend production build
cd apps/web/Frontend
npm run build
```

## 6. Deployment Notes

- **Frontend (Vercel)**: Set the Vercel Root Directory to `apps/web/Frontend`, Build Command to `npm run build`, Output Directory to `dist`, and set `VITE_API_URL` to your hosted Express backend URL.
- **Backend (Render / Railway / Fly.io)**: Deploy `apps/backend` as a Node.js web service with `npm start`, set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, and `CORS_ORIGIN` (your Vercel URL), and run `npm run migrate` once against Neon.
- **OAuth Note**: Google/Facebook OAuth buttons were removed from the UI because they require external OAuth app credentials; standard email/password registration, login, and password reset are active.
