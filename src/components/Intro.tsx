"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useAnimationControls } from "motion/react";
import Mark from "./Mark";

const KEY = "t2b-intro";
const SIZE = 120;

/**
 * First visit of a session: the mark draws itself, glances around, looks at you, blinks,
 * then flies into its place in the nav. Any click, key or scroll skips it.
 * Returning visitors (and reduced motion) never see it: a head script marks <html> first.
 */
export default function Intro() {
  const [on, setOn] = useState(true);
  const mark = useAnimationControls();
  const veil = useRef<HTMLDivElement>(null);
  const markBox = useRef<HTMLDivElement>(null);
  const eyes = useRef<{ look: (x: number, y: number) => void; blink: () => void } | null>(null);
  const flying = useRef(false);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains("intro-done")) {
      const t = setTimeout(() => setOn(false), 0);
      return () => clearTimeout(t);
    }

    const finish = () => {
      html.classList.add("intro-done");
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {}
      setOn(false);
    };

    const fly = async () => {
      if (flying.current) return;
      flying.current = true;
      eyes.current?.look(0, 0);
      // Land the mark's two eyes on the nav wordmark's "dd" eyes.
      const eyesEls = [...document.querySelectorAll("[data-nav-mark] svg")].slice(0, 2);
      const from = markBox.current?.getBoundingClientRect();
      if (veil.current) animate(veil.current, { opacity: 0 }, { duration: 0.6, delay: 0.15, ease: "easeOut" });
      if (eyesEls.length === 2 && from && from.width) {
        // ring centre inside each eye glyph (see EyeWordmark geometry: cx 260/640, cy 437/719)
        const ring = (el: Element) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + (260 / 640) * r.width, y: r.top + (437 / 719) * r.height };
        };
        const [a, b] = eyesEls.map(ring);
        const W = from.width;
        const s = (b.x - a.x) / ((24 / 64) * W); // mark eyes are 24 units apart in a 64 box
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const c = { x: from.left + W / 2, y: from.top + W / 2 };
        // Measurements are in screen pixels; the move happens inside the zoomed page (90% on desktop).
        const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
        await mark.start({
          x: (mid.x - c.x) / z,
          y: (mid.y - c.y - s * (-W / 32)) / z, // the mark's eyes sit 2/64 above its centre
          scale: s,
          opacity: [1, 1, 0],
          transition: { duration: 0.8, ease: [0.7, 0, 0.2, 1], opacity: { duration: 0.8, times: [0, 0.75, 1] } },
        });
      } else {
        await mark.start({ opacity: 0, transition: { duration: 0.3 } });
      }
      finish();
    };

    // kept short: one glance and a blink, then it gets out of the way
    const timers = [
      setTimeout(() => eyes.current?.look(1, -0.1), 1050),
      setTimeout(() => {
        eyes.current?.look(0, 0.15);
        eyes.current?.blink();
      }, 1300),
      setTimeout(fly, 1550),
    ];
    const skip = () => fly();
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, [mark]);

  if (!on) return null;

  return (
    <div className="t2b-intro fixed inset-0 z-[100]" aria-hidden>
      <div ref={veil} className="absolute inset-0 bg-white" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center">
          <motion.div ref={markBox} animate={mark} style={{ width: SIZE, height: SIZE }}>
            <Mark size={SIZE} draw track={false} blink={false} lookRef={eyes} />
          </motion.div>
          <motion.p
            className="font-display mt-6 text-[28px] font-semibold tracking-[-0.035em] text-ink"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: [0, 1, 1, 0], y: [8, 0, 0, -4] }}
            transition={{ duration: 1.6, times: [0, 0.2, 0.85, 1], delay: 0.4 }}
          >
            Tech<span className="opacity-40">2</span>Buddy
          </motion.p>
        </div>
      </div>
    </div>
  );
}
