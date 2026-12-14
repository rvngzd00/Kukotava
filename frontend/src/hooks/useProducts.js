import { useEffect, useMemo, useState } from "react";
import { fetchPublic } from "../api/client";
import { localizedProduct } from "../i18n/pastries";
import { eligible } from "../data/presentation";

const empty = [];

function useResource(resource) {
  const [state, setState] = useState({ loading: true });
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    let active = true;
    // Defer one task so StrictMode's discarded mount cannot issue a second GET.
    const start = setTimeout(async () => {
      try {
        const data = await fetchPublic(resource, controller.signal);
        if (active) setState({ data });
      } catch {
        if (active) setState({ error: true });
      } finally {
        clearTimeout(timeout);
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(start);
      clearTimeout(timeout);
      controller.abort();
    };
  }, [resource, attempt]);
  return { ...state, reload() { setState({loading: true}); retry(n => n + 1); } };
}

export function useProducts() {
  const products = useResource("products");
  const drinks = useResource("beverages");
  const categories = useResource("categories");
  const site = useResource("settings");
  const [seed] = useState(Math.random);

  const catalogDesserts = useMemo(() => (products.data?.products || empty)
    .filter(p => p.productType === "dessert" && p.isActive && p.isPublic).map(localizedProduct), [products.data]);
  const heroDesserts = useMemo(() => catalogDesserts.filter(eligible), [catalogDesserts]);
  const resources = [products, drinks, categories, site];

  return {
    isHydrating: !!products.loading,
    loading: resources.some(r => r.loading),
    failures: resources.filter(r => r.error),
    heroDesserts,
    catalogDesserts,
    initialHeroIndex: Math.floor(seed * heroDesserts.length),
    beverages: drinks.data?.beverages || empty,
    categories: categories.data?.categories || empty,
    settings: site.data?.settings || {},
    branches: site.data?.branches || empty,
  };
}
