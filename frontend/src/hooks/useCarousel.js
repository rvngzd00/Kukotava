import { useCallback, useEffect, useRef, useState } from "react";

export function useCarousel({ items, initialIndex = 0, reducedMotion = false, transitionMs = 440 }) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [outgoingItem, setOutgoingItem] = useState(null);
  const [direction, setDirection] = useState(1);
  const [transitionTick, setTransitionTick] = useState(0);

  const itemsRef = useRef(items);
  const activeIndexRef = useRef(activeIndex);
  const timerRef = useRef(null);

  itemsRef.current = items;

  // Keep index valid if items length changes via live CMS update
  useEffect(() => {
    if (!items || items.length === 0) return;
    if (activeIndexRef.current >= items.length) {
      activeIndexRef.current = 0;
      setActiveIndex(0);
    }
  }, [items]);

  // Set initialIndex once when non-empty hydrated items arrive cleanly
  const didSyncInitialRef = useRef(false);
  useEffect(() => {
    if (!didSyncInitialRef.current && items.length > 0) {
      didSyncInitialRef.current = true;
      const clamped = Math.max(0, Math.min(initialIndex, items.length - 1));
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);
    }
  }, [items.length, initialIndex]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const goTo = useCallback(
    (targetIndex, stepDir = 1) => {
      const list = itemsRef.current;
      if (!list || list.length <= 1) return;

      const count = list.length;
      const currentIdx = activeIndexRef.current;
      const normalizedNext = ((targetIndex % count) + count) % count;
      if (normalizedNext === currentIdx) return;

      clearTimer();
      setOutgoingItem(list[currentIdx]);
      setDirection(stepDir);
      activeIndexRef.current = normalizedNext;
      setActiveIndex(normalizedNext);
      setTransitionTick((n) => n + 1);

      const duration = reducedMotion ? 160 : transitionMs;
      timerRef.current = window.setTimeout(() => {
        setOutgoingItem(null);
      }, duration);
    },
    [clearTimer, reducedMotion, transitionMs]
  );

  const next = useCallback(() => {
    goTo(activeIndexRef.current + 1, 1);
  }, [goTo]);

  const prev = useCallback(() => {
    goTo(activeIndexRef.current - 1, -1);
  }, [goTo]);

  const selectById = useCallback(
    (id) => {
      const list = itemsRef.current;
      const idx = list.findIndex((item) => item.id === id);
      if (idx === -1 || idx === activeIndexRef.current) return false;
      const stepDir = idx > activeIndexRef.current ? 1 : -1;
      goTo(idx, stepDir);
      return true;
    },
    [goTo]
  );

  const currentItem = items && items.length > 0 ? items[activeIndex] || items[0] : null;

  return {
    activeIndex,
    currentItem,
    outgoingItem,
    direction,
    transitionTick,
    isTransitioning: Boolean(outgoingItem),
    next,
    prev,
    goTo,
    selectById,
  };
}
