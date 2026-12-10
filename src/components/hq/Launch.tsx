"use client";

import { useState } from "react";
import { Card, Page } from "@/components/admin/ui";
import { launchCount, launchList } from "@/lib/hq/launch";
import { tick, useHq } from "@/lib/hq/store";
import { Views } from "./parts";

/** The list to finish before real sellers come in. */
export default function Launch() {
  const { launch } = useHq();
  const left = (g: (typeof launchList)[number]) => g.items.filter((i) => !launch.includes(i.id)).length;
  const [view, setView] = useState(() => (launchList.find((g) => left(g) > 0) ?? launchList[0]).group);
  const group = launchList.find((g) => g.group === view) ?? launchList[0];
  return (
    <Page title="Before we open" back={{ href: "/hq", label: "Home" }}>
      <div className="a-card rounded-[20px] p-4 md:p-5">
        <p className="font-display text-[34px] font-bold leading-none tracking-[-0.03em] tabular-nums">
          {launch.length} <span className="text-[17px] font-semibold tracking-normal text-muted">of {launchCount} done</span>
        </p>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
          <div className="h-full rounded-full bg-blue transition-[width] duration-500" style={{ width: `${(launch.length / launchCount) * 100}%` }} />
        </div>
      </div>
      <Views value={view} onChange={setView} items={launchList.map((g) => ({ v: g.group, label: g.group, n: left(g) }))}>
        <Card>
          <ul className="-my-1">
            {group.items.map((i) => {
              const on = launch.includes(i.id);
              return (
                <li key={i.id}>
                  <label className="-mx-2 flex cursor-pointer items-start gap-3 rounded-xl px-2 py-2.5 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                    <input type="checkbox" className="mt-px h-5 w-5 shrink-0 accent-[var(--blue)]" checked={on} onChange={() => tick(i.id, i.what, !on)} />
                    <span className="min-w-0 text-[15px] leading-snug md:text-[14.5px]">
                      <span className={on ? "text-muted line-through" : "font-medium"}>{i.what}</span>
                      {!on && <span className="mt-0.5 block text-[13px] text-muted">{i.why}</span>}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Card>
        {view === "Law" && <p className="mt-3 px-1 text-[13px] text-muted">Have a lawyer check this part.</p>}
      </Views>
    </Page>
  );
}
