"use client";

import { useState } from "react";
import type { Standing } from "@/lib/hq/figures";
import { inputCls, Pill } from "@/components/admin/ui";

export { Figures, listCls, Row, useMore, useView, Views, type Figure } from "@/components/admin/views";

/** Pieces only HQ needs; everything else comes from the shared admin parts. */

export const standingName: Record<Standing, string> = { selling: "Selling", quiet: "Quiet", setup: "Setting up", stuck: "Stuck", paused: "Paused", closed: "Closed" };
const tone = { selling: "green", quiet: "grey", setup: "blue", stuck: "amber", paused: "red", closed: "grey" } as const;
export const StandingPill = ({ is }: { is: Standing }) => <Pill tone={tone[is]}>{standingName[is]}</Pill>;

/** The time this screen opened. Read once, so the page doesn't change under you. */
export function useNow() {
  const [now] = useState(() => Date.now());
  return now;
}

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
