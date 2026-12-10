"use client";

import { useState } from "react";
import { adjustStock, ago, dateTime, useAdmin } from "@/lib/admin/store";
import type { AdminProduct, StockReason } from "@/lib/admin/types";
import { Btn, Empty, Field, inputCls, Modal, Tabs } from "./ui";
import { useMore } from "./views";

/** Every change to stock with its reason, newest first: sold, received, returned, damaged, counted. */
export function StockHistory({ code, limit }: { code?: string; limit?: number }) {
  const { stockLog } = useAdmin();
  const list = stockLog.filter((m) => !code || m.code === code).slice(0, limit ?? 300);
  const { shown, more } = useMore(list, code ? 6 : 12);
  if (!list.length) return <Empty>{code ? "No stock changes yet. They'll show here as items sell, arrive or get counted." : "No stock changes yet."}</Empty>;
  return (
    <>
      <ul className="divide-y divide-[var(--line)]">
        {shown.map((m, i) => (
          <li key={`${m.at}${m.sku ?? m.code}${i}`} className={`flex items-center gap-3 py-2.5 ${code ? "" : "px-4 md:px-5"}`}>
            <span className={`w-12 shrink-0 text-right text-[14px] font-semibold tabular-nums ${m.change > 0 ? "text-[#1a7f37] dark:text-[#4ade80]" : ""}`}>
              {m.change > 0 ? "+" : "−"}
              {Math.abs(m.change)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-medium">{code ? m.reason : m.name}</span>
              <span className="block truncate text-[12.5px] text-muted">
                {code ? (m.sku ? `${m.name.split(" – ")[1]} · ` : "") : `${m.reason} · `}
                {m.note ? `${m.note} · ` : ""}
                {m.by}
              </span>
            </span>
            <span className="shrink-0 text-right text-[12.5px] text-muted">
              <span className="block text-ink">{m.after} after</span>
              <span title={dateTime(m.at)}>{ago(m.at)}</span>
            </span>
          </li>
        ))}
      </ul>
      {more}
    </>
  );
}

const reasons: { v: StockReason; label: string; sign: 1 | -1 | 0 }[] = [
  { v: "Received", label: "Received", sign: 1 },
  { v: "Damaged", label: "Damaged / lost", sign: -1 },
  { v: "Counted", label: "Counted", sign: 0 },
];

/** Change stock with a reason, so the history explains every number. */
export function AdjustStock({ p, onClose }: { p: AdminProduct; onClose: () => void }) {
  const parts = p.variants?.length ? p.variants.map((v) => ({ code: v.sku, label: v.values.join(" / "), stock: v.stock })) : [{ code: p.code, label: p.name, stock: p.stock }];
  const [part, setPart] = useState(parts[0].code);
  const [reason, setReason] = useState<StockReason>("Received");
  const [n, setN] = useState("");
  const [note, setNote] = useState("");
  const now = parts.find((x) => x.code === part)!.stock;
  const r = reasons.find((x) => x.v === reason)!;
  const value = Math.floor(Number(n) || 0);
  const change = r.sign === 0 ? value - now : r.sign * Math.abs(value);
  const ok = n.trim() !== "" && change !== 0;
  return (
    <Modal
      open
      onClose={onClose}
      title="Adjust stock"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn variant="primary" disabled={!ok} onClick={() => (adjustStock(part, change, reason, note.trim() || undefined), onClose())}>
            Save
          </Btn>
        </>
      }
    >
      <div className="space-y-3">
        {parts.length > 1 && (
          <Field label="Variant">
            <select className={inputCls} value={part} onChange={(e) => setPart(e.target.value)}>
              {parts.map((x) => (
                <option key={x.code} value={x.code}>
                  {x.label} ({x.stock} in stock)
                </option>
              ))}
            </select>
          </Field>
        )}
        <Tabs value={reason} onChange={setReason} items={reasons.map((x) => ({ v: x.v, label: x.label }))} />
        <Field label={r.sign === 0 ? "How many are on the shelf?" : r.sign > 0 ? "How many arrived?" : "How many to take off?"} hint={`${now} in stock now${ok ? ` → ${now + change} after` : ""}`}>
          <input className={inputCls} inputMode="numeric" value={n} onChange={(e) => setN(e.target.value.replace(/[^0-9]/g, ""))} autoFocus />
        </Field>
        <Field label="Note" hint="Optional, e.g. supplier invoice number.">
          <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}
