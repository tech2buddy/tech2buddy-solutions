"use client";

import { useState } from "react";
import { Roll } from "@/components/admin/ui";
import { rand, sum } from "@/lib/money";

/** The one number that matters, big, over 30 days of bars. Slide along the bars to read a day. */
export default function Hero({ sold, dayName }: { sold: number[]; dayName: (i: number) => string }) {
  const [day, setDay] = useState<number | null>(null);
  const week = sum(sold.slice(-7));
  const before = sum(sold.slice(-14, -7));
  const change = before ? Math.round(((week - before) / before) * 100) : undefined;
  const top = Math.max(...sold, 1);
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setDay(Math.max(0, Math.min(sold.length - 1, Math.floor(((e.clientX - r.left) / r.width) * sold.length))));
  };
  return (
    <section className="flex flex-col rounded-[24px] bg-[#1d1d1f] p-5 text-[#fff] md:p-6">
      <p className="text-[14px] font-medium text-[#ffffffa6]">Sold by all stores</p>
      <p className="mt-1 font-display text-[44px] font-bold leading-none tracking-[-0.035em] tabular-nums md:text-[52px]">
        {day === null ? <Roll text={rand(week)} /> : rand(sold[day])}
      </p>
      <p className="mt-2 text-[14px] text-[#ffffffa6]">
        {day === null ? (
          <>
            Last 7 days
            {change !== undefined && (
              <span className={`ml-2 font-semibold ${change >= 0 ? "text-[#6ee7b7]" : "text-[#ffb4ab]"}`}>
                {change >= 0 ? "↑" : "↓"} {Math.abs(change)}%
              </span>
            )}
          </>
        ) : (
          dayName(day)
        )}
      </p>
      <div
        className="mt-5 flex h-[96px] touch-pan-y items-end gap-[3px] md:h-auto md:min-h-[130px] md:flex-1 md:gap-1"
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={() => setDay(null)}
        onPointerUp={(e) => e.pointerType === "touch" && setDay(null)}
        onPointerCancel={() => setDay(null)}
        role="img"
        aria-label={`Sold each day for 30 days. Last 7 days: ${rand(week)}`}
      >
        {sold.map((v, i) => (
          <span key={i} className="flex h-full flex-1 items-end">
            <span
              className={`a-grow block w-full rounded-[4px] transition-colors duration-200 ${(day === null ? i >= sold.length - 7 : i === day) ? "bg-[#5b7cff]" : "bg-[#ffffff2e]"}`}
              style={{ height: `${Math.max(4, (v / top) * 100)}%`, animationDelay: `${i * 14}ms` }}
            />
          </span>
        ))}
      </div>
    </section>
  );
}
