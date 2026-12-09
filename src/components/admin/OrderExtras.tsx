"use client";

import { linesTotal, sum } from "@/lib/money";
import { useState } from "react";
import { ago, editOrder, previewEdit, rand, returns, settleOwing } from "@/lib/admin/store";
import type { Order, OrderLine } from "@/lib/admin/types";
import { ProductSearch, Stepper, useCatalogue } from "./NewOrder";
import { Btn, Card, Field, inputCls, Modal, Switch, Thumb } from "./ui";

/** Can the items still change? Like Shopify: only before the parcel leaves. */
export const editable = (o: Order) => o.status === "open" && (o.fulfilment === "unfulfilled" || o.fulfilment === "ready") && o.payment !== "refunded" && o.payment !== "voided";

/** Can a return start? Once the customer has the items. */
export const returnable = (o: Order) => o.status !== "cancelled" && ["shipped", "delivered", "collected"].includes(o.fulfilment) && o.payment !== "pending" && o.payment !== "refunded" && o.payment !== "voided";

/** Add, remove or change quantities on an order. Stock and the amount owed follow. */
export function EditItems({ o, onClose }: { o: Order; onClose: () => void }) {
  const catalogue = useCatalogue();
  const [lines, setLines] = useState<OrderLine[]>(o.lines);
  const [reason, setReason] = useState("");
  const total = previewEdit(o, lines);
  const diff = sum([total, -o.total]);
  const changed = JSON.stringify(lines) !== JSON.stringify(o.lines);
  const paid = o.payment !== "pending";
  const setQty = (code: string, qty: number) => setLines((ls) => (qty <= 0 ? ls.filter((l) => l.code !== code) : ls.map((l) => (l.code === code ? { ...l, qty } : l))));

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit order #${o.id}`}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn variant="primary" disabled={!changed || !lines.length} onClick={() => (editOrder(o.id, lines, reason.trim()), onClose())}>
            Update order
          </Btn>
        </>
      }
    >
      <div className="space-y-3">
        <ProductSearch
          catalogue={catalogue}
          onPick={(c) =>
            setLines((ls) => (ls.some((l) => l.code === c.code) ? ls.map((l) => (l.code === c.code ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { code: c.code, name: c.name, price: c.price, qty: 1, image: c.image }]))
          }
        />
        <ul className="divide-y divide-[var(--line)]">
          {lines.map((l) => (
            <li key={l.code} className="flex items-center gap-3 py-2.5">
              <Thumb image={l.image} name={l.name} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium">{l.name}</span>
                <span className="text-[12.5px] text-muted">{rand(l.price)}</span>
              </span>
              <Stepper value={l.qty} onChange={(q) => setQty(l.code, q)} label={l.name} />
            </li>
          ))}
        </ul>
        {!lines.length && <p className="text-[13px] text-muted">An order needs at least one item. To drop everything, cancel the order instead.</p>}
        <Field label="Reason" hint="Shows in the order's timeline.">
          <input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Customer swapped colour on WhatsApp" />
        </Field>
        {changed && (
          <p className="rounded-xl bg-surface px-3 py-2.5 text-[13.5px]">
            New total <span className="font-semibold">{rand(total)}</span>
            {paid && diff > 0 && <> · the customer will owe {rand(diff)}</>}
            {paid && diff < 0 && <> · you&apos;ll owe them {rand(-diff)}</>}
          </p>
        )}
      </div>
    </Modal>
  );
}

/** After an edit: money still to collect, or to give back. */
export function OwingBanner({ o }: { o: Order }) {
  if (!o.owing) return null;
  const owes = o.owing > 0;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fff1d6] p-3 text-[13px] text-[#8a5300] dark:bg-[#fbbf72]/15 dark:text-[#fcd34d]">
      {owes ? `After the edit, the customer owes ${rand(o.owing)}.` : `After the edit, you owe the customer ${rand(-o.owing)}.`}
      <Btn variant="primary" onClick={() => settleOwing(o.id)}>
        {owes ? "Mark as received" : "Refund difference"}
      </Btn>
    </div>
  );
}

const reasons = ["Faulty", "Not as described", "Changed their mind", "Wrong item sent", "Arrived damaged"];

/** Start a return: which items are coming back, and why. */
export function StartReturn({ o, onClose }: { o: Order; onClose: () => void }) {
  const already = (code: string) => (o.returns ?? []).flatMap((r) => r.lines).filter((l) => l.code === code).reduce((t, l) => t + l.qty, 0);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [reason, setReason] = useState(reasons[0]);
  const picked = o.lines.filter((l) => qty[l.code]).map((l) => ({ code: l.code, name: l.name, qty: qty[l.code], price: l.price }));
  return (
    <Modal
      open
      onClose={onClose}
      title="Start a return"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn variant="primary" disabled={!picked.length} onClick={() => (returns.start(o.id, picked, reason), onClose())}>
            Start return
          </Btn>
        </>
      }
    >
      <div className="space-y-3">
        <ul className="divide-y divide-[var(--line)]">
          {o.lines.map((l) => {
            const max = l.qty - already(l.code);
            return (
              <li key={l.code} className="flex items-center gap-3 py-2.5">
                <Thumb image={l.image} name={l.name} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{l.name}</span>
                  <span className="text-[12.5px] text-muted">{max > 0 ? `${max} can come back` : "Already returned"}</span>
                </span>
                {max > 0 && (
                  <select className={`${inputCls} !w-20`} value={qty[l.code] ?? 0} onChange={(e) => setQty({ ...qty, [l.code]: Number(e.target.value) })} aria-label={`How many ${l.name}`}>
                    {Array.from({ length: max + 1 }, (_, i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                )}
              </li>
            );
          })}
        </ul>
        <Field label="Reason">
          <select className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)}>
            {reasons.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </Field>
        <p className="text-[12.5px] text-muted">Under the Consumer Protection Act, faulty goods can come back within 6 months; online orders also have a 7-day cooling-off period (ECT Act).</p>
      </div>
    </Modal>
  );
}

/** The order's returns: waiting for the parcel, received, then refunded and closed. */
export function ReturnsCard({ o, onRefund }: { o: Order; onRefund?: () => void }) {
  const [receiving, setReceiving] = useState<string | null>(null);
  const [restock, setRestock] = useState(true);
  if (!o.returns?.length) return null;
  return (
    <Card title="Returns">
      <ul className="space-y-3">
        {o.returns.map((r) => (
          <li key={r.id} className="rounded-xl bg-surface p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[14px] font-semibold">{r.status === "open" ? "Waiting for the items" : r.status === "received" ? "Received, not refunded yet" : "Closed"}</p>
              <span className="text-[12.5px] text-muted">{ago(r.at)}</span>
            </div>
            <p className="mt-1 text-[13.5px]">{r.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}</p>
            <p className="text-[12.5px] text-muted">
              {r.reason} · worth {rand(linesTotal(r.lines))}
            </p>
            {r.status !== "closed" && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {r.status === "open" && (
                  <Btn variant="primary" onClick={() => (setRestock(true), setReceiving(r.id))}>
                    Mark as received
                  </Btn>
                )}
                {r.status === "received" && (
                  <>
                    {onRefund && (
                      <Btn variant="primary" onClick={onRefund}>
                        Refund
                      </Btn>
                    )}
                    <Btn onClick={() => returns.close(o.id, r.id)}>Close return</Btn>
                  </>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      <Modal
        open={!!receiving}
        onClose={() => setReceiving(null)}
        title="Items received"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setReceiving(null)}>
              Cancel
            </Btn>
            <Btn variant="primary" onClick={() => (returns.receive(o.id, receiving!, restock), setReceiving(null))}>
              Confirm
            </Btn>
          </>
        }
      >
        <Switch checked={restock} onChange={setRestock} label="Put the items back in stock" hint={restock ? "They can be sold again." : "Faulty or damaged: they stay out of stock."} />
      </Modal>
    </Card>
  );
}
