"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Phones and tablets scroll natively. Lenis only smooths the mouse wheel, and its touch
    // listeners can't be passive, so on a touch screen every swipe waited for JavaScript and froze.
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = touch || reduce ? null : new Lenis({ duration: 1.15, smoothWheel: true });
    let id = 0;
    if (lenis) {
      const raf = (time: number) => {
        lenis.raf(time);
        id = requestAnimationFrame(raf);
      };
      id = requestAnimationFrame(raf);
    }

    // Smooth-scroll in-page anchor links
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href*='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const el = document.querySelector(url.hash);
      if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -96 });
      else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: reduce ? "auto" : "smooth" });
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("click", onClick);
      lenis?.destroy();
    };
  }, []);

  return <>{children}</>;
}
