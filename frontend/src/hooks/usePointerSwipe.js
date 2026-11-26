import { useCallback, useRef, useState } from "react";

export function usePointerSwipe({ onSwipeLeft, onSwipeRight, threshold = 42, enabled = true }) {
  const startRef = useRef(null);
  const [dragOffset, setDragOffset] = useState(0);

  const reset = useCallback(() => {
    startRef.current = null;
    setDragOffset(0);
  }, []);

  const onPointerDown = useCallback(
    (e) => {
      if (!enabled) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target.closest("button, a, input, select, summary")) return;

      startRef.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        lockedAxis: null,
      };
    },
    [enabled]
  );

  const onPointerMove = useCallback(
    (e) => {
      const s = startRef.current;
      if (!s || s.id !== e.pointerId) return;

      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;

      if (!s.lockedAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        s.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      }

      if (s.lockedAxis === "y") {
        reset();
        return;
      }

      if (s.lockedAxis === "x") {
        // Subtle tactile follow capped at +-36px so plate remains solidly anchored
        const clamped = Math.max(-36, Math.min(36, dx * 0.25));
        setDragOffset(clamped);
      }
    },
    [reset]
  );

  const onPointerUp = useCallback(
    (e) => {
      const s = startRef.current;
      if (!s || s.id !== e.pointerId) return;
      const dx = e.clientX - s.x;
      const axis = s.lockedAxis;
      reset();

      if (axis === "y") return;
      if (dx <= -threshold) {
        onSwipeLeft?.();
      } else if (dx >= threshold) {
        onSwipeRight?.();
      }
    },
    [onSwipeLeft, onSwipeRight, reset, threshold]
  );

  const onPointerCancel = useCallback(() => {
    reset();
  }, [reset]);

  return {
    dragOffset,
    swipeHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
  };
}
