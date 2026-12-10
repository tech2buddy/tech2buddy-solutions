"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Standing } from "@/lib/hq/figures";
import { Chevron, inputCls, Pill, Tabs } from "@/components/admin/ui";

/** Pieces only HQ needs; everything else comes from the shared admin parts. */

export const standingName: Record<Standing, string> = { selling: "Selling", quiet: "Quiet", setup: "Setting up", stuck: "Stuck", paused: "Paused", closed: "Closed" };
const tone = { selling: "green", quiet: "grey", setup: "blue", stuck: "amber", paused: "red", closed: "grey" } as const;
export const StandingPill = ({ is }: { is: Standing }) => <Pill tone={tone[is]}>{standingName[is]}</Pill>;

/** The time this screen opened. Read once, so the page doesn't change under you. */
export function useNow() {
  const [now] = useState(() => Date.now());
  return now;
}

/**
 * The picked tab, kept in the address so links and the back button land on it.
 * Only the address changes, not the page, so switching is instant.
 */
export function useView<T extends string>(all: readonly T[]): [T, (v: T) => void] {
  const wanted = useSearchParams().get("view");
  const set = (v: T) => {
    const q = new URLSearchParams(window.location.search);
    if (v === all[0]) q.delete("view");
    else q.set("view", v);
    window.history.replaceState(null, "", `${window.location.pathname}${q.size ? `?${q}` : ""}`);
  };
  return [all.find((v) => v === wanted) ?? all[0], set];
}

/** Splits a long page into short ones. What's under the picked tab fades in. */
export function Views<T extends string>({ value, onChange, items, children }: { value: T; onChange: (v: T) => void; items: { v: T; label: string; n?: number }[]; children: React.ReactNode }) {
  return (
    <>
      <div className="my-4">
        <Tabs value={value} onChange={onChange} items={items} />
      </div>
      <div key={value} className="a-view">
        {children}
      </div>
    </>
  );
}

/** A long list a piece at a time, so the page stays short and has one scrollbar. */
export function useMore<T>(list: T[], step: number) {
  const [n, setN] = useState(step);
  const left = list.length - n;
  return {
    shown: list.slice(0, n),
    more:
      left > 0 ? (
        <button type="button" onClick={() => setN(n + step)} className="block h-12 w-full border-t border-line text-center text-[14px] font-semibold text-blue transition-colors hover:bg-black/[0.02] active:bg-black/[0.05] dark:hover:bg-white/[0.04]">
          Show {Math.min(left, step)} more
        </button>
      ) : null,
  };
}

export type Figure = { label: string; value: React.ReactNode; sub?: React.ReactNode; delta?: number; href?: string };

/** The page's main numbers in one card: two by two on phones, side by side on computers. */
export function Figures({ items, className = "" }: { items: Figure[]; className?: string }) {
  return (
    <div className={`a-card overflow-hidden rounded-[20px] ${className}`}>
      <div className={`grid grid-cols-2 gap-px bg-[var(--line)] ${items.length === 4 ? "lg:grid-cols-4" : items.length === 3 ? "lg:grid-cols-3" : ""}`}>
        {items.map((f) => {
          const body = (
            <>
              <span className="block truncate text-[13px] text-muted">{f.label}</span>
              <span className="mt-0.5 block truncate font-display text-[22px] font-semibold tracking-[-0.02em] tabular-nums md:text-[26px]">{f.value}</span>
              {(f.sub || f.delta !== undefined) && (
                <span className="block truncate text-[12.5px] text-muted">
                  {f.delta !== undefined && <Change by={f.delta} />}
                  {f.sub}
                </span>
              )}
            </>
          );
          const cls = "block min-w-0 bg-[var(--card)] px-4 py-3.5 md:px-5 md:py-4 odd:last:col-span-2 lg:odd:last:col-span-1";
          return f.href ? (
            <Link key={f.label} href={f.href} className={`${cls} transition-colors hover:bg-[color-mix(in_srgb,var(--card),var(--ink)_3%)] active:bg-[color-mix(in_srgb,var(--card),var(--ink)_6%)]`}>
              {body}
            </Link>
          ) : (
            <div key={f.label} className={cls}>
              {body}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const Change = ({ by }: { by: number }) => (
  <span className={`mr-1.5 font-semibold ${by >= 0 ? "text-[#0b6b3a] dark:text-[#6ee7b7]" : "text-[#b42318] dark:text-[#ffb4ab]"}`}>
    {by >= 0 ? "↑" : "↓"} {Math.abs(Math.round(by))}%
  </span>
);

/** A line in a list: name and detail on the left, a figure on the right. */
export function Row({ href, title, sub, end }: { href: string; title: React.ReactNode; sub?: React.ReactNode; end?: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="flex min-h-[60px] items-center gap-3 px-4 py-2.5 transition-colors duration-150 hover:bg-black/[0.03] active:bg-black/[0.06] dark:hover:bg-white/[0.04] md:px-5"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium md:text-[14.5px]">{title}</span>
          {sub && <span className="block truncate text-[13px] text-muted">{sub}</span>}
        </span>
        {end && <span className="shrink-0 text-right text-[14px] tabular-nums">{end}</span>}
        <Chevron className="!ml-0" />
      </Link>
    </li>
  );
}

export const listCls = "divide-y divide-[var(--line)]";
export const areaCls = `${inputCls} !h-auto resize-none py-2.5`;

/** Label on the left, value on the right. */
export function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-[14px]">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-right font-medium">{children}</dd>
    </div>
  );
}
