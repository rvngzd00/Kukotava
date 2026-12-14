import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";

const wrap = (index, length) => (index + length) % length;
const travel = width => Math.min(width * .16, 110);

function recenter(drag) {
  if (!drag?.target) return;
  gsap.to(drag.target, {
    x: 0, duration: .22, ease: "power2.out", overwrite: "auto",
    // A new drag can interrupt this tween before it reaches the centre.
    onComplete: () => gsap.set(drag.target, { clearProps: "transform" }),
  });
}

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
    recenter(gesture.current);
    gesture.current = null;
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

    const distance = move.direction * travel(stage.current.clientWidth);
    const tl = gsap.timeline({onComplete: finish});
    if (liquid) {
      tl.to(incoming, { opacity: 1, duration: .52, ease: "sine.inOut" }, 0)
        .to(outgoing, { opacity: 0, duration: .22 }, .34);
    } else {
      // Continue from the dragged position while the next image fades in.
      tl.to(outgoing, { x: -distance, scale: .97, duration: .28, ease: "power1.out", overwrite: "auto" }, 0)
        .to(outgoing, { opacity: 0, duration: .26, ease: "power1.in" }, 0)
        .fromTo(incoming, { x: distance, scale: .97, opacity: 0 },
          { x: 0, scale: 1, opacity: 1, duration: .38, ease: "power2.out" }, .16);
    }
    tl.to(panel, { y: -9, opacity: 0, duration: .18, ease: "power2.in" }, .02)
      .call(() => setIndex(move.to), [], .21)
      .fromTo(panel, { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: .3, ease: "power2.out", immediateRender: false }, .23);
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
    const distance = Math.abs(dx);
    const horizontal = drag.axis !== "y" && distance > Math.abs(event.clientY - drag.top) * 1.2;
    const threshold = Math.min(56, Math.max(32, drag.width * .1));
    const flick = distance >= 24 && distance / Math.max(1, event.timeStamp - drag.time) > .5;
    const commit = !cancel && horizontal && (distance >= threshold || flick);
    if (!commit || liquid) recenter(drag);
    if (commit) change(dx < 0 ? 1 : -1);
  }

  useLayoutEffect(() => {
    function reset() {
      if (!gesture.current || stage.current.clientWidth === gesture.current.width) return;
      recenter(gesture.current);
      gesture.current = null;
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
      if (!event.isPrimary || event.button !== 0 || gesture.current || items.length < 2) return;
      gesture.current = {
        id: event.pointerId, start: event.clientX, top: event.clientY,
        time: event.timeStamp, width: event.currentTarget.clientWidth,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event) {
      const drag = gesture.current;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.start;
      const dy = event.clientY - drag.top;
      if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 7) {
        if (Math.abs(dx) > Math.abs(dy) * 1.2) drag.axis = "x";
        else if (Math.abs(dy) > Math.abs(dx) * 1.2) drag.axis = "y";
      }
      // Count swipes during a transition without moving either animated layer.
      if (drag.axis !== "x" || reduced || busy.current) return;
      if (!drag.target) {
        drag.target = event.currentTarget.querySelector(liquid ? ".cup-drag" : "[data-actor]");
        gsap.killTweensOf(drag.target, "x");
      }
      const limit = travel(drag.width) * (liquid ? .14 : .72);
      gsap.set(drag.target, { x: limit * Math.tanh(dx / (liquid ? 110 : limit * 1.3)) });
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
