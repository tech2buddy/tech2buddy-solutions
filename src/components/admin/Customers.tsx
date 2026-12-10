"use client";

import { CustomerPoints } from "./Rewards";
import { sum } from "@/lib/money";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ago, customerKey, eraseCustomer, getState, noInfo, rand, saveCustomerInfo, useAdmin } from "@/lib/admin/store";
import type { Order } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import {
  Btn,
  Modal,
  Switch,
  Card,
  Empty,
  ScrollArea,
  FulfilPill,
  inputCls,
  Page,
  PaymentPill,
} from "./ui";

type Customer = {
  key: string;
  email: string;
  name: string;
  phone: string;
  city?: string;
  orders: Order[];
  spent: number;
  last: string;
};

/** Customers are built from orders: one per email address. */
function customersFrom(orders: Order[]): Customer[] {
  const map = new Map<string, Customer>();
  for (const o of orders) {
    const key = customerKey(o.customer);
    const c = map.get(key) ?? {
      key,
      email: o.customer.email,
      name: o.customer.name,
      phone: o.customer.phone,
      city: o.address?.city,
      orders: [],
      spent: 0,
      last: o.createdAt,
    };
    c.orders.push(o);
    if (o.status !== "cancelled") c.spent = sum([c.spent, o.total, -o.refunded]);
    if (o.createdAt > c.last) c.last = o.createdAt;
    c.city ??= o.address?.city;
    map.set(key, c);
  }
  return [...map.values()].sort((a, b) => b.last.localeCompare(a.last));
}

export default function Customers() {
  const { orders, customers: info } = useAdmin();
  const from = useSearchParams().get("q") ?? "";
  const [q, setQ] = useState(from);
  const [open, setOpen] = useState<string | null>(null);
  const all = customersFrom(orders);
  const term = q.trim().toLowerCase();
  const list = all.filter(
    (c) =>
      !term ||
      c.name.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term) ||
      c.phone.replace(/\s/g, "").includes(term.replace(/\s/g, "")),
  );
  const returning = all.filter((c) => c.orders.length > 1).length;
  const subscribed = all.filter((c) => info[c.key]?.marketing).length;

  return (
    <Page
      title="Customers"
      sub={`${all.length} customers · ${returning} came back for more · ${subscribed} get marketing emails`}
    >
      <Card flush>
        <div className="border-b border-line p-3 md:p-4">
          <input
            className={inputCls}
            placeholder="Search by name, email or phone"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search customers"
          />
        </div>
        {list.length === 0 ? (
          <Empty>No customers found.</Empty>
        ) : (
          <ScrollArea>
            <ul className="divide-y divide-[var(--line)]">
              {list.map((c) => (
                <li key={c.key}>
                  <button
                    type="button"
                    onClick={() => setOpen(open === c.key ? null : c.key)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-black/[0.025] md:px-5"
                    aria-expanded={open === c.key}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface text-[13px] font-semibold">
                      {c.name
                        .split(" ")
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium">
                        {c.name}
                      </span>
                      <span className="block truncate text-[12.5px] text-muted">
                        {c.email}
                        {c.city && ` · ${c.city}`}
                      </span>
                    </span>
                    <span className="hidden text-right text-[13px] sm:block">
                      {c.orders.length} order{c.orders.length === 1 ? "" : "s"}
                      <span className="block text-muted">
                        last {ago(c.last)}
                      </span>
                    </span>
                    <span className="w-20 text-right text-[14px] font-medium">
                      {rand(c.spent)}
                    </span>
                  </button>
                  {open === c.key && (
                    <div className="bg-surface/60 px-4 pb-4 pt-1 md:px-5">
                      <p className="text-[13px] text-muted">
                        {[c.phone, c.email].filter(Boolean).join(" · ") || "Details erased"}
                      </p>
                      {!info[c.key]?.erasedAt && <CustomerDetails c={c} />}
                      <ul className="mt-2 space-y-1.5">
                        {c.orders.map((o) => (
                          <li key={o.id}>
                            <Link
                              href={to(`/orders/view?id=${o.id}`)}
                              className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-3 py-2 text-[13.5px] shadow-[0_0_0_1px_var(--line)]"
                            >
                              <span className="font-semibold">#{o.id}</span>
                              <span className="text-muted">
                                {ago(o.createdAt)}
                              </span>
                              <PaymentPill o={o} />
                              <FulfilPill o={o} />
                              <span className="ml-auto font-medium">
                                {rand(o.total)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>

                    </div>
                  )}
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </Card>
    </Page>
  );
}

/** Notes and marketing consent, plus the POPIA rights: a copy of their data, and erasure. */
function CustomerDetails({ c }: { c: Customer }) {
  const { customers } = useAdmin();
  const info = customers[c.key] ?? noInfo;
  const [note, setNote] = useState(info.note);
  const [erase, setErase] = useState(false);

  const exportData = () => {
    const s = getState();
    const data = {
      exported: new Date().toISOString(),
      customer: { name: c.name, email: c.email, phone: c.phone },
      marketing: info.marketing,
      note: info.note,
      orders: c.orders.map((o) => ({ id: o.id, date: o.createdAt, items: o.lines.map((l) => `${l.qty} x ${l.name}`), total: o.total, refunded: o.refunded, method: o.method, address: o.address })),
      abandonedCheckouts: s.checkouts.filter((x) => customerKey(x.customer) === c.key).map((x) => ({ date: x.at, items: x.lines.map((l) => l.name) })),
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `customer-data-${c.name.toLowerCase().replace(/[^a-z]+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mt-3 space-y-3">
      <div className="rounded-xl bg-white px-3 py-1 shadow-[0_0_0_1px_var(--line)] dark:bg-[#1c1c1e]">
        <Switch
          checked={info.marketing}
          onChange={(v) => saveCustomerInfo(c.key, { ...info, marketing: v }, v ? `${c.name} now gets marketing emails` : `${c.name} no longer gets marketing emails`)}
          label="Gets marketing emails"
          hint="Only with their consent (POPIA). Order emails always go out."
        />
      </div>
      <CustomerPoints orders={c.orders} used={info.pointsUsed ?? 0} />
      <textarea
        className={`${inputCls} h-16 py-2`}
        placeholder="Note about this customer (only staff see it)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        onBlur={() => note !== info.note && saveCustomerInfo(c.key, { ...info, note }, "Saved a customer note")}
        aria-label="Customer note"
      />
      <div className="flex flex-wrap gap-2">
        <Btn onClick={exportData}>Export their data</Btn>
        <Btn variant="danger" onClick={() => setErase(true)}>
          Erase personal details
        </Btn>
      </div>
      <Modal
        open={erase}
        onClose={() => setErase(false)}
        title={`Erase ${c.name}?`}
        footer={
          <>
            <Btn variant="ghost" onClick={() => setErase(false)}>
              Cancel
            </Btn>
            <Btn variant="danger" onClick={() => (eraseCustomer(c.key), setErase(false))}>
              Erase
            </Btn>
          </>
        }
      >
        <p className="text-[14px] leading-relaxed">
          Their name, email, phone and addresses are removed from {c.orders.length} order{c.orders.length === 1 ? "" : "s"} and any abandoned checkouts. This can&apos;t be undone.
        </p>
        <p className="mt-2 text-[13px] text-muted">The orders stay, without personal details, because tax law needs sales records. Export their data first if they asked for a copy.</p>
      </Modal>
    </div>
  );
}
