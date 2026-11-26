import { useEffect } from "react";

const PRELOADED_CACHE = new Set();

export function preloadImage(url) {
  if (!url || PRELOADED_CACHE.has(url)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      PRELOADED_CACHE.add(url);
      resolve();
    };
    img.onerror = () => resolve();
    img.src = url;
  });
}

export function getBestProductUrl(item) {
  if (!item?.media?.hasImage) return null;
  if (item.media.isCustomUpload) return item.media.fallback;
  return item.imageSlug ? `/media/products/${item.imageSlug}-480.avif` : item.media.fallback;
}

export function useImagePreloader(items, activeIndex) {
  useEffect(() => {
    if (!items || items.length === 0) return undefined;
    const count = items.length;
    const prevIdx = (activeIndex - 1 + count) % count;
    const nextIdx = (activeIndex + 1) % count;

    const urls = [
      getBestProductUrl(items[prevIdx]),
      getBestProductUrl(items[nextIdx]),
    ].filter(Boolean);

    const timer = window.setTimeout(() => {
      urls.forEach((url) => {
        preloadImage(url);
      });
    }, 450);

    return () => window.clearTimeout(timer);
  }, [items, activeIndex]);
}
