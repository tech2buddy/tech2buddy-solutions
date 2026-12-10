"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A swipeable row of full-width slides. Native scroll-snap does the swiping (smooth on every
 * phone, no library); it moves on by itself every 6 seconds until the shopper touches it.
 */
export default function Slides({ count, children, className = "" }: { count: number; children: React.ReactNode; className?: string }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || count < 2) return;
    const t = setInterval(() => {
      const el = row.current;
      if (!el || document.hidden) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % count;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, 6000);
    return () => clearInterval(t);
  }, [held, count]);

  return (
    <div className={`relative ${className}`}>
      <div
        ref={row}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onPointerDown={() => setHeld(true)}
        onTouchStart={() => setHeld(true)}
        className="flex touch-pan-x touch-pan-y snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {count > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                setHeld(true);
                row.current?.scrollTo({ left: i * row.current.clientWidth, behavior: "smooth" });
              }}
              className={`pointer-events-auto h-1.5 rounded-full bg-white shadow transition-all ${i === at ? "w-6" : "w-1.5 opacity-60"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
