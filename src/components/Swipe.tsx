"use client";

import { Children, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

/**
 * On phones: a sideways rail. Cards snap into place, the next one peeks in from the edge,
 * and the dots underneath follow your thumb (tap one to jump).
 * From `bp` up it turns back into an ordinary grid (pass its columns in `grid`).
 * So a stack of tall cards becomes one card-height on a phone, instead of five screens of scrolling.
 */

type Bp = "sm" | "md" | "lg";

// Full class names (Tailwind only sees whole strings)
const railReset: Record<Bp, string> = {
  sm: "sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0 sm:mt-0",
  md: "md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 md:pt-0 md:mt-0",
  lg: "lg:mx-0 lg:grid lg:overflow-visible lg:px-0 lg:pb-0 lg:pt-0 lg:mt-0",
};
const itemReset: Record<Bp, string> = {
  sm: "sm:w-auto sm:max-w-none",
  md: "md:w-auto md:max-w-none",
  lg: "lg:w-auto lg:max-w-none",
};
const hideFrom: Record<Bp, string> = { sm: "sm:hidden", md: "md:hidden", lg: "lg:hidden" };

export default function Swipe({
  children,
  bp = "md",
  grid = "",
  item = "w-[82%] max-w-[340px]",
  className = "",
  label = "Cards",
}: {
  children: React.ReactNode;
  bp?: Bp;
  grid?: string; // e.g. "md:grid-cols-3 md:gap-4"
  item?: string; // card width on phones
  className?: string;
  label?: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const items = Children.toArray(children);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const first = el.children[0] as HTMLElement | undefined;
        if (!first) return;
        const step = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "12");
        // at the very end, light the last dot even if the last card can't reach the start edge
        const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
        setAt(end ? el.children.length - 1 : Math.round(el.scrollLeft / step));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (i: number) => {
    const el = rail.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - 20, behavior: "smooth" });
  };

  return (
    <div className={`min-w-0 ${className}`}>
      <div
        ref={rail}
        role="region"
        aria-label={label}
        className={`no-scrollbar relative -mx-5 flex touch-pan-x touch-pan-y snap-x snap-proximity scroll-px-5 gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-5 pb-2 pt-2 -mt-2 ${railReset[bp]} ${grid}`}
      >
        {items.map((c, i) => (
          <div key={i} className={`shrink-0 snap-start ${item} ${itemReset[bp]}`}>
            {c}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className={`mt-4 flex items-center justify-center gap-1.5 ${hideFrom[bp]}`}>
          {items.map((_, i) => (
            <button key={i} type="button" onClick={() => go(i)} aria-label={`Show card ${i + 1} of ${items.length}`} className="grid h-6 place-items-center px-0.5">
              <motion.span
                className="block h-1.5 rounded-full"
                animate={{ width: i === at ? 22 : 6, backgroundColor: i === at ? "#2f5bff" : "rgba(0,0,0,0.15)" }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
