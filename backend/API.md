# J & J Interiors API

Base URL (local): `http://localhost:5050/api`

All responses use:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Human readable message",
  "data": {}
}
```

Errors:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": ["Field specific message"]
}
```

Authentication for protected routes uses an **HTTP-only cookie** (`jnj_admin_token`) set on successful login. Browser clients must send `credentials: 'include'`.

Bearer tokens are also accepted for tooling:

```http
Authorization: Bearer <jwt-token>
```

There is **no** public admin registration endpoint. Create the initial admin with:

```bash
npm run seed --prefix backend
```

Credentials come from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`.

Login is rate-limited (default: 10 attempts per 15 minutes per IP).

---

## Auth

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@jnjinteriors.com",
  "password": "ChangeMe123!"
}
```

Sets `Set-Cookie: jnj_admin_token=...; HttpOnly; Path=/; SameSite=Lax` (Strict + Secure in production).

Example response:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Login successful",
  "data": {
    "admin": {
      "id": "...",
      "name": "Studio Admin",
      "email": "admin@jnjinteriors.com",
      "role": "admin",
      "isActive": true
    }
  }
}
```

Rate-limit response (`429`):

```json
{
  "success": false,
  "statusCode": 429,
  "message": "Too many login attempts. Please wait and try again.",
  "errors": []
}
```

### Current admin

```http
GET /api/auth/me
Cookie: jnj_admin_token=<jwt>
```

### Logout

```http
POST /api/auth/logout
```

Clears the auth cookie.

### Change password

Requires authentication.

```http
POST /api/auth/change-password
Cookie: jnj_admin_token=<jwt>
Content-Type: application/json

{
  "currentPassword": "ChangeMe123!",
  "newPassword": "NewSecurePass456!"
}
```

Example response:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Password updated successfully",
  "data": {
    "admin": {
      "id": "...",
      "name": "Studio Admin",
      "email": "admin@jnjinteriors.com",
      "role": "admin",
      "isActive": true
    }
  }
}
```

---

## Public routes

Public users can only read published content and submit enquiries.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/public/content` | Aggregated website content |
| GET | `/public/settings` | Website settings |
| GET | `/public/categories` | Published categories |
| GET | `/public/projects` | Published projects (`page`, `limit`, `search`, `category`, `featured`) |
| GET | `/public/projects/:slug` | Published project by slug |
| GET | `/public/services` | Published services |
| GET | `/public/services/:slug` | Published service by slug |
| GET | `/public/testimonials` | Published testimonials |
| POST | `/public/enquiries` | Submit enquiry |
| POST | `/enquiries` | Same enquiry endpoint (frontend compatibility) |

### List projects example

```http
GET /api/public/projects?page=1&limit=6&search=kitchen&category=modular-kitchen
```

### Create enquiry example

```http
POST /api/public/enquiries
Content-Type: application/json

{
  "name": "Priya Mehta",
  "phone": "+91 98765 11111",
  "email": "priya@example.com",
  "propertyType": "apartment",
  "location": "Banjara Hills",
  "requirements": "Looking for bedroom and living room interiors with custom wardrobes."
}
```

---

## Protected admin routes

All `/api/admin/*` routes require a valid admin JWT (cookie or Bearer).

### Dashboard overview

```http
GET /api/admin/dashboard
```

Returns live counts, enquiry status breakdown, recent projects, latest enquiries, and recent activity.

### Categories CRUD

```http
GET    /api/admin/categories
GET    /api/admin/categories/:id
POST   /api/admin/categories
PATCH  /api/admin/categories/:id
DELETE /api/admin/categories/:id
```

Create example:

```http
POST /api/admin/categories
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Living Room",
  "description": "Living room interiors",
  "isPublished": true,
  "order": 1
}
```

### Image uploads

```http
POST /api/admin/uploads/images
Content-Type: multipart/form-data

images: <file>, <file>, ...
```

Uploads to Cloudinary when configured (`CLOUDINARY_*` env vars). In local development without Cloudinary, images are stored under `/uploads`.

```http
DELETE /api/admin/uploads/images
Content-Type: application/json

{
  "publicId": "jnj-interiors/projects/abc123",
  "provider": "cloudinary"
}
```

### Projects CRUD

```http
GET    /api/admin/projects
GET    /api/admin/projects/:id
POST   /api/admin/projects
PATCH  /api/admin/projects/:id
DELETE /api/admin/projects/:id
```

Create example:

```http
POST /api/admin/projects
Content-Type: application/json

{
  "title": "Rosewood Living Pavilion",
  "description": "A sunlit living pavilion with soft plaster and walnut millwork.",
  "location": "Jubilee Hills, Hyderabad",
  "propertyType": "villa",
  "year": "2025",
  "category": "<categoryObjectId>",
  "coverImage": {
    "src": "https://res.cloudinary.com/.../image.jpg",
    "alt": "Open living room",
    "publicId": "jnj-interiors/projects/abc",
    "provider": "cloudinary",
    "order": 0
  },
  "images": [
    {
      "src": "https://res.cloudinary.com/.../image.jpg",
      "alt": "Living room overview",
      "publicId": "jnj-interiors/projects/abc",
      "provider": "cloudinary",
      "order": 0
    }
  ],
  "featured": true,
  "isPublished": true
}
```

Published projects are available immediately on `GET /api/public/projects` without redeploying the frontend.

### Services CRUD

```http
GET    /api/admin/services
GET    /api/admin/services/:id
POST   /api/admin/services
PATCH  /api/admin/services/:id
DELETE /api/admin/services/:id
```

### Testimonials CRUD

```http
GET    /api/admin/testimonials
GET    /api/admin/testimonials/:id
POST   /api/admin/testimonials
PATCH  /api/admin/testimonials/:id
DELETE /api/admin/testimonials/:id
```

### Enquiries CRUD

```http
GET    /api/admin/enquiries?status=new&search=priya
GET    /api/admin/enquiries/:id
PATCH  /api/admin/enquiries/:id
DELETE /api/admin/enquiries/:id
```

Update example:

```http
PATCH /api/admin/enquiries/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "contacted",
  "adminNotes": "Called client and scheduled consultation."
}
```

### Website settings CRUD

```http
GET    /api/admin/settings
PATCH  /api/admin/settings
PUT    /api/admin/settings
DELETE /api/admin/settings
```

`PATCH` merges fields. `PUT` replaces the settings document. `DELETE` resets to defaults.

---

## Pagination shape

List endpoints return:

```json
{
  "items": [],
  "pagination": {
    "total": 18,
    "page": 1,
    "limit": 10,
    "totalPages": 2,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

## Local setup

```bash
cp .env.example .env
npm install
npm run seed
npm run dev
```

Seed creates the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` and sample categories, services, testimonials, and settings.
