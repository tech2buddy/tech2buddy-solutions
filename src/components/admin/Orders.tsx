"use client";

import { planFor } from "@/lib/admin/plans";
import { usePlan } from "./Plan";
import { saveExcel, today } from "@/lib/admin/files";
import type { Column } from "@/lib/admin/xlsx";
import { usePrint } from "./Paper";
import { docName, Printable, type Doc } from "./Printable";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ago, fulfilmentLabel, needsAction, orderActions, paymentLabel, rand, useAdmin } from "@/lib/admin/store";
import type { Order } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { BarIcon, Btn, Card, download, plus, Empty, FulfilPill, inputCls, Page, PaymentPill, Tabs } from "./ui";
import { useMore } from "./views";

type View = "all" | "pack" | "unpaid" | "open" | "archived";
const views: { v: View; label: string; test: (o: Order) => boolean }[] = [
  { v: "all", label: "All", test: () => true },
  {
    v: "pack",
    label: "To pack",
    test: (o) => !!needsAction(o) && needsAction(o) !== "Check payment",
  },
  {
    v: "unpaid",
    label: "Unpaid",
    test: (o) => o.status === "open" && o.payment === "pending",
  },
  { v: "open", label: "Open", test: (o) => o.status === "open" },
  { v: "archived", label: "Archived", test: (o) => o.status !== "open" },
];

const columns: Column[] = [
  { label: "Order", width: 10 },
  { label: "Date", width: 14, type: "date" },
  { label: "Customer", width: 24 },
  { label: "Email", width: 30 },
  { label: "Phone", width: 17 },
  { label: "Items", width: 46 },
  { label: "Delivery or collection", width: 22 },
  { label: "Subtotal", width: 15, type: "money", total: true },
  { label: "Discount", width: 14, type: "money", total: true },
  { label: "Delivery fee", width: 14, type: "money", total: true },
  { label: "Total", width: 15, type: "money", total: true },
  { label: "Refunded", width: 14, type: "money", total: true },
  { label: "Payment", width: 20 },
  { label: "Paid with", width: 18 },
  { label: "Progress", width: 18 },
];

const exportOrders = (orders: Order[]) =>
  saveExcel(
    `orders-${today()}`,
    "Orders",
    `${orders.length} order${orders.length === 1 ? "" : "s"}`,
    columns,
    orders.map((o) => [
      `#${o.id}`,
      o.createdAt,
      o.customer.name,
      o.customer.email,
      o.customer.phone,
      o.lines.map((l) => `${l.qty} × ${l.name}`).join(", "),
      o.method === "collect" ? "Collection" : "Delivery",
      o.subtotal,
      o.discount,
      o.shipping,
      o.total,
      o.refunded,
      paymentLabel[o.payment],
      o.payMethod,
      fulfilmentLabel[o.fulfilment],
    ]),
  );

export default function Orders() {
  const { orders, checkouts } = useAdmin();
  const params = useSearchParams();
  const router = useRouter();
  const view = (views.find((v) => v.v === params.get("view"))?.v ?? "all") as View;
  const [q, setQ] = useState("");
  const [method, setMethod] = useState<"" | "delivery" | "collect">("");
  const [picked, setPicked] = useState<string[]>([]);
  const { print, paper } = usePrint();
  const { has } = usePlan();
  const printAll = (kind: Doc) => {
    const chosen = orders.filter((o) => picked.includes(o.id));
    print(
      chosen.map((o) => <Printable key={o.id} o={o} kind={kind} />),
      chosen.length === 1 ? docName(kind, chosen[0]) : `${kind === "slip" ? "packing slips" : "invoices"} ${today()}`,
    );
  };

  const setView = (v: View) => window.history.replaceState(null, "", v === "all" ? to("/orders") : to(`/orders?view=${v}`));
  const test = views.find((v) => v.v === view)!.test;
  const term = q.trim().toLowerCase();
  const list = orders.filter(
    (o) =>
      test(o) && (!method || o.method === method) && (!term || o.id.includes(term.replace("#", "")) || o.customer.name.toLowerCase().includes(term) || o.customer.email.toLowerCase().includes(term)),
  );
  const { shown, more } = useMore(list, 12);
  const all = list.length > 0 && list.every((o) => picked.includes(o.id));

  return (
    <>
      <div className="print:hidden">
        <Page
          title="Orders"
          sub={
            <>
              {orders.filter((o) => o.status === "open").length} open · {orders.length} in total ·{" "}
              <Link href={to("/orders/abandoned")} className="font-medium text-blue">
                {checkouts.filter((c) => !c.recovered).length} abandoned checkouts
              </Link>
            </>
          }
          actions={
            <>
              <Btn onClick={() => exportOrders(list)}>Export</Btn>
              <Btn variant="primary" href={to("/orders/new")}>
                Create order
              </Btn>
            </>
          }
          phoneAction={
            <>
              <BarIcon label="Export orders" d={download} onClick={() => exportOrders(list)} />
              <BarIcon label="Create order" href={to("/orders/new")} d={plus} />
            </>
          }
        >
          <Card flush>
            <div className="space-y-3 border-b border-line p-3 md:p-4">
              <Tabs
                value={view}
                onChange={(v) => (setView(v), setPicked([]))}
                items={views.map((v) => ({
                  v: v.v,
                  label: v.label,
                  n: v.v === "all" ? undefined : orders.filter(v.test).length,
                }))}
              />
              <div className="flex gap-2">
                <input className={inputCls} placeholder="Search orders" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
                <select className={`${inputCls} !w-[38%] shrink-0 sm:!w-48`} value={method} onChange={(e) => setMethod(e.target.value as typeof method)} aria-label="Delivery or collection">
                  <option value="">All methods</option>
                  <option value="delivery">Delivery</option>
                  <option value="collect">Collection</option>
                </select>
              </div>
              {picked.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="font-medium">{picked.length} selected</span>
                  {has("bulkPrint") ? (
                    <>
                      <Btn onClick={() => printAll("slip")}>Print packing slips</Btn>
                      <Btn onClick={() => printAll("invoice")}>Print invoices</Btn>
                    </>
                  ) : (
                    <Btn href={to("/plan")} title={`Part of ${planFor("bulkPrint").name}`}>
                      Print all ({planFor("bulkPrint").name})
                    </Btn>
                  )}
                  <Btn onClick={() => (picked.forEach((id) => orderActions.archive(id, true)), setPicked([]))}>Archive</Btn>
                  <Btn onClick={() => (picked.forEach((id) => orderActions.archive(id, false)), setPicked([]))}>Unarchive</Btn>
                  <Btn variant="ghost" onClick={() => setPicked([])}>
                    Clear
                  </Btn>
                </div>
              )}
            </div>

            {list.length === 0 ? (
              <Empty>No orders here.</Empty>
            ) : (
              <>
                {/* table (computer) */}
                <table className="hidden w-full text-left text-[14px] md:table">
                  <thead className="text-[12.5px] text-muted shadow-[0_0.5px_0_var(--line)]">
                    <tr>
                      <th className="w-10 py-2.5 pl-4">
                        <input type="checkbox" aria-label="Select all" checked={all} onChange={() => setPicked(all ? [] : list.map((o) => o.id))} />
                      </th>
                      <th className="py-2.5 font-medium">Order</th>
                      <th className="py-2.5 font-medium">Date</th>
                      <th className="py-2.5 font-medium">Customer</th>
                      <th className="py-2.5 text-right font-medium">Total</th>
                      <th className="py-2.5 pl-4 font-medium">Payment</th>
                      <th className="py-2.5 font-medium">Fulfilment</th>
                      <th className="py-2.5 pr-4 font-medium">Method</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((o) => (
                      <tr key={o.id} className="cursor-pointer border-b border-line last:border-0 hover:bg-black/[0.025]" onClick={() => router.push(to(`/orders/view?id=${o.id}`))}>
                        <td className="py-3 pl-4" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label={`Select order ${o.id}`}
                            checked={picked.includes(o.id)}
                            onChange={() => setPicked((p) => (p.includes(o.id) ? p.filter((x) => x !== o.id) : [...p, o.id]))}
                          />
                        </td>
                        <td className="py-3 font-semibold">
                          <Link href={to(`/orders/view?id=${o.id}`)} onClick={(e) => e.stopPropagation()}>
                            #{o.id}
                          </Link>
                        </td>
                        <td className="py-3 text-muted">{ago(o.createdAt)}</td>
                        <td className="max-w-[200px] truncate py-3">{o.customer.name}</td>
                        <td className="py-3 text-right font-medium">{rand(o.total)}</td>
                        <td className="py-3 pl-4">
                          <PaymentPill o={o} />
                        </td>
                        <td className="py-3">
                          <FulfilPill o={o} />
                        </td>
                        <td className="py-3 pr-4 text-muted">{o.method === "collect" ? "Collect" : "Delivery"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* list (phone) */}
                <ul className="divide-y divide-[var(--line)] md:hidden">
                  {shown.map((o) => (
                    <li key={o.id}>
                      <Link href={to(`/orders/view?id=${o.id}`)} className="flex min-h-[64px] items-center gap-3 px-4 py-2.5 transition-colors active:bg-black/[0.05]">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-medium">{o.customer.name}</span>
                          <span className="block truncate text-[13px] text-muted">
                            #{o.id} · {ago(o.createdAt)}
                          </span>
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-1">
                          <span className="text-[15px] font-semibold tabular-nums">{rand(o.total)}</span>
                          {o.payment === "paid" ? <FulfilPill o={o} /> : <PaymentPill o={o} />}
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
      </div>
      {paper}
    </>
  );
}
