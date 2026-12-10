"use client";

import { useEffect, useState } from "react";

/** Days, hours, minutes and seconds left until the end of `ends` (YYYY-MM-DD, end of that day). */
export default function Countdown({ ends }: { ends: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  const end = new Date(ends + "T23:59:59").getTime();
  const left = now === null || Number.isNaN(end) ? 0 : Math.max(0, end - now);
  const parts = [
    [Math.floor(left / 86400000), "days"],
    [Math.floor(left / 3600000) % 24, "hrs"],
    [Math.floor(left / 60000) % 60, "min"],
    [Math.floor(left / 1000) % 60, "sec"],
  ] as const;
  return (
    <div className="flex gap-2" aria-label="Time left">
      {parts.map(([n, l]) => (
        <span key={l} className="w-14 py-2 text-center [border-radius:var(--s-card)] @3xl:w-16" style={{ background: "color-mix(in srgb, currentColor 12%, transparent)" }}>
          <span className="block text-[22px] font-semibold leading-none tabular-nums">{now === null ? "–" : String(n).padStart(2, "0")}</span>
          <span className="mt-1 block text-[10.5px] uppercase tracking-[0.12em] opacity-75">{l}</span>
        </span>
      ))}
    </div>
  );
}
