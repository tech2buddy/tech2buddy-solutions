"use client";

import Link from "next/link";
import { useState } from "react";
import Hero from "@/components/admin/Hero";
import { Card, Chevron, Page, Tabs } from "@/components/admin/ui";
import { cutOf, planIncome, salesOf, standing, waiting } from "@/lib/hq/figures";
import { launchCount, launchList } from "@/lib/hq/launch";
import { useHq, useHqRole } from "@/lib/hq/store";
import { rand, sum } from "@/lib/money";
import { ago } from "@/lib/when";
import { useOurStore } from "./OurStore";
import { Figures, listCls, Row, StandingPill, useNow, type Figure } from "./parts";

const few = 5; // to-dos shown before you ask for the rest

export default function Home() {
  const s = useHq();
  const { allowed } = useHqRole();
  const now = useNow();
  const ours = useOurStore();
  const [all, setAll] = useState(false);
  const [list, setList] = useState<"new" | "top">("new");
  const w = waiting(s, now);
  const count = (is: string) => s.stores.filter((x) => standing(x, now) === is).length;
  const open = s.stores.filter((x) => x.status !== "closed").length;
  const sold = Array.from({ length: 30 }, (_, i) => sum(s.stores.map((x) => x.sales[i] ?? 0)));
  const dayName = (i: number) => (i === 29 ? "Today" : new Date(now - (29 - i) * 86_400_000).toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "short" }));

  const figures: Figure[] = [
    { label: "Stores selling", value: count("selling"), sub: `of ${open}`, href: "/hq/stores" },
    ...(allowed("money")
      ? [
          { label: "Our percentage", value: rand(sum(s.stores.map((x) => cutOf(x)))), sub: "30 days", href: "/hq/money" },
          { label: "Plans", value: rand(planIncome(s.stores)), sub: "a month", href: "/hq/money" },
        ]
      : [{ label: "Setting up", value: count("setup") + count("stuck"), sub: "stores", href: "/hq/stores?view=setup" }]),
    ...(allowed("own") ? [{ label: "Our store", value: rand(ours.month), sub: ours.toDo ? `30 days, ${ours.toDo} to do` : "30 days", href: "/hq/our-store" }] : []),
  ];

  const todos = [
    { n: w.tickets, text: "Messages to answer", href: "/hq/support", show: allowed("support") },
    { n: w.down, text: "Services with a problem", href: "/hq/system", show: allowed("system") },
    { n: w.checks, text: "Stores to check and open", href: "/hq/safety", show: allowed("safety") },
    { n: w.cases, text: "New complaints", href: "/hq/safety?view=complaints", show: allowed("safety") },
    { n: w.privacy, text: "Privacy requests", href: "/hq/safety?view=privacy", show: allowed("safety") },
    { n: w.leads, text: "New leads", href: "/hq/leads", show: allowed("leads") },
    { n: w.stuck, text: "Stores stuck setting up", href: "/hq/stores?view=stuck", show: true },
    { n: w.failed, text: "Plan payments failed", href: "/hq/money?view=fix", show: allowed("money") },
    { n: w.splits, text: "Percentages to check", href: "/hq/money?view=fix", show: allowed("money") },
    { n: w.jobs, text: "Alerts and emails failed", href: "/hq/system?view=failed", show: allowed("system") },
  ].filter((t) => t.show && t.n > 0);

  const rows = [...s.stores].sort((a, b) => (list === "new" ? b.createdAt.localeCompare(a.createdAt) : salesOf(b) - salesOf(a))).slice(0, 5);
  const next = launchList.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group }))).filter((i) => !s.launch.includes(i.id));

  return (
    <Page home title="All stores">
      <div className="grid gap-3 md:gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Hero label="Sold by all stores" sold={sold} dayName={dayName} />
        <Card title="To do" flush>
          {todos.length ? (
            <>
              <ul className="pb-2">
                {(all ? todos : todos.slice(0, few)).map((t) => (
                  <li key={t.text}>
                    <Link href={t.href} className="flex h-[50px] items-center gap-3 px-4 transition-colors hover:bg-black/[0.03] active:bg-black/[0.06] dark:hover:bg-white/[0.04] md:px-5">
                      <span className="w-8 font-display text-[26px] font-bold leading-none tracking-tight tabular-nums">{t.n}</span>
                      <span className="min-w-0 flex-1 truncate text-[15px] md:text-[14.5px]">{t.text}</span>
                      <Chevron />
                    </Link>
                  </li>
                ))}
              </ul>
              {todos.length > few && (
                <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="block h-12 w-full border-t border-line text-center text-[14px] font-semibold text-blue">
                  {all ? "Show less" : `${todos.length - few} more`}
                </button>
              )}
            </>
          ) : (
            <p className="px-4 pb-8 pt-4 text-center text-[14px] text-muted">All caught up.</p>
          )}
        </Card>
      </div>

      <Figures items={figures} className="mt-3 md:mt-4" />

      <div className={`mt-3 grid items-start gap-3 md:mt-4 md:gap-4 ${allowed("team") ? "lg:grid-cols-[1.45fr_1fr]" : ""}`}>
        <Card flush className="min-w-0">
          <div className="flex items-center justify-between gap-3 px-3 pt-3 md:px-4 md:pt-4">
            <Tabs
              value={list}
              onChange={setList}
              items={[
                { v: "new", label: "Newest" },
                { v: "top", label: "Selling most" },
              ]}
            />
            <Link href="/hq/stores" className="pr-1 text-[14px] font-medium text-blue">
              All
            </Link>
          </div>
          <ul key={list} className={`${listCls} a-view mt-1`}>
            {rows.map((x) => (
              <Row
                key={x.id}
                href={`/hq/stores/view?id=${x.id}`}
                title={x.name}
                sub={list === "new" ? `${x.owner.name} · ${ago(x.createdAt)}` : x.owner.name}
                end={list === "new" ? <StandingPill is={standing(x, now)} /> : rand(salesOf(x))}
              />
            ))}
          </ul>
        </Card>

        {allowed("team") && (
          <Link href="/hq/launch" className="a-card a-press block min-w-0 rounded-[20px] p-4 md:p-5">
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-semibold">Before we open</span>
              <span className="text-[14px] tabular-nums text-muted">
                {s.launch.length} of {launchCount}
              </span>
            </span>
            <span className="mt-3 block h-2 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
              <span className="block h-full rounded-full bg-blue" style={{ width: `${(s.launch.length / launchCount) * 100}%` }} />
            </span>
            {next.length > 0 && (
              <span className="mt-4 hidden space-y-2.5 lg:block">
                {next.slice(0, 5).map((i) => (
                  <span key={i.id} className="flex gap-3 text-[14px]">
                    <span className="min-w-0 flex-1 truncate">{i.what}</span>
                    <span className="text-muted">{i.group}</span>
                  </span>
                ))}
              </span>
            )}
            {next[0] && <span className="mt-3 block truncate text-[14px] text-muted lg:hidden">Next: {next[0].what}</span>}
          </Link>
        )}
      </div>
    </Page>
  );
}
