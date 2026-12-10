"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Smooths the mouse wheel on computers. Touch screens already scroll smoothly by themselves,
 * so they're left alone, and so is anyone who asked their device for less motion.
 */
export default function Smooth() {
  const lenis = useRef<Lenis | null>(null);
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({
      autoRaf: true,
      duration: 0.75, // short, so it glides but never lags behind your hand
      // lists, dialogs and boxes with their own scrolling keep it
      prevent: (n) => !!n.closest(".admin-fade, .a-scroll, aside, textarea, [data-lenis-prevent]"),
    });
    lenis.current = l;
    return () => {
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // a new page starts at the top, even if the last one was still gliding
  useEffect(() => {
    lenis.current?.stop();
    lenis.current?.start();
  }, [path]);

  return null;
}
