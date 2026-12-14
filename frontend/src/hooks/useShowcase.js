import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";

const wrap = (index, length) => (index + length) % length;

// The live slide stays in place until the other layer is decoded.
// While moving, coalesce input into one destination instead of playing a backlog.
export function useShowcase(items, initialIndex, reduced, liquid = false) {
  const [index, setIndex] = useState(initialIndex);
  const [move, setMove] = useState(null);
  const [ready, setReady] = useState(false);
  const position = useRef(initialIndex);
  const destination = useRef(initialIndex);
  const direction = useRef(1);
  const busy = useRef(false);
  const gesture = useRef(null);
  const stage = useRef(null);
  const copy = useRef(null);

  function advance() {
    if (busy.current || destination.current === position.current) return;
    if (reduced) {
      position.current = destination.current;
      setIndex(position.current);
      return;
    }
    busy.current = true;
    setReady(liquid);
    setMove({ from: position.current, to: destination.current, direction: direction.current });
  }

  function goTo(to, step = Math.sign(to - destination.current)) {
    if (items.length < 2 || !step) return;
    destination.current = wrap(to, items.length);
    direction.current = Math.sign(step);
    advance();
  }

  function change(step) {
    goTo(destination.current + step, step);
  }

  useLayoutEffect(() => {
    if (!move || !ready) return;
    const [outgoing, incoming] = stage.current.querySelectorAll("[data-actor]");
    const panel = copy.current;
    const finish = () => {
      position.current = move.to;
      setIndex(move.to);
      setMove(null);
      busy.current = false;
      advance();
    };
    if (reduced || !outgoing || !incoming) {
      finish();
      return;
    }

    const distance = move.direction * Math.min(stage.current.clientWidth * .115, 82);
    const tl = gsap.timeline({onComplete: finish});
    if (liquid) {
      tl.to(incoming, { opacity: 1, duration: .52, ease: "sine.inOut" }, 0)
        .to(outgoing, { opacity: 0, duration: .22 }, .34);
    } else {
      tl.to(outgoing, { x: -distance, y: -7, scale: .96, opacity: 0, duration: .31, ease: "power2.in" }, 0)
        .fromTo(incoming, { x: distance, y: -10, scale: .965, opacity: 0 },
          { x: 0, y: 0, scale: 1, opacity: 1, duration: .46, ease: "power3.out" }, .22);
    }
    tl.to(panel, { y: -9, opacity: 0, duration: .2, ease: "power2.in" }, .055)
      .call(() => setIndex(move.to), [], .27)
      .fromTo(panel, { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: .33, ease: "power2.out", immediateRender: false }, .29);
    return () => {
      tl.kill();
      gsap.set([outgoing, incoming, panel], { clearProps: "transform,opacity" });
    };
  }, [move, ready, reduced]);

  function release(event, cancel = false) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    const dx = event.clientX - drag.start;
    const fast = Math.abs(dx) >= 32 && Math.abs(dx) / Math.max(1, event.timeStamp - drag.time) > .5;
    const commit = !cancel && drag.axis === "x" &&
      (Math.abs(dx) >= Math.max(44, stage.current.clientWidth * .11) || fast);
    stage.current.removeAttribute("data-drag");
    if (commit) change(dx < 0 ? 1 : -1);
  }

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    function reset() {
      gesture.current = null;
      node.removeAttribute("data-drag");
      node.style.removeProperty("--drag");
    }
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);

  const events = {
    onKeyDown(event) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        change(event.key === "ArrowRight" ? 1 : -1);
      }
    },
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0 || busy.current || items.length < 2) return;
      gesture.current = { id: event.pointerId, start: event.clientX, top: event.clientY, time: event.timeStamp };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event) {
      const drag = gesture.current;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.start;
      const dy = event.clientY - drag.top;
      if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 7)
        drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (drag.axis !== "x" || reduced) return;
      const node = event.currentTarget;
      const travel = Math.tanh(dx / 110) * (liquid ? 1.6 : 5);
      node.dataset.drag = "true";
      node.style.setProperty("--drag", travel + "%");
    },
    onPointerUp: event => release(event),
    onLostPointerCapture: event => release(event, true),
    onPointerCancel: event => release(event, true),
  };

  return {
    index, current: items[index], move, stage, copy, events, change, goTo,
    actors: move ? [items[move.from], items[move.to]] : [items[index]],
    onReady: () => setReady(true),
  };
}
