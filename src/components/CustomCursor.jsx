import React, { useEffect, useRef, useState } from "react";

const TARGETS = "a, button, [role='button'], .card-lift";

// Glowing dot with a trailing ring. Only for mouse users who accept motion.
const CustomCursor = () => {
  const dot = useRef(null);
  const ring = useRef(null);
  const [enabled] = useState(() =>
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (!enabled) return undefined;
    const root = document.documentElement;
    const pos = { x: 0, y: 0 };
    const lag = { x: 0, y: 0 };
    let seen = false;
    let raf = 0;
    const show = (on) => {
      root.classList.toggle("has-cursor", on);
      dot.current.style.opacity = ring.current.style.opacity = on ? 1 : 0;
    };
    const move = (e) => {
      if (e.pointerType === "touch") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!seen) { lag.x = pos.x; lag.y = pos.y; seen = true; }
      if (!raf) raf = requestAnimationFrame(tick);
      // Text fields keep their native caret; iframes never report movement.
      show(!e.target.closest?.("input, textarea, iframe"));
      ring.current.classList.toggle("is-over", Boolean(e.target.closest?.(TARGETS)));
    };
    const over = (e) => { if (e.target.tagName === "IFRAME") show(false); };
    const leave = () => show(false);
    const tick = () => {
      lag.x += (pos.x - lag.x) * 0.17;
      lag.y += (pos.y - lag.y) * 0.17;
      dot.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      ring.current.style.transform = `translate(${lag.x}px, ${lag.y}px)`;
      // Sleep once the ring has caught up; the next movement wakes it.
      raf = Math.hypot(pos.x - lag.x, pos.y - lag.y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("mouseover", over);
    root.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseover", over);
      root.removeEventListener("mouseleave", leave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true">
      <div ref={ring} className="cursor-ring"><span /></div>
      <div ref={dot} className="cursor-dot"><span /></div>
    </div>
  );
};

export default CustomCursor;
