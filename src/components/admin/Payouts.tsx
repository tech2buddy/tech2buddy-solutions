"use client";

import { percentOf, sum } from "@/lib/money";
import Link from "next/link";
import { useMemo, useState } from "react";
import { rand, useAdmin } from "@/lib/admin/store";
import type { Order, PayMethod } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { Card, Empty, Page } from "./ui";
import { Figures, useMore } from "./views";

/**
 * What PayFast pays into the bank, week by week: sales, minus PayFast's fees and refunds.
 * DEMO: worked out from the orders with ESTIMATED fees. Once PayFast is connected, each payout
 * comes from PayFast's own statement and any order missing from it is flagged.
 */

// PLACEHOLDER rates: check them against your PayFast account (fees are charged excl. VAT; 15% VAT is added).
const fees: Partial<Record<PayMethod, { pct: number; fixed: number }>> = {
  Card: { pct: 3.2, fixed: 2 },
  "Apple Pay": { pct: 3.2, fixed: 2 },
  "Instant EFT": { pct: 2, fixed: 2 },
  SnapScan: { pct: 3.2, fixed: 2 },
  "Capitec Pay": { pct: 2, fixed: 2 },
};

const fee = (o: Order) => {
  const f = fees[o.payMethod];
  // (percentage of the payment + fixed fee), plus 15% VAT on the fee
  return f ? percentOf(sum([percentOf(o.total, f.pct), f.fixed]), 115) : 0;
};

type Payout = { date: Date; orders: Order[]; gross: number; fees: number; refunds: number; net: number; paid: boolean };

const day = (d: Date) => d.toLocaleDateString("en-ZA", { day: "numeric", month: "short" });

export default function Payouts() {
  const { orders } = useAdmin();
  const [open, setOpen] = useState<number | null>(null);
  const [now] = useState(() => Date.now());

  const payouts = useMemo<Payout[]>(() => {
    const byWeek = new Map<number, Order[]>();
    for (const o of orders) {
      if (!fees[o.payMethod] || o.payment === "pending" || o.payment === "voided") continue;
      const d = new Date(o.createdAt);
      // paid out on the Monday after the week (Monday to Sunday) the order came in
      const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7) + 7);
      byWeek.set(monday.getTime(), [...(byWeek.get(monday.getTime()) ?? []), o]);
    }
    return [...byWeek.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([t, list]) => {
        const gross = sum(list.map((o) => o.total));
        const f = list.reduce((s, o) => s + fee(o), 0);
        const refunds = sum(list.map((o) => o.refunded));
        return { date: new Date(t), orders: list, gross, fees: f, refunds, net: sum([gross, -f, -refunds]), paid: t <= now };
      });
  }, [orders, now]);

  const { shown, more } = useMore(payouts, 8);
  const next = payouts.find((p) => !p.paid);
  const month = payouts.filter((p) => p.paid && now - p.date.getTime() < 30 * 86_400_000);
  const offline = orders.filter((o) => !fees[o.payMethod] && o.payment !== "pending" && now - new Date(o.createdAt).getTime() < 30 * 86_400_000);

  return (
    <Page title="Payouts" sub="What PayFast pays into your bank. Demo figures for now.">
      <Figures
        className="mb-3 md:mb-4"
        items={[
          { label: "Next payout", value: next ? rand(next.net) : "R0", sub: next ? `on ${day(next.date)}` : "Nothing waiting" },
          { label: "Paid out, 30 days", value: rand(sum(month.map((p) => p.net))), sub: `${month.length} payout${month.length === 1 ? "" : "s"}` },
          { label: "PayFast fees, 30 days", value: rand(sum(month.map((p) => p.fees))), sub: "Estimated, with VAT" },
        ]}
      />

      <Card flush>
        {payouts.length === 0 ? (
          <Empty>No PayFast payments yet.</Empty>
        ) : (
          <>
            <ul className="divide-y divide-[var(--line)]">
              {shown.map((p, i) => (
                <li key={p.date.getTime()}>
                  <button
                    type="button"
                    onClick={() => setOpen(open === i ? null : i)}
                    aria-expanded={open === i}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-black/[0.025] md:px-5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-medium">{day(p.date)}</span>
                      <span className="block text-[12.5px] text-muted">
                        {p.paid ? "Paid" : "Scheduled"} · {p.orders.length} order{p.orders.length === 1 ? "" : "s"}
                      </span>
                    </span>
                    <span className="hidden text-right text-[12.5px] text-muted sm:block">
                      {rand(p.gross)} sales
                      <br />−{rand(Math.round((p.fees + p.refunds) * 100) / 100)} fees and refunds
                    </span>
                    <span className="w-24 text-right text-[15px] font-semibold tabular-nums">{rand(p.net)}</span>
                  </button>
                  {open === i && (
                    <div className="bg-surface/60 px-4 pb-3 md:px-5">
                      <ul className="divide-y divide-[var(--line)] text-[13.5px]">
                        {p.orders.map((o) => (
                          <li key={o.id} className="flex items-center gap-3 py-2">
                            <Link href={to(`/orders/view?id=${o.id}`)} className="font-medium text-blue">
                              #{o.id}
                            </Link>
                            <span className="min-w-0 flex-1 truncate text-muted">{o.payMethod}</span>
                            <span className="tabular-nums">{rand(o.total)}</span>
                            <span className="w-16 text-right text-muted tabular-nums">−{rand(fee(o))}</span>
                          </li>
                        ))}
                      </ul>
                      {p.refunds > 0 && <p className="pt-2 text-[12.5px] text-muted">Includes {rand(p.refunds)} refunded.</p>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {more}
          </>
        )}
      </Card>
      {offline.length > 0 && (
        <p className="mt-3 text-[12.5px] text-muted">
          {offline.length} sale{offline.length === 1 ? "" : "s"} in the last 30 days were paid in cash, by card machine or straight EFT ({rand(sum(offline.map((o) => o.total)))}). They don&apos;t go
          through PayFast.
        </p>
      )}
    </Page>
  );
}
