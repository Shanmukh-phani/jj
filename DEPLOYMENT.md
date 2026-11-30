# J & J Interiors — Production Deployment

## Fastest path (Render free)

1. Create a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster → Network Access allow `0.0.0.0/0` → copy the connection string (`mongodb+srv://...`).
2. Push this repo to GitHub (private is fine).
3. On [Render](https://dashboard.render.com) → **New** → **Blueprint** → select the repo (`render.yaml` is included).
4. Fill the prompted env vars:
   - `MONGODB_URI` — Atlas URI (database name e.g. `jnj-interiors`)
   - `CLIENT_URL` — leave blank first deploy, then set to `https://YOUR-SERVICE.onrender.com`
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` — first admin login
   - Cloudinary + OpenAI — optional for day one (uploads / AI need them)
5. After the first successful deploy, open the Render shell and run:
   ```bash
   npm run seed --prefix backend
   ```
6. Visit `https://YOUR-SERVICE.onrender.com` and `/admin/login`.

Free Render services sleep after ~15 minutes idle; the first hit can take ~1 minute.

---

This guide also covers deploying the React site and Express API as one Node process (API serves `frontend/dist`) or as a split frontend/API setup.

## Prerequisites

- Node.js 20+
- MongoDB Atlas cluster (or managed MongoDB)
- Cloudinary account for image uploads
- HTTPS-enabled host (Render, Railway, VPS, etc.)

## 1. Configure MongoDB Atlas

1. Create a cluster and database user.
2. Allow your host IP (or `0.0.0.0/0` if the host uses dynamic egress).
3. Copy the connection string:

```text
mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/jnj-interiors?retryWrites=true&w=majority
```

## 2. Configure Cloudinary

1. Create a Cloudinary cloud.
2. Copy **Cloud name**, **API Key**, and **API Secret**.
3. Optional folder: `jnj-interiors/projects`.

Without Cloudinary in production, the site still runs, but admin image uploads return `503`.

## 3. Backend environment

Copy `backend/.env.example` → `backend/.env` (or set the same keys in your host’s env UI):

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | Host port (often injected) |
| `MONGODB_URI` | Atlas URI |
| `CLIENT_URL` | Live site origin(s), comma-separated |
| `JWT_SECRET` | Long random secret |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `COOKIE_DOMAIN` | Optional shared parent domain (`.example.com`) |
| `COOKIE_SAME_SITE` | `lax` (same-site) or `none` (cross-site + HTTPS) |
| `CLOUDINARY_*` | Image uploads |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seed credentials (change immediately) |

## 4. Frontend environment

For the recommended single-host deploy (API serves the SPA):

```bash
# frontend/.env.production
VITE_API_URL=/api
```

If the SPA is on a different origin than the API:

```bash
VITE_API_URL=https://api.your-domain.com/api
```

Then set backend:

```bash
CLIENT_URL=https://www.your-domain.com
COOKIE_SAME_SITE=none
COOKIE_DOMAIN=.your-domain.com
```

## 5. Build and start (single host)

From the repository root:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
npm run seed --prefix backend
npm run build
NODE_ENV=production npm start
```

- Website + admin: `https://your-domain.com`
- Admin login: `https://your-domain.com/admin/login`
- Health: `https://your-domain.com/api/health`

In production the Express server:

- serves hashed assets from `frontend/dist/assets` with long cache
- falls back to `index.html` for client routes
- applies Helmet security headers, CORS allowlist, and API rate limits
- shuts down cleanly on `SIGINT` / `SIGTERM`

## 6. Platform notes

### Render / Railway / Fly

- Root directory: repository root
- Build command: `npm install && npm install --prefix backend && npm install --prefix frontend && npm run build`
- Start command: `npm start`
- Set all backend env vars in the dashboard
- Run seed once via a one-off shell: `npm run seed --prefix backend`

### Nginx + Node (VPS)

1. Run Node on localhost (`PORT=5050`).
2. Terminate TLS at Nginx and proxy to Node.
3. Forward `X-Forwarded-Proto` so secure cookies work (`trust proxy` is enabled in production).

```nginx
location / {
  proxy_pass http://127.0.0.1:5050;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}
```

## 7. Post-deploy checklist

1. `GET /api/health` returns success.
2. Public homepage loads hero/services/testimonials from MongoDB.
3. `/projects` shows only published projects; drafts stay hidden.
4. Contact form creates an enquiry visible in `/admin/enquiries`.
5. WhatsApp FAB opens `wa.me` with the settings number.
6. Admin login sets HTTP-only cookie; `/api/admin/dashboard` works; unauthenticated admin calls return `401`.
7. Upload a project image (Cloudinary).
8. Update Website Settings and confirm the public site reflects changes after refresh.
9. Change the seeded admin password under **Change password**.

## 8. Security defaults already enabled

- Helmet headers + production CSP for fonts/images/maps
- CORS credentials allowlist via `CLIENT_URL`
- HTTP-only auth cookie (`jnj_admin_token`)
- Global API rate limit + stricter login/enquiry limits
- Admin routes require JWT cookie + admin role
- Request sanitization and validated payloads
- Production error responses omit stack traces
