"use client";

import { Locked, usePlan } from "./Plan";
import { sum } from "@/lib/money";
import { useState } from "react";
import { dailySessions, devices, trafficSources, useLiveVisitors } from "@/lib/admin/live";
import { rand, useAdmin } from "@/lib/admin/store";
import SAMap from "./SAMap";
import { BarChart, Card, Page, Roll, Tabs } from "./ui";
import { Figures, useView } from "./views";

function Bars({ rows, value }: { rows: { label: string; v: number; note?: string }[]; value: (v: number) => string }) {
  const max = Math.max(...rows.map((r) => r.v), 1);
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="text-[13.5px]">
          <div className="mb-1 flex justify-between gap-3">
            <span className="truncate">{r.label}</span>
            <span className="shrink-0 font-medium">
              {value(r.v)}
              {r.note && <span className="ml-1.5 font-normal text-muted">{r.note}</span>}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/10">
            <div className="h-full rounded-full bg-blue" style={{ width: `${(r.v / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

const feedColour: Record<string, string> = {
  arrived: "bg-[#2f5bff]",
  browsing: "bg-[#2f5bff]",
  cart: "bg-[#f5a524]",
  checkout: "bg-[#f5a524]",
  purchased: "bg-[#16a34a]",
};

function since(at: number) {
  const s = Math.max(0, Math.round((Date.now() - at) / 1000));
  return s < 10 ? "now" : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m`;
}

function LiveView() {
  const { visitors, events } = useLiveVisitors();
  const inSA = visitors.filter((v) => v.country === "South Africa");
  const abroad = Object.entries(visitors.filter((v) => v.country !== "South Africa").reduce<Record<string, number>>((m, v) => ((m[v.country] = (m[v.country] ?? 0) + 1), m), {}));
  const count = (k: string) => visitors.filter((v) => v.stage === k).length;

  return (
    <Card flush>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 md:px-5">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#16a34a] opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#16a34a]" />
          </span>
          Live view
        </h2>
        <span className="text-[12.5px] text-muted">People on the site in the last 5 minutes</span>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px]">
        <div className="px-2 pb-3 pt-1 md:px-4">
          <SAMap visitors={inSA} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-2 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2f5bff]" /> Visitors
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#f5a524]" /> Cart or checkout
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#16a34a]" /> Just bought
            </span>
            {abroad.length > 0 && <span className="ml-auto">Outside SA: {abroad.map(([c, n]) => `${c} ${n}`).join(" · ")}</span>}
          </div>
        </div>

        <div className="border-t border-line lg:border-l lg:border-t-0">
          <div className="grid grid-cols-4 divide-x divide-[var(--line)] border-b border-line text-center lg:grid-cols-2 lg:divide-x-0">
            {[
              { n: visitors.length, l: "On site" },
              { n: count("cart"), l: "In cart" },
              { n: count("checkout"), l: "Checking out" },
              { n: count("purchased"), l: "Bought" },
            ].map((x, i) => (
              <div key={x.l} className={`px-2 py-3 ${i > 1 ? "lg:border-t lg:border-line" : ""} ${i % 2 ? "lg:border-l lg:border-line" : ""}`}>
                <p className="font-display text-[24px] font-semibold leading-none tracking-tight tabular-nums">
                  <Roll text={String(x.n)} />
                </p>
                <p className="mt-1 text-[12px] text-muted">{x.l}</p>
              </div>
            ))}
          </div>
          <div className="px-4 py-3">
            <p className="mb-2 text-[13px] font-semibold">Happening now</p>
            <ul className="relative h-[196px] space-y-2.5 overflow-hidden lg:h-[300px]">
              {events.slice(0, 14).map((e) => (
                <li key={e.id} className="admin-fade flex items-start gap-2.5 text-[13px] leading-snug">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${feedColour[e.kind]}`} />
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">Someone in {e.place}</span> <span className="text-muted">{e.text}</span>
                  </span>
                  <span className="shrink-0 text-[12px] tabular-nums text-muted">{since(e.at)}</span>
                </li>
              ))}
              {events.length === 0 && <li className="text-[13px] text-muted">Waiting for visitors…</li>}
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
}

function AnalyticsBody() {
  const { orders, products } = useAdmin();
  const [range, setRange] = useState<"7" | "30">("30");
  const [view, setView] = useView(["live", "sales", "visitors"] as const);
  const days = dailySessions(orders, Number(range));
  const from = new Date(`${days[0].day}T00:00`).getTime();
  const inRange = orders.filter((o) => new Date(o.createdAt).getTime() >= from && o.status !== "cancelled");

  const sales = sum(days.map((d) => d.sales));
  const sessions = days.reduce((s, d) => s + d.sessions, 0);
  const carts = days.reduce((s, d) => s + d.carts, 0);
  const checkouts = days.reduce((s, d) => s + d.checkouts, 0);
  const count = inRange.length;
  const aov = count ? sales / count : 0;
  const perCustomer = inRange.reduce<Record<string, number>>((m, o) => ((m[o.customer.email] = (m[o.customer.email] ?? 0) + 1), m), {});
  const customers = Object.keys(perCustomer).length;
  const repeat = Object.values(perCustomer).filter((n) => n > 1).length;

  const units: Record<string, { name: string; n: number; rev: number }> = {};
  inRange.forEach((o) =>
    o.lines.forEach((l) => {
      units[l.code] ??= {
        name: products.find((p) => p.code === l.code)?.name ?? l.name,
        n: 0,
        rev: 0,
      };
      units[l.code].n += l.qty;
      units[l.code].rev += l.qty * l.price;
    }),
  );
  const provinces: Record<string, number> = {};
  inRange.forEach((o) => {
    const k = o.address?.province ?? "Collected";
    provinces[k] = sum([provinces[k] ?? 0, o.total]);
  });

  const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "0%");

  return (
    <Page title="Analytics" sub="Demo numbers for now.">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Tabs
          value={view}
          onChange={setView}
          items={[
            { v: "live", label: "Live" },
            { v: "sales", label: "Sales" },
            { v: "visitors", label: "Visitors" },
          ]}
        />
        {view !== "live" && (
          <>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as typeof range)}
              aria-label="Days"
              className="h-[38px] rounded-full bg-black/[0.06] pl-3.5 pr-2 text-[13.5px] font-semibold dark:bg-white/[0.1] sm:hidden"
            >
              <option value="7">7 days</option>
              <option value="30">30 days</option>
            </select>
            <div className="hidden sm:block">
              <Tabs
                value={range}
                onChange={setRange}
                items={[
                  { v: "7", label: "7 days" },
                  { v: "30", label: "30 days" },
                ]}
              />
            </div>
          </>
        )}
      </div>

      <div key={view} className="a-view space-y-3 md:space-y-4">
        {view === "live" && <LiveView />}

        {view === "sales" && (
          <>
            <Card>
              <BarChart
                label={`Total, last ${range} days`}
                format={rand}
                data={days.map((d, i) => ({
                  key: d.day,
                  value: d.sales,
                  label:
                    i === days.length - 1
                      ? "Today"
                      : new Date(`${d.day}T00:00`).toLocaleDateString("en-ZA", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        }),
                  detail: `${d.orders} orders · ${d.sessions} sessions`,
                }))}
              />
            </Card>
            <Figures
              items={[
                { label: "Orders", value: count, sub: `${range} days` },
                { label: "Customers", value: customers },
                { label: "Average order", value: rand(Math.round(aov)) },
                { label: "Came back", value: pct(repeat, customers), sub: "of customers" },
              ]}
            />
            <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
              <Card title="Top products">
                <Bars
                  value={(v) => rand(v)}
                  rows={Object.values(units)
                    .sort((a, b) => b.rev - a.rev)
                    .slice(0, 5)
                    .map((u) => ({ label: u.name, v: u.rev, note: `${u.n} sold` }))}
                />
              </Card>
              <Card title="Sales by province">
                <Bars
                  value={(v) => rand(v)}
                  rows={Object.entries(provinces)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 6)
                    .map(([label, v]) => ({ label, v }))}
                />
              </Card>
            </div>
          </>
        )}

        {view === "visitors" && (
          <>
            <Figures
              items={[
                { label: "Visits", value: sessions.toLocaleString("en-ZA"), sub: `${range} days` },
                { label: "Visits that buy", value: pct(count, sessions), sub: `${count} orders` },
              ]}
            />
            <Card title="From visit to order">
              <Bars
                value={(v) => v.toLocaleString("en-ZA")}
                rows={[
                  { label: "Visited the store", v: sessions },
                  { label: "Added to cart", v: carts, note: pct(carts, sessions) },
                  {
                    label: "Reached checkout",
                    v: checkouts,
                    note: pct(checkouts, sessions),
                  },
                  { label: "Ordered", v: count, note: pct(count, sessions) },
                ]}
              />
            </Card>
            <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
              <Card title="Where visitors come from">
                <Bars value={(v) => `${Math.round(v * 100)}%`} rows={trafficSources.map((t) => ({ label: t.label, v: t.share }))} />
              </Card>
              <Card title="Devices">
                <Bars value={(v) => `${Math.round(v * 100)}%`} rows={devices.map((t) => ({ label: t.label, v: t.share }))} />
              </Card>
            </div>
          </>
        )}
      </div>
    </Page>
  );
}

export default function Analytics() {
  const { has } = usePlan();
  if (has("analytics")) return <AnalyticsBody />;
  return (
    <Page title="Analytics">
      <Locked feature="analytics">Visitors, where they come from, best sellers and the live map. Part of Grow, from R149 a month. Today&apos;s sales are always on Home.</Locked>
    </Page>
  );
}
