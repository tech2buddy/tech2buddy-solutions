"use client";

import Link from "next/link";
import { dailySessions, useLiveVisitors } from "@/lib/admin/live";
import { ago, lowStock, needsAction, rand, useAdmin } from "@/lib/admin/store";
import { to } from "@/lib/admin/place";
import {
  BarChart,
  Card,
  Chevron,
  FulfilPill,
  Page,
  PaymentPill,
  Roll,
  Stat,
} from "./ui";

export default function Home() {
  const s = useAdmin();
  const { visitors: live } = useLiveVisitors();
  const days = dailySessions(s.orders, 14);
  const today = days[days.length - 1];
  const week = days.slice(-7);
  const prev = days.slice(0, 7);
  const sum = (xs: typeof days, k: "sales" | "orders" | "sessions") =>
    xs.reduce((a, d) => a + d[k], 0);
  const weekSales = sum(week, "sales");
  const weekOrders = sum(week, "orders");
  const weekSessions = sum(week, "sessions");
  const change = (now: number, before: number) =>
    before ? ((now - before) / before) * 100 : undefined;
  const conv = weekSessions ? weekOrders / weekSessions : 0;
  const prevConv = sum(prev, "sessions")
    ? sum(prev, "orders") / sum(prev, "sessions")
    : 0;

  const toPack = s.orders.filter(
    (o) => needsAction(o) === "Pack and ship",
  ).length;
  const toPrepare = s.orders.filter(
    (o) => needsAction(o) === "Prepare for collection",
  ).length;
  const toCheck = s.orders.filter(
    (o) => needsAction(o) === "Check payment",
  ).length;
  const waiting = s.orders.filter(
    (o) => o.status === "open" && o.fulfilment === "ready",
  ).length;
  // a product with a sold-out variant counts as out of stock, as in Shopify
  const soldOut = (p: (typeof s.products)[number]) =>
    p.trackStock !== false && (p.variants?.length ? p.variants.some((v) => v.stock <= 0) : p.stock <= 0);
  const out = s.products.filter((p) => p.status === "active" && soldOut(p));
  const low = s.products.filter((p) => p.status === "active" && lowStock(p) && !soldOut(p));

  const todos = [
    {
      n: toPack,
      text: "to pack and ship",
      href: to("/orders?view=pack"),
    },
    {
      n: toPrepare,
      text: "to get ready for collection",
      href: to("/orders?view=pack"),
    },
    {
      n: toCheck,
      text: `EFT${toCheck === 1 ? "" : "s"} to check`,
      href: to("/orders?view=unpaid"),
    },
    {
      n: waiting,
      text: "waiting to be collected",
      href: to("/orders?view=open"),
    },
    {
      n: out.length,
      text: "sold out",
      href: to("/products?view=stock"),
    },
    {
      n: low.length,
      text: "running low",
      href: to("/products?view=stock"),
    },
  ].filter((t) => t.n > 0);

  const hour = new Date().getHours();
  const greet =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <Page home title={greet} sub={`Here's what's happening at ${s.settings.store.name}.`}>
      <div className="a-stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Sales today"
          value={rand(today.sales)}
          sub={`${today.orders} order${today.orders === 1 ? "" : "s"}`}
          href={to("/analytics")}
        />
        <Stat
          label="Sales, last 7 days"
          value={rand(weekSales)}
          delta={change(weekSales, sum(prev, "sales"))}
          sub="vs week before"
          href={to("/analytics")}
        />
        <Stat
          label="On the site now"
          value={
            <span className="inline-flex items-center gap-2">
              <Roll text={String(live.length)} />
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#16a34a] opacity-60 motion-reduce:hidden" />
                <span className="relative h-2 w-2 rounded-full bg-[#16a34a]" />
              </span>
            </span>
          }
          sub="Open Live View →"
          href={to("/analytics")}
        />
        <Stat
          label="Conversion, 7 days"
          value={`${(conv * 100).toFixed(1)}%`}
          delta={change(conv, prevConv)}
          sub={`${weekSessions.toLocaleString("en-ZA")} sessions`}
          href={to("/analytics")}
        />
      </div>

      <div className="a-stagger mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card
          title="To do"
          action={todos.length > 0 && <span className="text-[13px] tabular-nums text-muted">{todos.reduce((t, x) => t + x.n, 0)} waiting</span>}
        >
          {todos.length ? (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {todos.map((t, i) => (
                <li key={t.text} className={i === 0 ? "col-span-2" : ""}>
                  <Link
                    href={t.href}
                    className={`group flex h-full min-h-[92px] flex-col justify-between rounded-2xl p-3.5 transition duration-150 active:scale-[0.98] ${
                      i === 0
                        ? "bg-ink text-white dark:bg-white dark:text-ink"
                        : "bg-black/[0.04] hover:bg-black/[0.07] dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
                    }`}
                  >
                    <span className="flex items-start justify-between">
                      <span className={`font-semibold leading-none tracking-tight tabular-nums ${i === 0 ? "text-[44px]" : "text-[32px]"}`}>{t.n}</span>
                      <span aria-hidden className="text-[18px] leading-none opacity-40 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:opacity-80">→</span>
                    </span>
                    <span className={`mt-2 text-[13.5px] leading-snug ${i === 0 ? "font-medium text-white/80 dark:text-ink/70" : "text-muted"}`}>{t.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-[14px] text-muted">
              All caught up. Nothing waiting on you.
            </p>
          )}
        </Card>

        <Card title="Sales, last 14 days">
          <BarChart
            label="Total, last 14 days"
            format={rand}
            height={130}
            data={days.map((d, i) => ({
              key: d.day,
              value: d.sales,
              label:
                i === days.length - 1
                  ? "Today"
                  : new Date(d.day).toLocaleDateString("en-ZA", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    }),
              detail: `${d.orders} order${d.orders === 1 ? "" : "s"}`,
            }))}
          />
        </Card>
      </div>

      <div className="a-stagger mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card
          title="Latest orders"
          action={
            <Link
              href={to("/orders")}
              className="text-[13px] font-medium text-blue"
            >
              All orders
            </Link>
          }
          flush
        >
          <ul className="divide-y divide-[var(--line)]">
            {s.orders.slice(0, 6).map((o) => (
              <li key={o.id}>
                <Link
                  href={to(`/orders/view?id=${o.id}`)}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors duration-150 hover:bg-black/[0.03] active:bg-black/[0.06] dark:hover:bg-white/[0.04] dark:active:bg-white/[0.08] md:px-5"
                >
                  <span className="w-14 font-semibold">#{o.id}</span>
                  <span className="min-w-0 flex-1 truncate text-[14px]">
                    {o.customer.name}
                  </span>
                  <span className="hidden gap-1.5 sm:flex">
                    <PaymentPill o={o} />
                    <FulfilPill o={o} />
                  </span>
                  <span className="w-20 text-right text-[14px] font-medium tabular-nums">
                    {rand(o.total)}
                  </span>
                  <Chevron />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Recent activity">
          <ul className="space-y-3">
            {s.activity.slice(0, 6).map((a, i) => (
              <li key={i} className="text-[13.5px] leading-snug">
                <p>{a.text}</p>
                <p className="mt-0.5 text-[12px] text-muted">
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
