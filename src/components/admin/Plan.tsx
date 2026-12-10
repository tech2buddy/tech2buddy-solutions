"use client";

import { useState } from "react";
import { sum } from "@/lib/money";
import { changePlan, rand, useAdmin } from "@/lib/admin/store";
import { cheapest, feature as info, givesUp, hasFeature, isBigger, monthCost, planFor, planOf, plans, type Feature, type PlanId } from "@/lib/admin/plans";
import PlanPoints from "@/components/PlanPoints";
import { Btn, Card, Modal, Page, Tabs } from "./ui";
import { customTier } from "@/lib/admin/custom";
import { to } from "@/lib/admin/place";
import { waLink } from "@/lib/site";

const DAY = 86_400_000;

/** The store's plan, and whether it includes a feature. */
export function usePlan() {
  const { settings } = useAdmin();
  const plan = planOf(settings.plan);
  return { plan, has: (f: Feature) => hasFeature(plan.id, f) };
}

/** Shown in place of a feature the store's plan doesn't include. */
export function Locked({ feature, title, need, children }: { feature?: Feature; title?: string; need?: PlanId; children?: React.ReactNode }) {
  const p = need ? planOf(need) : feature ? planFor(feature) : plans[1];
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.06] sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold">{title ?? (feature ? info(feature).name : p.name)}</p>
        <p className="mt-0.5 text-[13.5px] text-muted">{children} {need ? `${p.name} is` : `Part of ${p.name},`} {rand(p.monthly)} a month.</p>
      </div>
      <Btn variant="primary" href={to("/plan")}>
        See plans
      </Btn>
    </div>
  );
}

/** A count under its label, with how close it is to the plan's limit: "12 of 25". */
function Usage({ label, used, max }: { label: string; used: number; max?: number }) {
  const full = max !== undefined && used >= max;
  return (
    <div className="px-3 first:pl-0 last:pr-0 sm:px-5">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-1 tabular-nums">
        <span className={`text-[20px] font-semibold leading-none tracking-tight ${full ? "text-red-600 dark:text-red-400" : ""}`}>{used}</span>
        {max !== undefined && <span className="text-[13px] text-muted"> of {max}</span>}
      </p>
      {max !== undefined && (
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.1]">
          <div className={`h-full rounded-full ${full ? "bg-red-500" : "bg-ink dark:bg-white"}`} style={{ width: `${Math.min(100, (used / max) * 100)}%` }} />
        </div>
      )}
    </div>
  );
}

/** What stops on a smaller plan. Also used in HQ, before we move a store down. */
export function GivesUp({ features, limits }: ReturnType<typeof givesUp>) {
  return (
    <div className="space-y-4 pb-1 text-[14px]">
      {features.length > 0 && (
        <div>
          <p className="font-semibold">These will stop</p>
          <ul className="mt-1.5 grid gap-x-4 gap-y-1 text-muted sm:grid-cols-2">
            {features.map((f) => (
              <li key={f}>{info(f).name}</li>
            ))}
          </ul>
        </div>
      )}
      {limits.map((x) => (
        <p key={x}>{x}</p>
      ))}
      <p className="text-muted">Nothing is deleted. Discounts the smaller plan doesn&apos;t include are switched off, and gift cards already sold still work.</p>
    </div>
  );
}

export default function PlanPage() {
  const { settings, orders, products, staff, discounts } = useAdmin();
  const [now] = useState(() => Date.now());
  const plan = planOf(settings.plan);
  const [look, setLook] = useState<PlanId>(plan.id); // the plan shown on phones

  // our fee is on online sales paid through the store, not cash or hand-made orders
  const month = orders.filter((o) => o.source !== "manual" && o.payment !== "pending" && o.payment !== "voided" && now - new Date(o.createdAt).getTime() < 30 * DAY);
  const sales = sum(month.flatMap((o) => [o.total, -o.refunded]));
  const paid = monthCost(plan, sales);
  const best = cheapest(sales, { products: products.length, staff: staff.length });
  const saving = sum([paid, -monthCost(best, sales)]);
  const codes = discounts.filter((d) => !d.auto && d.active).length;

  // moving up is instant; moving down first shows what stops
  const [down, setDown] = useState<PlanId | null>(null);
  const move = (id: PlanId) => {
    changePlan(id);
    setLook(id);
    setDown(null);
  };
  const choose = (id: PlanId) => (isBigger(id, plan.id) ? move(id) : setDown(id));
  const loses = down && givesUp(plan.id, down, { products: products.length, staff: staff.length });

  return (
    <Page title="Plan" sub="Launch prices for the first 20 stores, locked for 12 months.">
      <div className="space-y-3 md:space-y-4">
        <Card>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <p className="text-[13px] text-muted">Your plan</p>
              <p className="mt-1.5 text-[28px] font-semibold leading-none tracking-tight md:text-[32px]">{plan.name}</p>
              <p className="mt-2 text-[13.5px] text-muted">
                {plan.monthly ? `${rand(plan.monthly)} a month` : "Free"}
                {plan.feePct ? ` + ${plan.feePct}% per sale` : ", no fee per sale"}
              </p>
            </div>
            <div>
              <p className="text-[13px] text-muted">Cost, last 30 days</p>
              <p className="mt-1.5 text-[28px] font-semibold leading-none tracking-tight tabular-nums md:text-[32px]">{rand(paid)}</p>
              <p className="mt-2 text-[13.5px] text-muted">on {rand(sales)} of online sales</p>
            </div>
          </div>

          {saving > 0 && best.id !== plan.id && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-ink p-4 text-white dark:bg-white dark:text-ink">
              <p className="min-w-0 flex-1 text-[14px]">
                On <b>{best.name}</b> the last 30 days would have cost <b>{rand(monthCost(best, sales))}</b>. That&apos;s <b>{rand(saving)} less</b>.
              </p>
              <button type="button" onClick={() => choose(best.id)} className="a-press h-9 rounded-full bg-white px-4 text-[13.5px] font-semibold text-ink dark:bg-ink dark:text-white">
                Switch to {best.name}
              </button>
            </div>
          )}

          <div className="mt-5 grid grid-cols-3 divide-x divide-[var(--line)] border-t border-line pt-5">
            <Usage label="Products" used={products.length} max={plan.products} />
            <Usage label="Staff logins" used={staff.length} max={plan.staff} />
            <Usage label="Codes in use" used={codes} max={plan.codes} />
          </div>
        </Card>

        <div className="lg:hidden">
          <Tabs value={look} onChange={setLook} items={plans.map((p) => ({ v: p.id, label: p.name }))} />
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {plans.map((p, i) => {
            const mine = p.id === plan.id;
            return (
              <section key={p.id} className={`a-card a-view flex-col rounded-[20px] p-5 ${look === p.id ? "flex" : "hidden lg:flex"} ${mine ? "ring-2 ring-ink dark:ring-white" : ""}`}>
                <p className="text-[15px] font-semibold">{p.name}</p>
                <p className="mt-3 flex items-baseline gap-1">
                  <span className="text-[34px] font-semibold leading-none tracking-tight">{p.monthly ? rand(p.monthly) : "R0"}</span>
                  <span className="text-[13.5px] text-muted">/month</span>
                </p>
                <p className="mt-1 text-[13.5px] font-medium">{p.feePct ? `+ ${p.feePct}% per sale` : "No fee per sale"}</p>
                <p className="mt-3 text-[13.5px] text-muted lg:min-h-[2lh]">{p.pitch}</p>

                <div className="mt-5 text-[14px]">
                  <PlanPoints p={p} soon />
                </div>

                <div className="mt-auto pt-5">
                  {mine ? (
                    <p className="flex h-10 items-center justify-center rounded-full bg-black/[0.05] text-[13.5px] font-semibold dark:bg-white/[0.08] md:h-9">Your plan</p>
                  ) : (
                    <Btn variant={i > plans.findIndex((x) => x.id === plan.id) ? "primary" : "secondary"} className="w-full" onClick={() => choose(p.id)}>
                      {i > plans.findIndex((x) => x.id === plan.id) ? "Upgrade" : "Switch"} to {p.name}
                    </Btn>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <section className="a-card flex flex-col gap-4 rounded-[20px] p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold">
              {customTier.name} <span className="font-normal text-muted">· after Pro</span>
            </p>
            <p className="mt-1 text-[13.5px] text-muted">
              {customTier.line} {customTier.points.join(". ")}.
            </p>
          </div>
          <a
            href={waLink(customTier.ask)}
            target="_blank"
            rel="noreferrer"
            className="a-press inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-black/[0.06] px-4 text-[14px] font-semibold dark:bg-white/[0.12] md:h-9 md:text-[13.5px]"
          >
            Talk to us
          </a>
        </section>

        <p className="px-1 text-[12.5px] text-muted">
          Demo: switching is instant so you can see each plan. Once billing is connected, paid plans are charged monthly through PayFast and the fee per sale is taken automatically with split
          payments. PayFast&apos;s own fees are separate.
        </p>
      </div>

      <Modal
        open={!!down}
        onClose={() => setDown(null)}
        title={down ? `Move to ${planOf(down).name}?` : ""}
        footer={
          <>
            <Btn onClick={() => setDown(null)}>Stay on {plan.name}</Btn>
            <Btn variant="primary" onClick={() => down && move(down)}>
              Move to {down && planOf(down).name}
            </Btn>
          </>
        }
      >
        {loses && <GivesUp {...loses} />}
      </Modal>
    </Page>
  );
}
