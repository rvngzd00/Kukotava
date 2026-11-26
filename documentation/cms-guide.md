# Kūkotava CMS Guide (Owner Handbook)

**CMS URL:** `/admin` (redirects automatically to `/admin/login` when signed out)

---

## 1. Signing In & Out
- Navigate to `/admin/login` and enter your owner email and password.
- Sessions stay active for 12 hours via secure HTTP-only cookies and survive server restarts.
- Always click **Izrakstīties** (Log Out) in the top right when finishing on shared devices.

---

## 2. Managing Desserts & Beverages

### Filtering & Finding Items
Use the filter bar at the top of the **Produkti un kalibrācija** tab to search by SKU (`KUK-011`) or name, or filter by **Deserti / Dzērieni**, **Availability Status**, and **Category**.

### Creating or Editing a Product
Click **+ Pievienot produktu** or **Rediģēt** next to any row:
1. **Names & Descriptions:** Fill in Latvian (`LV`), English (`EN`), and optional Russian (`RU`).
2. **Price (`Cena EUR`):** Enter numeric price (`4.50`). Leave empty **only** if price should display as *"Cena kafejnīcā / In-café pricing"*.
3. **Hero Plate Eligibility Rules:** A dessert automatically appears on the opening porcelain plate showcase **if and only if**:
   - `Tips` = `Deserts`
   - `Pieejams šodien` (`isAvailable`), `Publisks` (`isPublic`), and `Aktīvs` (`isActive`) are all checked
   - An image slug or uploaded PNG/WebP/AVIF is attached
   - *Tip:* Imported whole frozen cakes (`KUK-002`–`KUK-005`) and Berliners (`KUK-008`, `KUK-009`) already have transparent photography attached! Once you verify daily stock and price, check **Pieejams šodien** and set status to **Pieejams (listed)** to include them in the Hero Plate rotation immediately.
4. **Ingredients, Allergens, Weight:** Enter verified details in `LV` and `EN`. Blank fields are safely hidden or noted as confirmed in café without inventing claims.
5. **Visual Plate Calibration Studio (Live Preview):**
   - Adjust **Mērogs (Scale)** (`0.30`–`1.00`), **Leņķis (Rotate)** (`-90°` to `+90°`), **Nobīde X/Y**, and **Ēnas intensitāte / izplūdums**.
   - Watch the live preview on Kūkotava’s double-rimmed porcelain plate ensure the pastry never covers the `KŪKOTAVA Cafe` top stamp or overhangs the outer black rim.
6. **Beverages:** Set `Tips = Dzēriens`, choose **Porcelāna tasīte** (`cup`) with a liquid preset (`espresso`, `cappuccino`, `latte`, `hot-chocolate`, `tea`), or choose **Pudele / Glāze** (`bottle`) for bottled drinks.

### Deleting Products
Click **Dzēst** -> confirm in the modal dialog. Deletions take effect immediately on the public site.

---

## 3. Managing Categories, Brand Story, Contact & Branches
- **Kategorijas tab:** Add, rename, reorder (`displayOrder`), or delete empty categories.
- **Zīmola stāsts, kontakti un filiāles tab:**
  - Update multilingual Brand Story headlines and paragraphs.
  - Edit public phone, email, Instagram (`@kukotava_cafe`), Facebook, and Wolt URLs.
  - Edit opening hours or activate/deactivate café branches (`Tērbatas iela 12-1`, or enable `Antonijas iela 11` once confirmed).

---

## 4. Database Backup & Recovery
All CMS edits live in `data/kukotava.sqlite` and uploaded images live in `data/uploads/`:
```bash
# Safe live SQLite hot backup (run while app is running or stopped)
sqlite3 data/kukotava.sqlite ".backup 'data/backups/kukotava-$(date +%Y%m%d).sqlite'"
tar -czf data/backups/uploads-$(date +%Y%m%d).tar.gz data/uploads/
```
To re-import initial CSV defaults cleanly (overwriting matching SKUs), run `node data/import-csv.mjs`.
