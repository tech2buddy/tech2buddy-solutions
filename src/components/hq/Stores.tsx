"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { BarIcon, Btn, Card, Empty, inputCls, Page, plus, Tabs } from "@/components/admin/ui";
import { planOf } from "@/lib/admin/plans";
import { salesOf, standing, type Standing } from "@/lib/hq/figures";
import { useHq, useHqRole } from "@/lib/hq/store";
import { rand } from "@/lib/money";
import { ago } from "@/lib/when";
import { useOurStore } from "./OurStore";
import { listCls, Row, StandingPill, useMore, useNow } from "./parts";

const views: { v: string; label: string; is: Standing[] }[] = [
  { v: "all", label: "All", is: [] },
  { v: "selling", label: "Selling", is: ["selling"] },
  { v: "quiet", label: "Quiet", is: ["quiet"] },
  { v: "setup", label: "Setting up", is: ["setup", "stuck"] },
  { v: "stuck", label: "Stuck", is: ["stuck"] },
  { v: "paused", label: "Paused", is: ["paused", "closed"] },
];

export default function Stores() {
  const { stores } = useHq();
  const { allowed } = useHqRole();
  const now = useNow();
  const router = useRouter();
  const wanted = useSearchParams().get("view");
  const view = views.find((x) => x.v === wanted) ?? views[0];
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const fits = (v: (typeof views)[number]) => stores.filter((s) => !v.is.length || v.is.includes(standing(s, now)));
  const t = q.trim().toLowerCase();
  const list = fits(view)
    .filter((s) => !t || [s.name, s.address, s.domain, s.owner.name, s.owner.email].some((x) => x?.toLowerCase().includes(t)))
    .sort((a, b) => (sort === "sales" ? salesOf(b) - salesOf(a) : sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt)));
  const { shown, more } = useMore(list, 10);
  const ours = useOurStore();
  const open = (id: string) => `/hq/stores/view?id=${id}`;

  return (
    <Page
      title="Stores"
      sub={`${stores.filter((s) => s.status !== "closed").length} sellers on Tech2Buddy`}
      actions={
        allowed("manage") && (
          <Btn variant="primary" href="/hq/stores/new">
            Add a store
          </Btn>
        )
      }
      phoneAction={allowed("manage") && <BarIcon label="Add a store" href="/hq/stores/new" d={plus} />}
    >
      {allowed("own") && (
        <Card flush className="mb-3 md:mb-4">
          <ul>
            <Row
              href="/hq/our-store"
              title={ours.name}
              sub="Our own store. Pays no percentage."
              end={
                <>
                  {rand(ours.month)}
                  <span className="block text-[13px] text-muted">30 days</span>
                </>
              }
            />
          </ul>
        </Card>
      )}
      <Card flush>
        <div className="space-y-3 border-b border-line p-3 md:p-4">
          <Tabs
            value={view.v}
            onChange={(v) => window.history.replaceState(null, "", v === "all" ? "/hq/stores" : `/hq/stores?view=${v}`)}
            items={views.map((v) => ({ v: v.v, label: v.label, n: v.is.length ? fits(v).length : undefined }))}
          />
          <div className="flex gap-2">
            <input className={inputCls} placeholder="Search store or owner" aria-label="Search stores" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className={`${inputCls} !w-auto shrink-0`} aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="new">Newest</option>
              <option value="sales">Most sales</option>
              <option value="name">A to Z</option>
            </select>
          </div>
        </div>
        {!list.length ? (
          <Empty>No stores here.</Empty>
        ) : (
          <>
            {/* table (computer) */}
            <table className="hidden w-full text-left text-[14px] md:table">
              <thead className="text-[12.5px] text-muted shadow-[0_0.5px_0_var(--line)]">
                <tr>
                  <th className="py-2.5 pl-5 font-medium">Store</th>
                  <th className="py-2.5 font-medium">Plan</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 text-right font-medium">Sales, 30 days</th>
                  <th className="py-2.5 pl-8 font-medium">Last order</th>
                  <th className="py-2.5 pr-5 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((s) => (
                  <tr key={s.id} className="cursor-pointer border-b border-line last:border-0 hover:bg-black/[0.025]" onClick={() => router.push(open(s.id))}>
                    <td className="max-w-[260px] py-3 pl-5">
                      <Link href={open(s.id)} onClick={(e) => e.stopPropagation()} className="block truncate font-semibold">
                        {s.name}
                      </Link>
                      <span className="block truncate text-[13px] text-muted">{s.owner.name}</span>
                    </td>
                    <td className="py-3">{planOf(s.plan).name}</td>
                    <td className="py-3">
                      <StandingPill is={standing(s, now)} />
                    </td>
                    <td className="py-3 text-right font-medium tabular-nums">{rand(salesOf(s))}</td>
                    <td className="py-3 pl-8 text-muted">{s.recent[0] ? ago(s.recent[0].at) : "None yet"}</td>
                    <td className="py-3 pr-5 text-muted">{ago(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* list (phone) */}
            <ul className={`${listCls} md:hidden`}>
              {shown.map((s) => (
                <li key={s.id}>
                  <Link href={open(s.id)} className="block px-4 py-3 active:bg-black/[0.04]">
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate font-semibold">{s.name}</span>
                      <StandingPill is={standing(s, now)} />
                    </span>
                    <span className="mt-0.5 flex justify-between gap-3 text-[13.5px] text-muted">
                      <span className="truncate">
                        {s.owner.name} · {planOf(s.plan).name}
                      </span>
                      <span className="shrink-0 tabular-nums">{rand(salesOf(s))}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {more}
          </>
        )}
      </Card>
    </Page>
  );
}
