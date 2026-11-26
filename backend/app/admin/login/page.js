"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Sign in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-center">
      <section className="login-card" aria-labelledby="login-heading">
        <p style={{ margin: "0 0 0.25rem", fontSize: "0.75rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--brass)" }}>
          Kūkotava · kopš 2009
        </p>
        <h1 id="login-heading" style={{ margin: "0 0 0.5rem", fontFamily: "Georgia, serif", fontSize: "1.65rem" }}>
          Administrācijas panelis
        </h1>
        <p style={{ margin: "0 0 1.4rem", color: "var(--muted)", fontSize: "0.92rem" }}>
          Pieslēdzieties ar īpašnieka kontu, lai pārvaldītu produktus, cenas, pieejamību un stāstu.
        </p>

        {error ? (
          <div className="toast toast-error" role="alert">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
          <div className="field">
            <label htmlFor="admin-email">E-pasts</label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Parole</label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Pieslēdzas..." : "Pieslēgties"}
          </button>
        </form>
      </section>
    </main>
  );
}
