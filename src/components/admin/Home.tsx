"use client";

import Link from "next/link";
import { dailySessions, useLiveVisitors } from "@/lib/admin/live";
import { ago, lowStock, needsAction, rand, useAdmin, useRole } from "@/lib/admin/store";
import { to } from "@/lib/admin/place";
import { canOpen } from "@/lib/admin/roles";
import Hero from "./Hero";
import { Card, Chevron, Page, Roll } from "./ui";
import { InstallCard } from "./InstallApp";
import { Figures, listCls, Row } from "./views";

export default function Home() {
  const s = useAdmin();
  const { visitors: live } = useLiveVisitors();
  const { role, can } = useRole();
  const money = can("analytics");
  const days = dailySessions(s.orders, 30);
  const today = days[days.length - 1];
  const week = days.slice(-7);
  const prev = days.slice(-14, -7);
  const sum = (xs: typeof days, k: "orders" | "sessions") => xs.reduce((a, d) => a + d[k], 0);
  const weekOrders = sum(week, "orders");
  const weekSessions = sum(week, "sessions");
  const conv = weekSessions ? weekOrders / weekSessions : 0;
  const prevConv = sum(prev, "sessions") ? sum(prev, "orders") / sum(prev, "sessions") : 0;

  const toPack = s.orders.filter((o) => needsAction(o) === "Pack and ship").length;
  const toPrepare = s.orders.filter((o) => needsAction(o) === "Prepare for collection").length;
  const toCheck = s.orders.filter((o) => needsAction(o) === "Check payment").length;
  const waiting = s.orders.filter((o) => o.status === "open" && o.fulfilment === "ready").length;
  // a product with a sold-out variant counts as out of stock, as in Shopify
  const soldOut = (p: (typeof s.products)[number]) => p.trackStock !== false && (p.variants?.length ? p.variants.some((v) => v.stock <= 0) : p.stock <= 0);
  const out = s.products.filter((p) => p.status === "active" && soldOut(p));
  const low = s.products.filter((p) => p.status === "active" && lowStock(p) && !soldOut(p));

  const todos = [
    {
      n: toPack,
      text: "Orders to pack and ship",
      href: to("/orders?view=pack"),
    },
    {
      n: toPrepare,
      text: "Orders to get ready for collection",
      href: to("/orders?view=pack"),
    },
    {
      n: toCheck,
      text: "Payments to check",
      href: to("/orders?view=unpaid"),
    },
    {
      n: waiting,
      text: "Orders waiting to be collected",
      href: to("/orders?view=open"),
    },
    {
      n: out.length,
      text: "Products sold out",
      href: to("/products?view=stock"),
    },
    {
      n: low.length,
      text: "Products running low",
      href: to("/products?view=stock"),
    },
  ].filter((t) => t.n > 0 && canOpen(role, t.href.split("?")[0]));

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const dayName = (i: number) => (i === days.length - 1 ? "Today" : new Date(`${days[i].day}T00:00`).toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "short" }));

  return (
    <Page home title={greet} sub={s.settings.store.name}>
      <InstallCard />
      <div className={`grid gap-3 md:gap-4 ${money ? "lg:grid-cols-[1.45fr_1fr]" : ""}`}>
        {money && <Hero label="Sales" sold={days.map((d) => d.sales)} dayName={dayName} />}
        <Card title="To do" flush>
          {todos.length ? (
            <ul className="pb-2">
              {todos.map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className="flex h-[50px] items-center gap-3 px-4 transition-colors hover:bg-black/[0.03] active:bg-black/[0.06] dark:hover:bg-white/[0.04] md:px-5">
                    <span className="w-8 font-display text-[26px] font-bold leading-none tracking-tight tabular-nums">{t.n}</span>
                    <span className="min-w-0 flex-1 truncate text-[15px] md:text-[14.5px]">{t.text}</span>
                    <Chevron />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 pb-8 pt-4 text-center text-[14px] text-muted">All caught up.</p>
          )}
        </Card>
      </div>

      {money && (
        <Figures
          className="mt-3 md:mt-4"
          items={[
            { label: "Sales today", value: rand(today.sales), sub: `${today.orders} order${today.orders === 1 ? "" : "s"}`, href: to("/analytics?view=sales") },
            {
              label: "On the site now",
              value: (
                <span className="inline-flex items-center gap-2">
                  <Roll text={String(live.length)} />
                  <span className="h-2 w-2 rounded-full bg-[#16a34a]" />
                </span>
              ),
              sub: "See them live",
              href: to("/analytics"),
            },
            { label: "Visits", value: weekSessions.toLocaleString("en-ZA"), sub: "7 days", href: to("/analytics?view=visitors") },
            { label: "Visits that buy", value: `${(conv * 100).toFixed(1)}%`, sub: `${(prevConv * 100).toFixed(1)}% the week before`, href: to("/analytics?view=visitors") },
          ]}
        />
      )}

      <div className="mt-3 grid items-start gap-3 md:mt-4 md:gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Card
          title="Latest orders"
          action={
            <Link href={to("/orders")} className="text-[14px] font-medium text-blue">
              All
            </Link>
          }
          flush
          className="min-w-0"
        >
          <ul className={listCls}>
            {s.orders.slice(0, 5).map((o) => (
              <Row
                key={o.id}
                href={to(`/orders/view?id=${o.id}`)}
                title={o.customer.name}
                sub={`#${o.id} · ${ago(o.createdAt)}${needsAction(o) ? ` · ${needsAction(o)}` : ""}`}
                end={<span className="font-semibold">{rand(o.total)}</span>}
              />
            ))}
          </ul>
        </Card>

        {/* on phones this lives under Settings */}
        <Card title="Recent activity" className="hidden min-w-0 lg:block">
          <ul className="space-y-3">
            {s.activity.slice(0, 5).map((a, i) => (
              <li key={i} className="text-[13.5px] leading-snug">
                <p className="truncate">{a.text}</p>
                <p className="mt-0.5 text-[12.5px] text-muted">
                  {a.who} · {ago(a.at)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Page>
  );
}
