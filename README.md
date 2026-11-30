# J & J Interiors

Premium studio website and content-management admin for J & J Interiors.

- **Public site** — homepage, about, services, portfolio, project detail, contact
- **Admin panel** — JWT cookie auth, dashboard, projects/images, categories, services, testimonials, enquiries, website settings
- **API** — Express + MongoDB (Mongoose), Cloudinary uploads, Helmet, CORS, rate limits

## Structure

```text
frontend/   React + Vite client
backend/    Express API
DEPLOYMENT.md
```

## Requirements

- Node.js 20 or newer
- MongoDB locally or MongoDB Atlas (`MONGODB_URI`)
- Cloudinary credentials for production image uploads

Ports: API **5050**, Vite **5174** (5000 is avoided because macOS AirPlay often binds it).

## Local setup

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm install
npm install --prefix backend
npm install --prefix frontend
npm run seed --prefix backend
npm run dev
```

- Site: http://localhost:5174
- Admin: http://localhost:5174/admin/login
- API health: http://localhost:5050/api/health
- API docs: [backend/API.md](backend/API.md)

Seed credentials come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env` (defaults in `.env.example`). Change them before production.

## Production

Full checklist: **[DEPLOYMENT.md](DEPLOYMENT.md)**

Quick path (API serves the built SPA):

```bash
# configure backend/.env for production (Atlas, CLIENT_URL, JWT_SECRET, Cloudinary)
npm run build
NODE_ENV=production npm start
```

```bash
# optional API smoke checks against a running server
node backend/src/scripts/smoke.js http://127.0.0.1:5050
```

## Current routes

| Client | API |
| --- | --- |
| `/`, `/about`, `/services`, `/projects`, `/projects/:slug`, `/contact` | `/api/public/*` |
| Contact form | `POST /api/enquiries` |
| `/admin/login` | `POST /api/auth/login` (HTTP-only cookie) |
| `/admin` CRUD + dashboard | Protected `/api/admin/*` |

Admin changes in MongoDB appear on the public website after refresh. Only published projects, services, testimonials, and enabled categories are exposed on public endpoints.
