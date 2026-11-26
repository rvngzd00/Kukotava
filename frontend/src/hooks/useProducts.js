import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchPublicBeverages,
  fetchPublicCategories,
  fetchPublicProducts,
  fetchPublicSettings,
} from "../api/client";
import { getBestProductUrl, preloadImage } from "./useImagePreloader";

function isHeroEligibleDessert(item) {
  return (
    item &&
    item.productType === "dessert" &&
    item.isActive === true &&
    item.isPublic === true &&
    item.isAvailable === true &&
    Boolean(item.media?.hasImage)
  );
}

export function useProducts() {
  const [status, setStatus] = useState("loading");
  const [allProducts, setAllProducts] = useState([]);
  const [beverages, setBeverages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [branches, setBranches] = useState([]);
  const [initialHeroIndex, setInitialHeroIndex] = useState(0);

  const didPickRandomRef = useRef(false);

  const loadData = useCallback(async () => {
    setStatus("loading");
    try {
      const useBoot = !import.meta.env.VITE_API_BASE_URL && !didPickRandomRef.current && window.__KUKOTAVA_BOOT__;
      const boot = useBoot ? window.__KUKOTAVA_BOOT__ : null;
      if (boot) {
        window.__KUKOTAVA_BOOT__ = null;
      }

      const [prodBoot, bevJson, catJson, setJson] = await Promise.all([
        boot ? boot.productsPromise : fetchPublicProducts().then((json) => ({ json, chosenHeroId: null })),
        boot ? boot.beveragesPromise : fetchPublicBeverages(),
        boot ? boot.categoriesPromise : fetchPublicCategories(),
        boot ? boot.settingsPromise : fetchPublicSettings(),
      ]);

      const fetchedProducts = prodBoot.json?.products || [];
      const fetchedBeverages = bevJson.beverages || [];
      const fetchedCategories = catJson.categories || [];
      const eligible = fetchedProducts.filter(isHeroEligibleDessert);

      let chosenIdx = 0;
      if (!didPickRandomRef.current && eligible.length > 0) {
        didPickRandomRef.current = true;
        const bootIdx = prodBoot.chosenHeroId
          ? eligible.findIndex((p) => p.id === prodBoot.chosenHeroId)
          : -1;
        chosenIdx = bootIdx >= 0 ? bootIdx : Math.floor(Math.random() * eligible.length);
      }

      const activeHeroItem = eligible[chosenIdx];
      const heroDessertUrl = getBestProductUrl(activeHeroItem);
      if (heroDessertUrl) {
        preloadImage(heroDessertUrl);
      }

      setAllProducts(fetchedProducts);
      setBeverages(fetchedBeverages);
      setCategories(fetchedCategories);
      setSettings(setJson.settings || {});
      setBranches(setJson.branches || []);
      setInitialHeroIndex(chosenIdx);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const heroDesserts = useMemo(
    () => allProducts.filter(isHeroEligibleDessert),
    [allProducts]
  );

  const catalogDesserts = useMemo(
    () => allProducts.filter((p) => p.productType === "dessert"),
    [allProducts]
  );

  return {
    status,
    reload: loadData,
    heroDesserts,
    catalogDesserts,
    allProducts,
    beverages,
    categories,
    settings,
    branches,
    initialHeroIndex,
  };
}
