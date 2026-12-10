"use client";

import { usePlan } from "./Plan";
import { Printable } from "./Printable";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ago,
  dateTime,
  fileName,
  fulfilmentLabel,
  needsAction,
  orderActions,
  paymentLabel,
  rand,
  useAdmin,
} from "@/lib/admin/store";
import type { Order } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import {
  BarIcon,
  Btn,
  Card,
  download,
  plus,
  Empty,
  ScrollArea,
  FulfilPill,
  inputCls,
  Page,
  PaymentPill,
  Tabs,
} from "./ui";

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

function exportCsv(orders: Order[]) {
  const rows = [
    [
      "Order",
      "Date",
      "Customer",
      "Email",
      "Phone",
      "Method",
      "Items",
      "Subtotal",
      "Discount",
      "Shipping",
      "Total",
      "Refunded",
      "Payment",
      "Fulfilment",
      "Pay method",
    ],
    ...orders.map((o) => [
      o.id,
      new Date(o.createdAt).toISOString(),
      o.customer.name,
      o.customer.email,
      o.customer.phone,
      o.method,
      o.lines.map((l) => `${l.qty}x ${l.name}`).join("; "),
      o.subtotal,
      o.discount,
      o.shipping,
      o.total,
      o.refunded,
      paymentLabel[o.payment],
      fulfilmentLabel[o.fulfilment],
      o.payMethod,
    ]),
  ];
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `${fileName()}-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function Orders() {
  const { orders, checkouts } = useAdmin();
  const params = useSearchParams();
  const router = useRouter();
  const view = (views.find((v) => v.v === params.get("view"))?.v ??
    "all") as View;
  const [q, setQ] = useState("");
  const [method, setMethod] = useState<"" | "delivery" | "collect">("");
  const [picked, setPicked] = useState<string[]>([]);
  const [printing, setPrinting] = useState<"" | "slip" | "invoice">("");
  const { has } = usePlan();
  const { settings } = useAdmin();
  const printAll = (kind: "slip" | "invoice") => {
    setPrinting(kind);
    setTimeout(() => (window.print(), setPrinting("")), 50);
  };

  const setView = (v: View) =>
    router.replace(v === "all" ? to("/orders") : to(`/orders?view=${v}`), {
      scroll: false,
    });
  const test = views.find((v) => v.v === view)!.test;
  const term = q.trim().toLowerCase();
  const list = orders.filter(
    (o) =>
      test(o) &&
      (!method || o.method === method) &&
      (!term ||
        o.id.includes(term.replace("#", "")) ||
        o.customer.name.toLowerCase().includes(term) ||
        o.customer.email.toLowerCase().includes(term)),
  );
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
          <Btn onClick={() => exportCsv(list)}>Export</Btn>
          <Btn variant="primary" href={to("/orders/new")}>
            Create order
          </Btn>
        </>
      }
      phoneAction={
        <>
          <BarIcon label="Export CSV" d={download} onClick={() => exportCsv(list)} />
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
            <input
              className={inputCls}
              placeholder="Search orders"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search orders"
            />
            <select
              className={`${inputCls} !w-[38%] shrink-0 sm:!w-48`}
              value={method}
              onChange={(e) => setMethod(e.target.value as typeof method)}
              aria-label="Delivery or collection"
            >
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
                <Btn href={to("/plan")} title="Part of Pro">
                  Print all (Pro)
                </Btn>
              )}
              <Btn
                onClick={() => (
                  picked.forEach((id) => orderActions.archive(id, true)),
                  setPicked([])
                )}
              >
                Archive
              </Btn>
              <Btn
                onClick={() => (
                  picked.forEach((id) => orderActions.archive(id, false)),
                  setPicked([])
                )}
              >
                Unarchive
              </Btn>
              <Btn variant="ghost" onClick={() => setPicked([])}>
                Clear
              </Btn>
            </div>
          )}
        </div>

        {list.length === 0 ? (
          <Empty>No orders here.</Empty>
        ) : (
          <ScrollArea>
            {/* table (computer) */}
            <table className="hidden w-full text-left text-[14px] md:table">
              <thead className="sticky top-0 z-[1] bg-white text-[12.5px] text-muted shadow-[0_0.5px_0_var(--line)]">
                <tr>
                  <th className="w-10 py-2.5 pl-4">
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={all}
                      onChange={() =>
                        setPicked(all ? [] : list.map((o) => o.id))
                      }
                    />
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
                {list.map((o) => (
                  <tr
                    key={o.id}
                    className="cursor-pointer border-b border-line last:border-0 hover:bg-black/[0.025]"
                    onClick={() => router.push(to(`/orders/view?id=${o.id}`))}
                  >
                    <td
                      className="py-3 pl-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Select order ${o.id}`}
                        checked={picked.includes(o.id)}
                        onChange={() =>
                          setPicked((p) =>
                            p.includes(o.id)
                              ? p.filter((x) => x !== o.id)
                              : [...p, o.id],
                          )
                        }
                      />
                    </td>
                    <td className="py-3 font-semibold">
                      <Link
                        href={to(`/orders/view?id=${o.id}`)}
                        onClick={(e) => e.stopPropagation()}
                      >
                        #{o.id}
                      </Link>
                    </td>
                    <td className="py-3 text-muted">{ago(o.createdAt)}</td>
                    <td className="max-w-[200px] truncate py-3">
                      {o.customer.name}
                    </td>
                    <td className="py-3 text-right font-medium">
                      {rand(o.total)}
                    </td>
                    <td className="py-3 pl-4">
                      <PaymentPill o={o} />
                    </td>
                    <td className="py-3">
                      <FulfilPill o={o} />
                    </td>
                    <td className="py-3 pr-4 text-muted">
                      {o.method === "collect" ? "Collect" : "Delivery"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* list (phone) */}
            <ul className="divide-y divide-[var(--line)] md:hidden">
              {list.map((o) => (
                <li key={o.id}>
                  <Link
                    href={to(`/orders/view?id=${o.id}`)}
                    className="block px-4 py-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">#{o.id}</span>
                      <span className="font-medium">{rand(o.total)}</span>
                    </div>
                    <p className="mt-0.5 text-[13.5px] text-muted">
                      {o.customer.name} · {dateTime(o.createdAt)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <PaymentPill o={o} />
                      <FulfilPill o={o} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </Card>
    </Page>
    </div>
    {printing && orders.filter((o) => picked.includes(o.id)).map((o) => <Printable key={o.id} o={o} kind={printing} store={settings.store} />)}
    </>
  );
}
