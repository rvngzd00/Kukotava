# Deployment & Security Guide — Kūkotava

---

## 1. Environment Configuration
Copy `.env.example` values into `backend/.env.local` (production runtime env) and `frontend/.env.local` (build-time API target if hosted on a separate subdomain).

### Required Production Variables (`backend`)
- `NODE_ENV=production`
- `PORT=3001`
- `SESSION_SECRET`: Generate a strong cryptographic random secret (`openssl rand -hex 32`). **Never reuse a dev secret or commit `.env.local`.**
- `DATABASE_PATH=/var/lib/kukotava/kukotava.sqlite` (must reside on persistent disk storage, outside ephemeral container layers)
- `UPLOADS_DIR=/var/lib/kukotava/uploads`
- `ALLOWED_ORIGINS=https://www.kukotava.eu,https://kukotava.eu`
- `NEXT_PUBLIC_FRONTEND_URL=https://www.kukotava.eu`

### Initial Database Seeding & Owner Account Creation
```bash
cd data
npm install
node build-assets.mjs
ADMIN_BOOTSTRAP_EMAIL="owner@kukotava.eu" \
ADMIN_BOOTSTRAP_PASSWORD="ChooseAStrongUniquePassword!" \
node import-csv.mjs
```

---

## 2. Production Builds

### Frontend (Pure React SPA)
```bash
cd frontend
npm install --omit=dev
npm run build
# Static assets output to frontend/dist/
```

### Backend (Next.js REST API + Protected CMS)
```bash
cd backend
npm install
npm run build
npm run start
```

---

## 3. Reverse Proxy & HTTPS Architecture (Recommended: Nginx / Caddy)

Route traffic over HTTPS (`TLS 1.2+` with HSTS) on a single origin so cookies and API calls share `SameSite=Lax` securely without cross-site friction:
- `/` and static files (`/assets/*`, `/media/*`, `/fonts/*`) -> serve `frontend/dist/` with immutable cache headers (`Cache-Control: public, max-age=31536000, immutable` for hashed assets & media; `no-cache` for `index.html`).
- `/api/*` and `/admin*` -> reverse proxy to `http://127.0.0.1:3001`.
- Ensure TLS terminates in front of Next.js so `Secure` cookies (`NODE_ENV=production`) are transmitted strictly over HTTPS.
- Add `client_max_body_size 6m;` in Nginx so CMS image uploads up to 5 MB succeed.

---

## 4. Database Backup Schedule
Add a daily cron job on the server:
```cron
0 3 * * * sqlite3 /var/lib/kukotava/kukotava.sqlite ".backup '/var/backups/kukotava/db-$(date +\%F).sqlite'"
```
