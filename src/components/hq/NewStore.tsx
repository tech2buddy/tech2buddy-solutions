"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Btn, Card, Field, inputCls, Page } from "@/components/admin/ui";
import { plans, type PlanId } from "@/lib/admin/plans";
import { starters, type TradeId } from "@/lib/admin/starters";
import { addStore, freeAddress } from "@/lib/hq/store";
import { isEmail } from "@/lib/order";
import { planLine } from "./planLine";

/** Open a store for a seller we signed up ourselves. */
export default function NewStore() {
  const router = useRouter();
  const [f, setF] = useState({ name: "", owner: "", email: "", phone: "", trade: "tech" as TradeId, plan: "start" as PlanId });
  const set = (x: Partial<typeof f>) => setF((o) => ({ ...o, ...x }));
  const ok = !!f.name.trim() && !!f.owner.trim() && isEmail(f.email);
  const go = () => {
    const id = ok && addStore(f);
    if (id) router.push(`/hq/stores/view?id=${id}`);
  };
  const save = (
    <Btn variant="primary" disabled={!ok} onClick={go}>
      Add store
    </Btn>
  );
  return (
    <Page title="Add a store" back={{ href: "/hq/stores", label: "Stores" }} sub="For a seller you're signing up yourself." phoneBar={save}>
      <Card className="max-w-[640px]">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Store name" hint={f.name.trim() ? `Address: ${freeAddress(f.name)}` : undefined} className="sm:col-span-2">
            <input className={inputCls} maxLength={60} value={f.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Owner">
            <input className={inputCls} maxLength={80} value={f.owner} onChange={(e) => set({ owner: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className={inputCls} type="tel" maxLength={20} value={f.phone} onChange={(e) => set({ phone: e.target.value })} />
          </Field>
          <Field label="Email" hint="They'll sign in with this." className="sm:col-span-2">
            <input className={inputCls} type="email" maxLength={120} value={f.email} onChange={(e) => set({ email: e.target.value })} />
          </Field>
          <Field label="What they sell">
            <select className={inputCls} value={f.trade} onChange={(e) => set({ trade: e.target.value as TradeId })}>
              {starters.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Plan">
            <select className={inputCls} value={f.plan} onChange={(e) => set({ plan: e.target.value as PlanId })}>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {planLine(p)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mt-5 hidden md:block">{save}</div>
      </Card>
    </Page>
  );
}
