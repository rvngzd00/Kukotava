"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const EMPTY_VISUAL = {
  scale: 0.62,
  rotate: 0,
  offsetX: 0,
  offsetY: 4,
  shadowIntensity: 0.35,
  shadowOffsetX: 8,
  shadowOffsetY: 16,
  shadowBlur: 22,
};

const EMPTY_PRODUCT = {
  id: "",
  categoryId: "ekleri-un-kucinas",
  productType: "dessert",
  nameLv: "",
  nameEn: "",
  nameRu: "",
  shortDescriptionLv: "",
  shortDescriptionEn: "",
  shortDescriptionRu: "",
  priceEur: "4.50",
  weightG: "",
  diameterCm: "",
  servings: "",
  ingredientsLv: "",
  ingredientsEn: "",
  allergensLv: "",
  allergensEn: "",
  availabilityStatus: "listed",
  isAvailable: true,
  isActive: true,
  isPublic: true,
  isFeatured: false,
  displayOrder: 20,
  imageSlug: "",
  imageUrlCustom: "",
  isPrototypeAsset: false,
  vesselType: "plate",
  liquidPreset: "",
  isHot: false,
  sourceNote: "",
  visualConfig: { ...EMPTY_VISUAL },
};

const LIQUID_PRESETS = ["", "espresso", "cappuccino", "latte", "hot-chocolate", "tea", "still-water", "sparkling-water"];

export default function AdminDashboard({ initialUser }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("products");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [branches, setBranches] = useState([]);
  const [mediaAssets, setMediaAssets] = useState({ builtInSlugs: [], prototypePaths: [], uploadedUrls: [] });

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterAvailability, setFilterAvailability] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");

  // Editor modal
  const [editingProduct, setEditingProduct] = useState(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Category modal/form
  const [catForm, setCatForm] = useState({ id: null, nameLv: "", nameEn: "", nameRu: "", kind: "dessert", displayOrder: 10, isActive: true });
  const [savingSettings, setSavingSettings] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [pRes, cRes, sRes, uRes] = await Promise.all([
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
        fetch("/api/admin/uploads", { cache: "no-store" }),
      ]);
      if (pRes.status === 401) {
        router.push("/admin/login");
        return;
      }
      const [pData, cData, sData, uData] = await Promise.all([pRes.json(), cRes.json(), sRes.json(), uRes.json()]);
      setProducts(pData.products || []);
      setCategories(cData.categories || []);
      setSettings(sData.settings || {});
      setBranches(sData.branches || []);
      setMediaAssets(uData || { builtInSlugs: [], prototypePaths: [], uploadedUrls: [] });
    } catch {
      setNotice({ type: "error", text: "Neizdevās ielādēt CMS datus." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (filterType !== "all" && p.productType !== filterType) return false;
      if (filterAvailability !== "all" && p.availabilityStatus !== filterAvailability) return false;
      if (filterCategory !== "all" && p.categoryId !== filterCategory) return false;
      if (q) {
        const hay = `${p.id} ${p.nameLv} ${p.nameEn} ${p.shortDescriptionLv || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchQuery, filterType, filterAvailability, filterCategory]);

  function openNewProduct() {
    setIsNewProduct(true);
    setEditingProduct({ ...EMPTY_PRODUCT, visualConfig: { ...EMPTY_VISUAL } });
  }

  function openEditProduct(p) {
    setIsNewProduct(false);
    setEditingProduct({
      ...p,
      priceEur: p.priceEur === null || p.priceEur === undefined ? "" : String(p.priceEur),
      weightG: p.weightG ?? "",
      diameterCm: p.diameterCm ?? "",
      servings: p.servings ?? "",
      nameRu: p.nameRu || "",
      shortDescriptionLv: p.shortDescriptionLv || "",
      shortDescriptionEn: p.shortDescriptionEn || "",
      shortDescriptionRu: p.shortDescriptionRu || "",
      ingredientsLv: p.ingredientsLv || "",
      ingredientsEn: p.ingredientsEn || "",
      allergensLv: p.allergensLv || "",
      allergensEn: p.allergensEn || "",
      imageSlug: p.imageSlug || "",
      imageUrlCustom: p.imageUrlCustom || "",
      liquidPreset: p.liquidPreset || "",
      sourceNote: p.sourceNote || "",
      visualConfig: { ...EMPTY_VISUAL, ...(p.visualConfig || {}) },
    });
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Attēla augšupielāde neizdevās." });
        return;
      }
      setEditingProduct((prev) => ({ ...prev, imageUrlCustom: data.url, imageSlug: "" }));
      setMediaAssets((prev) => ({
        ...prev,
        uploadedUrls: [...(prev.uploadedUrls || []), data.url],
      }));
      setNotice({ type: "ok", text: "Attēls augšupielādēts droši." });
    } catch {
      setNotice({ type: "error", text: "Kļūda augšupielādējot attēlu." });
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    setNotice(null);

    const payload = {
      ...editingProduct,
      priceEur: editingProduct.priceEur === "" ? null : Number(editingProduct.priceEur),
      weightG: editingProduct.weightG === "" ? null : Number(editingProduct.weightG),
      diameterCm: editingProduct.diameterCm === "" ? null : Number(editingProduct.diameterCm),
      servings: editingProduct.servings === "" ? null : Number(editingProduct.servings),
    };

    try {
      const url = isNewProduct
        ? "/api/admin/products"
        : `/api/admin/products/${encodeURIComponent(editingProduct.id)}`;
      const method = isNewProduct ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: json.error || "Neizdevās saglabāt produktu." });
        return;
      }
      setEditingProduct(null);
      await loadAll();
      setNotice({ type: "ok", text: isNewProduct ? "Jauns produkts izveidots." : `Produkts ${json.product.id} saglabāts.` });
    } catch {
      setNotice({ type: "error", text: "Savienojuma kļūda saglabājot." });
    } finally {
      setSavingProduct(false);
    }
  }

  async function confirmDeleteProduct() {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: json.error || "Dzēšana neizdevās." });
        return;
      }
      setDeleteTarget(null);
      await loadAll();
      setNotice({ type: "ok", text: `Produkts "${deleteTarget.nameLv}" neatgriezeniski dzēsts.` });
    } catch {
      setNotice({ type: "error", text: "Kļūda dzēšot produktu." });
    }
  }

  async function handleSaveCategory(e) {
    e.preventDefault();
    const isEdit = Boolean(catForm.id);
    const url = isEdit ? `/api/admin/categories/${encodeURIComponent(catForm.id)}` : "/api/admin/categories";
    const res = await fetch(url, {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catForm),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Kategorijas kļūda." });
      return;
    }
    setCatForm({ id: null, nameLv: "", nameEn: "", nameRu: "", kind: "dessert", displayOrder: 10, isActive: true });
    await loadAll();
    setNotice({ type: "ok", text: "Kategorija saglabāta." });
  }

  async function handleDeleteCategory(catId) {
    const res = await fetch(`/api/admin/categories/${encodeURIComponent(catId)}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Nevar dzēst kategoriju." });
      return;
    }
    await loadAll();
    setNotice({ type: "ok", text: "Kategorija dzēsta." });
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, branches }),
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: json.error || "Neizdevās saglabāt iestatījumus." });
        return;
      }
      setSettings(json.settings);
      setBranches(json.branches);
      setNotice({ type: "ok", text: "Zīmola stāsts, kontakti un filiāles atjauninātas." });
    } finally {
      setSavingSettings(false);
    }
  }

  const previewImgUrl = editingProduct
    ? editingProduct.imageUrlCustom || (editingProduct.imageSlug ? `/media/products/${editingProduct.imageSlug}-900.webp` : null)
    : null;

  return (
    <div className="cms-shell">
      <header className="cms-topbar">
        <div className="cms-brand">
          <div>
            <h1 className="cms-brand-title">KŪKOTAVA CMS</h1>
            <span className="cms-brand-sub">Pieslēdzies: {initialUser.name} ({initialUser.email})</span>
          </div>
        </div>
        <div className="cms-nav-actions">
          <a
            href={process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:5173/"}
            target="_blank"
            rel="noreferrer"
            className="btn btn-light btn-sm"
          >
            Atvērt publisko vietni ↗
          </a>
          <button type="button" onClick={handleLogout} className="btn btn-light btn-sm">
            Izrakstīties
          </button>
        </div>
      </header>

      <main className="cms-main">
        {notice ? (
          <div className={`toast ${notice.type === "error" ? "toast-error" : ""}`} role="status">
            {notice.text}
          </div>
        ) : null}

        <div className="cms-tabs" role="tablist" aria-label="CMS sadaļas">
          <button
            type="button"
            role="tab"
            className="btn cms-tab-btn"
            aria-selected={activeTab === "products"}
            onClick={() => setActiveTab("products")}
          >
            Produkti un kalibrācija ({products.length})
          </button>
          <button
            type="button"
            role="tab"
            className="btn cms-tab-btn"
            aria-selected={activeTab === "categories"}
            onClick={() => setActiveTab("categories")}
          >
            Kategorijas ({categories.length})
          </button>
          <button
            type="button"
            role="tab"
            className="btn cms-tab-btn"
            aria-selected={activeTab === "settings"}
            onClick={() => setActiveTab("settings")}
          >
            Zīmola stāsts, kontakti un filiāles
          </button>
        </div>

        {loading ? (
          <div className="panel">Ielādē datus no datubāzes...</div>
        ) : null}

        {!loading && activeTab === "products" ? (
          <section aria-label="Produktu pārvaldība">
            <div className="panel">
              <div className="filters-bar">
                <div className="field">
                  <label htmlFor="f-search">Meklēt (SKU / Nosaukums)</label>
                  <input
                    id="f-search"
                    type="search"
                    placeholder="Piem., Eklērs, KUK-011..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="f-type">Tips</label>
                  <select id="f-type" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                    <option value="all">Visi tipi</option>
                    <option value="dessert">Deserti</option>
                    <option value="beverage">Dzērieni</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="f-avail">Pieejamība</label>
                  <select id="f-avail" value={filterAvailability} onChange={(e) => setFilterAvailability(e.target.value)}>
                    <option value="all">Visi statusi</option>
                    <option value="listed">Pieejams (listed)</option>
                    <option value="unconfirmed">Neapstiprināts (unconfirmed)</option>
                    <option value="sold_out">Izpārdots (sold_out)</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="f-cat">Kategorija</label>
                  <select id="f-cat" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                    <option value="all">Visas kategorijas</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nameLv}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <button type="button" className="btn btn-primary" style={{ width: "100%" }} onClick={openNewProduct}>
                    + Pievienot produktu
                  </button>
                </div>
              </div>
            </div>

            <div className="table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Attēls</th>
                    <th>ID / Nosaukums (LV / EN)</th>
                    <th>Kategorija</th>
                    <th>Cena</th>
                    <th>Statuss</th>
                    <th>Šķīvja mērogs</th>
                    <th>Darbības</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => {
                    const thumb = p.imageUrlCustom || (p.imageSlug ? `/media/products/${p.imageSlug}-480.webp` : null);
                    return (
                      <tr key={p.id}>
                        <td>
                          <div className="thumb-box">
                            {thumb ? <img src={thumb} alt={p.nameLv} /> : <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>—</span>}
                          </div>
                        </td>
                        <td>
                          <strong>{p.id}</strong> · {p.nameLv}
                          <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{p.nameEn}</div>
                        </td>
                        <td>{p.categoryNameLv || p.categoryId}</td>
                        <td>{p.priceEur !== null ? `€${p.priceEur.toFixed(2)}` : <span style={{ color: "var(--muted)" }}>Kafejnīcā</span>}</td>
                        <td>
                          {p.isAvailable && p.isPublic && p.isActive ? (
                            <span className="badge badge-ok">Pieejams</span>
                          ) : p.availabilityStatus === "sold_out" ? (
                            <span className="badge badge-off">Izpārdots</span>
                          ) : (
                            <span className="badge badge-warn">{p.availabilityStatus}</span>
                          )}
                          {!p.isPublic ? <span className="badge" style={{ marginLeft: "0.3rem" }}>Slēpts</span> : null}
                        </td>
                        <td>
                          {p.productType === "dessert"
                            ? `${Math.round((p.visualConfig?.scale ?? 0.6) * 100)}% (${p.visualConfig?.rotate ?? 0}°)`
                            : p.vesselType}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            <button type="button" className="btn btn-sm" onClick={() => openEditProduct(p)}>
                              Rediģēt
                            </button>
                            <button type="button" className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(p)}>
                              Dzēst
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "2rem", color: "var(--muted)" }}>
                        Nav atrasts neviens produkts pēc izvēlētajiem filtriem.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {!loading && activeTab === "categories" ? (
          <section className="editor-grid" aria-label="Kategoriju pārvaldība">
            <div className="table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Nosaukums</th>
                    <th>Tips</th>
                    <th>Secība</th>
                    <th>Produkti</th>
                    <th>Darbības</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.nameLv}</strong>
                        <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{c.nameEn}</div>
                      </td>
                      <td>{c.kind}</td>
                      <td>{c.displayOrder}</td>
                      <td>{c.productCount ?? 0}</td>
                      <td>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <button type="button" className="btn btn-sm" onClick={() => setCatForm(c)}>
                            Labot
                          </button>
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteCategory(c.id)}>
                            Dzēst
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form className="panel" onSubmit={handleSaveCategory} style={{ display: "grid", gap: "0.85rem", alignSelf: "start" }}>
              <h2 style={{ margin: 0, fontFamily: "Georgia, serif", fontSize: "1.2rem" }}>
                {catForm.id ? `Rediģēt kategoriju (${catForm.id})` : "Jauna kategorija"}
              </h2>
              <div className="field">
                <label htmlFor="cat-lv">Nosaukums (LV) *</label>
                <input id="cat-lv" required value={catForm.nameLv} onChange={(e) => setCatForm({ ...catForm, nameLv: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="cat-en">Nosaukums (EN) *</label>
                <input id="cat-en" required value={catForm.nameEn} onChange={(e) => setCatForm({ ...catForm, nameEn: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="cat-ru">Nosaukums (RU)</label>
                <input id="cat-ru" value={catForm.nameRu || ""} onChange={(e) => setCatForm({ ...catForm, nameRu: e.target.value })} />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="cat-kind">Tips</label>
                  <select id="cat-kind" value={catForm.kind} onChange={(e) => setCatForm({ ...catForm, kind: e.target.value })}>
                    <option value="dessert">Deserti</option>
                    <option value="beverage">Dzērieni</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="cat-ord">Secība</label>
                  <input id="cat-ord" type="number" value={catForm.displayOrder} onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.6rem" }}>
                <button type="submit" className="btn btn-primary">Saglabāt</button>
                {catForm.id ? (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setCatForm({ id: null, nameLv: "", nameEn: "", nameRu: "", kind: "dessert", displayOrder: 10, isActive: true })}
                  >
                    Atcelt
                  </button>
                ) : null}
              </div>
            </form>
          </section>
        ) : null}

        {!loading && activeTab === "settings" ? (
          <form onSubmit={handleSaveSettings} style={{ display: "grid", gap: "1.25rem" }}>
            <div className="panel" style={{ display: "grid", gap: "0.9rem" }}>
              <h2 style={{ margin: 0, fontFamily: "Georgia, serif" }}>Zīmola stāsts</h2>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="s-title-lv">Virsraksts (LV)</label>
                  <input id="s-title-lv" value={settings.story_title_lv || ""} onChange={(e) => setSettings({ ...settings, story_title_lv: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="s-title-en">Virsraksts (EN)</label>
                  <input id="s-title-en" value={settings.story_title_en || ""} onChange={(e) => setSettings({ ...settings, story_title_en: e.target.value })} />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="s-body-lv">Galvenais teksts (LV)</label>
                  <textarea id="s-body-lv" rows={4} value={settings.story_body_lv || ""} onChange={(e) => setSettings({ ...settings, story_body_lv: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="s-body-en">Galvenais teksts (EN)</label>
                  <textarea id="s-body-en" rows={4} value={settings.story_body_en || ""} onChange={(e) => setSettings({ ...settings, story_body_en: e.target.value })} />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="s-phone">Tālrunis</label>
                  <input id="s-phone" value={settings.contact_phone || ""} onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="s-email">E-pasts</label>
                  <input id="s-email" value={settings.contact_email || ""} onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="s-ig">Instagram saite</label>
                  <input id="s-ig" value={settings.instagram_url || ""} onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="s-fb">Facebook saite</label>
                  <input id="s-fb" value={settings.facebook_url || ""} onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })} />
                </div>
              </div>
            </div>

            <div className="panel" style={{ display: "grid", gap: "1rem" }}>
              <h2 style={{ margin: 0, fontFamily: "Georgia, serif" }}>Kafejnīcas adreses un darba laiki</h2>
              {branches.map((b, idx) => (
                <div key={b.id} style={{ border: "1px solid var(--border)", padding: "1rem", display: "grid", gap: "0.75rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                    <strong>{b.id}</strong>
                    <label style={{ display: "inline-flex", gap: "0.4rem", alignItems: "center" }}>
                      <input
                        type="checkbox"
                        checked={b.isActive}
                        onChange={(e) => {
                          const next = [...branches];
                          next[idx] = { ...b, isActive: e.target.checked };
                          setBranches(next);
                        }}
                      />
                      Rādīt publiski
                    </label>
                  </div>
                  <div className="form-grid-2">
                    <div className="field">
                      <label>Nosaukums</label>
                      <input
                        value={b.name}
                        onChange={(e) => {
                          const next = [...branches];
                          next[idx] = { ...b, name: e.target.value };
                          setBranches(next);
                        }}
                      />
                    </div>
                    <div className="field">
                      <label>Adrese</label>
                      <input
                        value={b.addressLine}
                        onChange={(e) => {
                          const next = [...branches];
                          next[idx] = { ...b, addressLine: e.target.value };
                          setBranches(next);
                        }}
                      />
                    </div>
                    <div className="field">
                      <label>Darba laiks (LV)</label>
                      <input
                        value={b.hoursLv}
                        onChange={(e) => {
                          const next = [...branches];
                          next[idx] = { ...b, hoursLv: e.target.value };
                          setBranches(next);
                        }}
                      />
                    </div>
                    <div className="field">
                      <label>Darba laiks (EN)</label>
                      <input
                        value={b.hoursEn}
                        onChange={(e) => {
                          const next = [...branches];
                          next[idx] = { ...b, hoursEn: e.target.value };
                          setBranches(next);
                        }}
                      />
                    </div>
                  </div>
                  {b.note ? <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--muted)" }}>{b.note}</p> : null}
                </div>
              ))}
              <div>
                <button type="submit" className="btn btn-primary" disabled={savingSettings}>
                  {savingSettings ? "Saglabā..." : "Saglabāt iestatījumus"}
                </button>
              </div>
            </div>
          </form>
        ) : null}
      </main>

      {editingProduct ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="prod-modal-title">
          <div className="modal-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 id="prod-modal-title" style={{ margin: 0, fontFamily: "Georgia, serif" }}>
                {isNewProduct ? "Jauns produkts" : `Rediģēt: ${editingProduct.nameLv}`}
              </h2>
              <button type="button" className="btn btn-sm" onClick={() => setEditingProduct(null)}>
                Aizvērt ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="editor-grid">
              <div style={{ display: "grid", gap: "0.85rem" }}>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="p-lv">Nosaukums (LV) *</label>
                    <input id="p-lv" required value={editingProduct.nameLv} onChange={(e) => setEditingProduct({ ...editingProduct, nameLv: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="p-en">Nosaukums (EN) *</label>
                    <input id="p-en" required value={editingProduct.nameEn} onChange={(e) => setEditingProduct({ ...editingProduct, nameEn: e.target.value })} />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="p-cat">Kategorija</label>
                    <select id="p-cat" value={editingProduct.categoryId} onChange={(e) => setEditingProduct({ ...editingProduct, categoryId: e.target.value })}>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nameLv}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="p-type">Tips</label>
                    <select id="p-type" value={editingProduct.productType} onChange={(e) => setEditingProduct({ ...editingProduct, productType: e.target.value })}>
                      <option value="dessert">Deserts</option>
                      <option value="beverage">Dzēriens</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="p-price">Cena (EUR, tukšs = kafejnīcā)</label>
                    <input id="p-price" type="number" step="0.05" min="0" value={editingProduct.priceEur} onChange={(e) => setEditingProduct({ ...editingProduct, priceEur: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="p-avail-status">Statuss</label>
                    <select
                      id="p-avail-status"
                      value={editingProduct.availabilityStatus}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          availabilityStatus: e.target.value,
                          isAvailable: e.target.value === "listed",
                        })
                      }
                    >
                      <option value="listed">Pieejams (listed)</option>
                      <option value="unconfirmed">Neapstiprināts (unconfirmed)</option>
                      <option value="sold_out">Izpārdots (sold_out)</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="p-desc-lv">Apraksts (LV)</label>
                    <textarea id="p-desc-lv" rows={3} value={editingProduct.shortDescriptionLv} onChange={(e) => setEditingProduct({ ...editingProduct, shortDescriptionLv: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="p-desc-en">Apraksts (EN)</label>
                    <textarea id="p-desc-en" rows={3} value={editingProduct.shortDescriptionEn} onChange={(e) => setEditingProduct({ ...editingProduct, shortDescriptionEn: e.target.value })} />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="p-ing-lv">Sastāvs (LV, tikai apstiprināts)</label>
                    <input id="p-ing-lv" value={editingProduct.ingredientsLv} onChange={(e) => setEditingProduct({ ...editingProduct, ingredientsLv: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="p-alg-lv">Alergēni (LV, tikai apstiprināti)</label>
                    <input id="p-alg-lv" value={editingProduct.allergensLv} onChange={(e) => setEditingProduct({ ...editingProduct, allergensLv: e.target.value })} />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="p-weight">Svars (g)</label>
                    <input id="p-weight" type="number" value={editingProduct.weightG} onChange={(e) => setEditingProduct({ ...editingProduct, weightG: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="p-ord">Attēlošanas secība</label>
                    <input id="p-ord" type="number" value={editingProduct.displayOrder} onChange={(e) => setEditingProduct({ ...editingProduct, displayOrder: Number(e.target.value) })} />
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
                  <label><input type="checkbox" checked={editingProduct.isAvailable} onChange={(e) => setEditingProduct({ ...editingProduct, isAvailable: e.target.checked })} /> Pieejams šodien</label>
                  <label><input type="checkbox" checked={editingProduct.isPublic} onChange={(e) => setEditingProduct({ ...editingProduct, isPublic: e.target.checked })} /> Publisks</label>
                  <label><input type="checkbox" checked={editingProduct.isActive} onChange={(e) => setEditingProduct({ ...editingProduct, isActive: e.target.checked })} /> Aktīvs</label>
                  <label><input type="checkbox" checked={editingProduct.isFeatured} onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })} /> Izcelt</label>
                </div>

                {editingProduct.productType === "beverage" ? (
                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="p-vessel">Trauks</label>
                      <select id="p-vessel" value={editingProduct.vesselType} onChange={(e) => setEditingProduct({ ...editingProduct, vesselType: e.target.value })}>
                        <option value="cup">Porcelāna tasīte</option>
                        <option value="bottle">Pudele / Glāze</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="p-liquid">Dzēriena profils</label>
                      <select id="p-liquid" value={editingProduct.liquidPreset} onChange={(e) => setEditingProduct({ ...editingProduct, liquidPreset: e.target.value })}>
                        {LIQUID_PRESETS.map((lp) => (
                          <option key={lp || "none"} value={lp}>
                            {lp || "— Nav —"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : null}

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="p-slug">Bibliotēkas attēls</label>
                    <select
                      id="p-slug"
                      value={editingProduct.imageSlug}
                      onChange={(e) => setEditingProduct({ ...editingProduct, imageSlug: e.target.value, imageUrlCustom: "" })}
                    >
                      <option value="">— Nav attēla (fallback) —</option>
                      {(mediaAssets.builtInSlugs || []).map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="p-upload">Vai augšupielādēt PNG/WebP/AVIF</label>
                    <input id="p-upload" type="file" accept="image/png,image/webp,image/avif,image/jpeg" onChange={handleImageUpload} disabled={uploadingImage} />
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                  <button type="submit" className="btn btn-primary" disabled={savingProduct}>
                    {savingProduct ? "Saglabā..." : "Saglabāt produktu"}
                  </button>
                  <button type="button" className="btn" onClick={() => setEditingProduct(null)}>
                    Atcelt
                  </button>
                </div>
              </div>

              <div className="panel" style={{ marginBottom: 0, display: "grid", gap: "0.75rem", alignSelf: "start" }}>
                <strong style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Vizuālā kalibrācija uz šķīvja
                </strong>

                <div
                  className="plate-preview-stage"
                  style={{
                    "--item-scale": editingProduct.visualConfig.scale,
                    "--item-rotate": editingProduct.visualConfig.rotate,
                    "--item-offset-x": editingProduct.visualConfig.offsetX,
                    "--item-offset-y": editingProduct.visualConfig.offsetY,
                    "--shadow-intensity": editingProduct.visualConfig.shadowIntensity,
                    "--shadow-offset-x": editingProduct.visualConfig.shadowOffsetX,
                    "--shadow-offset-y": editingProduct.visualConfig.shadowOffsetY,
                    "--shadow-blur": editingProduct.visualConfig.shadowBlur,
                  }}
                >
                  <img className="plate-preview-base" src="/media/brand/plate-clean-560.webp" alt="Porcelain plate preview" />
                  {previewImgUrl ? <img className="plate-preview-item" src={previewImgUrl} alt="Product preview" /> : null}
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label>Mērogs ({editingProduct.visualConfig.scale})</label>
                    <input
                      type="range"
                      min="0.30"
                      max="1.00"
                      step="0.01"
                      value={editingProduct.visualConfig.scale}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          visualConfig: { ...editingProduct.visualConfig, scale: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Leņķis ({editingProduct.visualConfig.rotate}°)</label>
                    <input
                      type="range"
                      min="-90"
                      max="90"
                      step="1"
                      value={editingProduct.visualConfig.rotate}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          visualConfig: { ...editingProduct.visualConfig, rotate: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Nobīde X ({editingProduct.visualConfig.offsetX}%)</label>
                    <input
                      type="range"
                      min="-20"
                      max="20"
                      step="0.5"
                      value={editingProduct.visualConfig.offsetX}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          visualConfig: { ...editingProduct.visualConfig, offsetX: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Nobīde Y ({editingProduct.visualConfig.offsetY}%)</label>
                    <input
                      type="range"
                      min="-20"
                      max="20"
                      step="0.5"
                      value={editingProduct.visualConfig.offsetY}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          visualConfig: { ...editingProduct.visualConfig, offsetY: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Ēna ({editingProduct.visualConfig.shadowIntensity})</label>
                    <input
                      type="range"
                      min="0"
                      max="0.7"
                      step="0.02"
                      value={editingProduct.visualConfig.shadowIntensity}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          visualConfig: { ...editingProduct.visualConfig, shadowIntensity: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Ēnas izplūdums ({editingProduct.visualConfig.shadowBlur}px)</label>
                    <input
                      type="range"
                      min="4"
                      max="45"
                      step="1"
                      value={editingProduct.visualConfig.shadowBlur}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          visualConfig: { ...editingProduct.visualConfig, shadowBlur: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <div className="modal-card" style={{ maxWidth: "460px" }}>
            <h2 id="delete-title" style={{ marginTop: 0, fontFamily: "Georgia, serif" }}>
              Apstiprināt dzēšanu
            </h2>
            <p>
              Vai tiešām vēlaties dzēst produktu <strong>{deleteTarget.nameLv}</strong> ({deleteTarget.id})? Šo darbību nevar atsaukt.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setDeleteTarget(null)}>
                Atcelt
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDeleteProduct}>
                Dzēst produktu
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
