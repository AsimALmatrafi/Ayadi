import { useEffect, useRef, type RefObject } from "react";

/** Adds .play once an element scrolls into view, so entrance motion runs once and only when it can be seen. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return void el.classList.add("play");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("play");
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/**
 * Writes how far an element has scrolled past the top of the screen (0 → 1) into its --p
 * custom property. CSS turns that into parallax or a change of scene. One rAF per frame at most,
 * and nothing at all when the person prefers reduced motion.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, reduced: boolean, extra?: (p: number, el: HTMLElement) => void, deps: unknown[] = []) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const r = el.getBoundingClientRect();
      const p = reduced ? 0 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height * 0.8)));
      el.style.setProperty("--p", p.toFixed(3));
      extra?.(p, el);
    };
    apply();
    if (reduced) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(apply);
    };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, ...deps]);
}
