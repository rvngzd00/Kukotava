# Kūkotava

The café website uses React, Vite, CSS and GSAP. The Next.js application serves the CMS and public API.

| Directory | Contents |
| --- | --- |
| `frontend/` | Website, public media, fonts and browser tests |
| `backend/` | API and CMS at `/admin`. The `public/media` symlink serves the same files as the frontend. |
| `assets/` | Source artwork for branded porcelain, product cutouts, CMS prototypes and the table photograph |
| `data/` | SQLite database, uploads, CSV import and media generation |

## Temporary Vercel proposal

The [Vercel build configuration](https://vercel.com/docs/project-configuration/vercel-json) selects the static demo for the repository root or the `frontend/` directory. Only `frontend/dist` is published. The build reads the checked-in public menu at `frontend/src/data/demo.json` and needs no backend, credentials or database. The demo has a noindex tag. Anyone with access to the site can still read its menu.

- Run `npm run dev:demo --prefix frontend` to preview locally without a backend.
- Run `npm run build:demo --prefix frontend` to generate the static site. Run `node frontend/tests/demo.mjs` to check it in Chrome with API access blocked.
- To update the snapshot, run `node data/export-demo.mjs` locally against the intended database, review the exported JSON and rebuild. The exporter stops if it encounters a custom upload that requires local artwork.
- After approval, deploy the backend separately. Set `VITE_DATA_MODE=live` and `VITE_API_BASE_URL` to the backend origin in Vercel, allow the frontend origin in `ALLOWED_ORIGINS`, then redeploy. With same-origin API routing, omit `VITE_API_BASE_URL`. Standard local `dev` and `build` commands already use the live API.

## Local setup

Use Node.js 22.23 or a compatible newer version with `node:sqlite`. Install from the lockfiles at the repository root.

```sh
npm ci --prefix data
npm ci --prefix backend
npm ci --prefix frontend
```

For a new installation, use `.env.example` to configure `backend/.env.local`. Set a private `SESSION_SECRET` and check the database and upload paths. Keep existing local configuration intact.

Only initialize an empty database. The importer can overwrite existing product records. Supply `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` through the shell environment for the first account. Run `npm run import --prefix data` with the same `DATABASE_PATH` as the backend. The default is `data/kukotava.sqlite`.

Run each server in its own terminal.

```sh
npm run dev --prefix backend
npm run dev --prefix frontend
```

Open [the website](http://localhost:5173) or [the CMS](http://localhost:3001/admin). The frontend proxies `/api` to port 3001. Configure `VITE_API_PROXY_TARGET` for another local backend or `VITE_API_BASE_URL` and `ALLOWED_ORIGINS` for separate public origins.

## Products and artwork

Edit products, categories, opening hours and links in the CMS. The plate shows active, public, available desserts with usable imagery. Sold-out, unconfirmed and prototype entries stay out of rotation. Custom uploads take priority over built-in images.

Use `assets/products/kuk-NNN.png` for a transparent product master and `kuk-NNN-angle.png` for an alternate view. Run `npm run assets --prefix data` after changing source artwork. It updates the public variants, menu thumbnails and `frontend/src/data/cutouts.json`. Built-in placement is defined in `frontend/src/data/presentation.js`. The scene files in `frontend/public/media/v2/` and the drink texture in `media/table/liquids.webp` are supplied directly.

## Builds and checks

Run `npm run build --prefix backend` and `npm run build --prefix frontend`. Serve `frontend/dist/` and route `/api` and `/admin` to the backend. Use `npm run start --prefix backend` for the production server. Keep the database and uploaded files on persistent storage. Back up SQLite with its online backup command and copy the uploads directory before importing or replacing data.

With Chrome installed, the backend running and `npm run preview --prefix frontend` on port 4173, run the browser checks from the repository root.

```sh
node frontend/tests/site.mjs
```

Append a group such as `assets`, `catalogue`, `motion`, `resilience` or `navigation` for a targeted run. Use `QA_URL` to change the server. Reports go to the ignored `frontend/test-results/` directory or the path in `QA_DIR`.
