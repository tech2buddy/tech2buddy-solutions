"use client";

import { useState } from "react";
import { rand, saveSettings, useAdmin } from "@/lib/admin/store";
import { pointsBalance, pointsValue } from "@/lib/admin/rewards";
import type { Order, Settings } from "@/lib/admin/types";
import { Btn, Card, Field, inputCls, NumberInput, Switch } from "./ui";
import { Locked, usePlan } from "./Plan";

type L = NonNullable<Settings["loyalty"]>;
type Off = NonNullable<Settings["offline"]>;

/** Settings card: customers earn points on what they spend and use them as money off. */
export function LoyaltyCard() {
  const { settings } = useAdmin();
  const { has } = usePlan();
  const saved = settings.loyalty ?? { on: false, earnPer: 10, pointValue: 0.1 };
  const [l, setL] = useState<L>(saved);
  const dirty = JSON.stringify(l) !== JSON.stringify(saved);
  const ok = l.earnPer > 0 && l.pointValue > 0;
  // what a customer gets back, as a percentage of what they spend
  const back = l.earnPer > 0 ? (l.pointValue / l.earnPer) * 100 : 0;

  if (!has("loyalty"))
    return (
      <Card title="Loyalty points">
        <Locked feature="loyalty">Customers earn points when they buy and spend them as money off. Part of Pro, from R299 a month.</Locked>
      </Card>
    );

  return (
    <Card title="Loyalty points">
      <Switch checked={l.on} onChange={(on) => setL({ ...l, on })} label="Customers earn points" hint="Points are earned on paid orders, on the items after discounts and refunds. Not on delivery." />
      {l.on && (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="1 point for every (R)">
              <NumberInput value={l.earnPer} onChange={(v) => setL({ ...l, earnPer: v ?? 0 })} />
            </Field>
            <Field label="Each point is worth (R)">
              <NumberInput value={l.pointValue} onChange={(v) => setL({ ...l, pointValue: v ?? 0 })} />
            </Field>
          </div>
          {ok && (
            <p className="mt-3 rounded-xl bg-black/[0.04] p-3 text-[13.5px] dark:bg-white/[0.06]">
              A customer who spends <b>R1 000</b> earns <b>{Math.floor(1000 / l.earnPer)} points</b>, worth <b>{rand(pointsValue(Math.floor(1000 / l.earnPer), l))}</b> off a later order.
              That&apos;s {back.toFixed(back % 1 ? 1 : 0)}% back.
              {back > 10 && " That's generous: most stores give 1–5%."}
            </p>
          )}
        </>
      )}
      {dirty && (
        <div className="mt-4 flex justify-end gap-2">
          <Btn variant="ghost" onClick={() => setL(saved)}>
            Discard
          </Btn>
          <Btn variant="primary" disabled={!ok} onClick={() => saveSettings({ ...settings, loyalty: l }, l.on ? "Updated loyalty points" : "Switched loyalty points off")}>
            Save
          </Btn>
        </div>
      )}
      <p className="mt-3 text-[12.5px] text-muted">Staff can spend a customer&apos;s points on an order from Create order. Shoppers will see and spend points online once the database and customer logins are connected.</p>
    </Card>
  );
}

/** A customer's points, for the customer details panel. */
export function CustomerPoints({ orders, used }: { orders: Order[]; used: number }) {
  const { settings } = useAdmin();
  const l = settings.loyalty;
  if (!l?.on) return null;
  const p = pointsBalance(orders, l, used);
  return (
    <p className="text-[13.5px]">
      <b className="tabular-nums">{p.balance} points</b> <span className="text-muted">worth {rand(pointsValue(p.balance, l))} · earned {p.earned}, used {p.used}</span>
    </p>
  );
}

/** Settings card: ways to pay that don't go through PayFast. */
export function OfflinePaymentsCard() {
  const { settings } = useAdmin();
  const { has } = usePlan();
  const saved: Off = settings.offline ?? { eft: false, bank: { holder: "", bank: "", account: "", branch: "" }, cashOnCollect: false };
  const [o, setO] = useState<Off>(saved);
  const dirty = JSON.stringify(o) !== JSON.stringify(saved);
  const bankOk = !o.eft || (o.bank.holder.trim() && o.bank.bank.trim() && /^\d{6,16}$/.test(o.bank.account.replace(/\s/g, "")) && /^\d{6}$/.test(o.bank.branch.trim()));
  const setBank = (k: keyof Off["bank"], v: string) => setO({ ...o, bank: { ...o.bank, [k]: v } });

  if (!has("eftAndCash"))
    return (
      <Card title="Other ways to pay">
        <Locked feature="eftAndCash">Let shoppers pay by bank transfer, or pay when they collect. Part of Grow, from R149 a month.</Locked>
      </Card>
    );

  return (
    <Card title="Other ways to pay">
      <div className="space-y-4">
        <Switch checked={o.eft} onChange={(eft) => setO({ ...o, eft })} label="Bank transfer (EFT)" hint="The order waits as unpaid until you see the money and mark it paid. Shoppers use the order number as reference." />
        {o.eft && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Account holder">
              <input className={inputCls} value={o.bank.holder} onChange={(e) => setBank("holder", e.target.value)} placeholder="e.g. Your Company (Pty) Ltd" />
            </Field>
            <Field label="Bank">
              <input className={inputCls} value={o.bank.bank} onChange={(e) => setBank("bank", e.target.value)} placeholder="e.g. FNB" />
            </Field>
            <Field label="Account number">
              <input className={inputCls} inputMode="numeric" value={o.bank.account} onChange={(e) => setBank("account", e.target.value)} />
            </Field>
            <Field label="Branch code" hint="6 digits. Most banks use one universal code.">
              <input className={inputCls} inputMode="numeric" value={o.bank.branch} onChange={(e) => setBank("branch", e.target.value)} />
            </Field>
          </div>
        )}
        <Switch checked={o.cashOnCollect} onChange={(cashOnCollect) => setO({ ...o, cashOnCollect })} label="Pay when collecting" hint="Only for collection orders. Cash or card machine at your counter." />
      </div>
      {dirty && (
        <div className="mt-4 flex justify-end gap-2">
          <Btn variant="ghost" onClick={() => setO(saved)}>
            Discard
          </Btn>
          <Btn variant="primary" disabled={!bankOk} onClick={() => saveSettings({ ...settings, offline: o }, "Updated other ways to pay")}>
            Save
          </Btn>
        </div>
      )}
      <p className="mt-3 text-[12.5px] text-muted">
        These show at the shop&apos;s checkout once the database is connected (orders need somewhere to be saved when PayFast isn&apos;t involved). Until then, take EFT and cash
        orders with Create order.
      </p>
    </Card>
  );
}
