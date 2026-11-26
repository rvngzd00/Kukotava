# Kūkotava — Premium Interactive Café Website & Protected CMS

Production-grade web platform for **Kūkotava** (Riga, Latvia · established 2009), crafted around a tactile café tabletop experience featuring Kūkotava’s double-rimmed porcelain plate, porcelain cup & saucer, handmade European pâtisserie photography, and a protected Next.js CMS.

---

## Architecture & Directory Structure

```text
/
├── frontend/        # Pure React + Vite SPA (JS, JSX, Pure CSS; react + react-dom only)
├── backend/         # Next.js (JS) REST API + Protected Admin CMS (/admin)
├── assets/          # Supplied 4K masters, optimized AVIF/WebP derivatives, 4K backgrounds
├── data/            # Supplied product CSV, import/asset scripts, SQLite database & uploads
└── documentation/   # Audit logs, architecture, CMS guide, asset guide, QA & Lighthouse report
```

---

## Quick Start (Local Production / Development)

### 1. Environment Variables
Copy values from `.env.example` into `backend/.env.local` (never commit real secrets):
```bash
cp .env.example backend/.env.local
# Edit backend/.env.local with a 32+ char SESSION_SECRET
```

### 2. Asset Derivatives & Database Seeding
```bash
cd data
npm install
node build-assets.mjs
ADMIN_BOOTSTRAP_EMAIL="owner@kukotava.example" \
ADMIN_BOOTSTRAP_PASSWORD="YourStrongPassword123!" \
node import-csv.mjs
```

### 3. Run Backend & Protected CMS (`:3001`)
```bash
cd backend
npm install
npm run build
npm run start
```
Access the Admin CMS at `http://localhost:3001/admin`.

### 4. Run Pure React Frontend SPA (`:5173` dev or `:4173` preview)
```bash
cd frontend
npm install
npm run dev
```

---

## Mandatory Dependency Policy (`frontend/package.json`)
- **Runtime dependencies:** `react`, `react-dom` ONLY.
- **Dev dependencies:** `vite`, `@vitejs/plugin-react` ONLY.
- Zero TypeScript, zero CSS frameworks, zero carousel/animation/i18n/map packages.

---

## Documentation Index
- [Phase 1 Audit & Inventory](documentation/phase1-audit.md)
- [Missing Assets & Visual Calibration](documentation/missing-assets.md)
- [Architecture & SQLite Database](documentation/architecture.md)
- [CMS Owner Guide](documentation/cms-guide.md)
- [Asset Replacement Guide](documentation/asset-replacement-guide.md)
- [Deployment & Security Guide](documentation/deployment.md)
- [QA & Lighthouse Verification Report](documentation/qa-lighthouse-report.md)
