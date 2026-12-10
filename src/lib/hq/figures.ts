import { percentOf, sum } from "../money";
import { planOf, plans, type PlanId } from "../admin/plans";
import type { Case, HqState, HqStore, Income, LeftWhy, SplitIssue } from "./types";

/** Sums for HQ. Pure functions, all money through lib/money, so the tests can run them. */

const DAY = 86_400_000;
const add = (n: number[]) => n.reduce((a, b) => a + b, 0);

/** Money that went through a store in its last `days` days. */
export const salesOf = (s: HqStore, days = 30) => sum(s.sales.slice(-days));
export const ordersOf = (s: HqStore, days = 30) => add(s.orders.slice(-days));

/** Our percentage of those sales, at the store's plan. */
export const cutOf = (s: HqStore, days = 30) => sum(s.sales.slice(-days).map((d) => percentOf(d, planOf(s.plan).feePct)));

/** Does this store owe us a plan fee this month? Closed and paused stores don't, nor do free months. */
const billed = (s: HqStore) => !s.freeMonths && (s.status === "live" || s.status === "setup") && planOf(s.plan).monthly > 0;

/** What comes in from plans each month, leaving out payments that failed. */
export const planIncome = (stores: HqStore[]) => sum(stores.filter((s) => billed(s) && s.planPayment === "ok").map((s) => planOf(s.plan).monthly));
export const planFailed = (stores: HqStore[]) => stores.filter((s) => billed(s) && s.planPayment === "failed");

export const stepNames = { products: "Add products", design: "Design the shop", payments: "Connect PayFast", delivery: "Set delivery" } as const;
export const stepsLeft = (s: HqStore) => (Object.keys(stepNames) as (keyof typeof stepNames)[]).filter((k) => !s.steps[k]);

export const checkNames = {
  identity: ["Who they are", "ID or company papers match the owner"],
  bank: ["PayFast", "Their account is verified, in their own name"],
  details: ["Shop details", "Legal name, address, contact and returns show on the shop"],
  goods: ["What they sell", "Nothing on our can't-be-sold list, and nothing fake"],
  terms: ["Agreements", "They accepted our terms and the privacy agreement"],
} as const;
export const checksLeft = (s: HqStore) => (Object.keys(checkNames) as (keyof typeof checkNames)[]).filter((k) => !s.checks[k]);

/** The seller has done their part; now it's our turn to check and open the shop. */
export const toCheck = (s: HqStore) => s.status === "setup" && !stepsLeft(s).length;
export const mayOpen = (s: HqStore) => toCheck(s) && !checksLeft(s).length;

/** Reasons to look closer at a store. Simple rules, so the reason can always be explained to the seller. */
export function worries(s: HqStore, cases: Case[]): string[] {
  const n = ordersOf(s);
  const open = cases.filter((c) => c.storeId === s.id && c.state !== "done").length;
  return [
    s.late >= 3 && `${s.late} paid orders not sent after five days`,
    n >= 10 && s.refunds / n > 0.1 && `${Math.round((s.refunds / n) * 100)}% of orders refunded`,
    open >= 2 && `${open} open complaints`,
  ].filter((x): x is string => !!x);
}

/** Someone who asks about their details must get an answer within 30 days. */
export const daysLeft = (asked: string, at: number) => 30 - Math.floor((at - new Date(asked).getTime()) / DAY);

/** A business must register for VAT once it takes more than this in any 12 months (since 1 April 2026). */
export const vatLimit = 2_300_000;
export const yearIncome = (months: Income[]) => sum(months.slice(-12).flatMap((m) => [m.platform, m.store, m.studio]));

export const whyLeft = (stores: HqStore[]) => {
  const n = new Map<LeftWhy, number>();
  stores.forEach((s) => s.status === "closed" && s.leftWhy && n.set(s.leftWhy, (n.get(s.leftWhy) ?? 0) + 1));
  return [...n].sort((a, b) => b[1] - a[1]);
};

/** Where a store really is: "quiet" = open, but nothing sold in two weeks; "stuck" = a week old and still not open. */
export type Standing = "selling" | "quiet" | "setup" | "stuck" | "paused" | "closed";
export function standing(s: HqStore, at: number): Standing {
  if (s.status === "paused" || s.status === "closed") return s.status;
  if (s.status === "setup") return at - new Date(s.createdAt).getTime() > 7 * DAY ? "stuck" : "setup";
  return salesOf(s, 14) > 0 ? "selling" : "quiet";
}

/** Shopper names and numbers show only while the seller's permission lasts. */
export const mayTrustUs = (s: HqStore, at: number) => s.access?.state === "given" && !!s.access.until && new Date(s.access.until).getTime() > at;

/** More than zero = PayFast paid us too little. */
export const splitGap = (i: SplitIssue) => sum([i.expected, -i.got]);

/** Our percentage, day by day, over every store (oldest first, 30 days). */
export const cutByDay = (stores: HqStore[]) => Array.from({ length: 30 }, (_, d) => sum(stores.map((s) => percentOf(s.sales[d] ?? 0, planOf(s.plan).feePct))));

/** How far new sellers get. Each step counts only stores that also did the ones before it. */
export function funnel(stores: HqStore[]) {
  const steps: [string, (s: HqStore) => boolean][] = [
    ["Signed up", () => true],
    ["Added products", (s) => s.steps.products],
    ["Designed the shop", (s) => s.steps.design],
    ["Connected PayFast", (s) => s.steps.payments],
    ["Made a sale", (s) => salesOf(s) > 0],
  ];
  let left = stores;
  return steps.map(([label, test]) => {
    left = left.filter(test);
    return { label, n: left.length };
  });
}

export const byPlan = (stores: HqStore[]) =>
  plans.map((p) => {
    const on = stores.filter((s) => s.plan === p.id && s.status !== "closed");
    return { plan: p, n: on.length, fees: planIncome(on), cut: sum(on.map((s) => cutOf(s))) };
  });

export const reach = (stores: HqStore[], to: "all" | PlanId) => stores.filter((s) => s.status !== "closed" && (to === "all" || s.plan === to)).length;

/** Everything waiting on us, for the home page and the menu counts. */
export const waiting = (s: HqState, at: number) => ({
  tickets: s.tickets.filter((t) => t.state === "new").length,
  stuck: s.stores.filter((x) => standing(x, at) === "stuck").length,
  failed: planFailed(s.stores).length,
  splits: s.splits.filter((i) => i.state === "open").length,
  jobs: s.jobs.filter((j) => j.state === "failed").length,
  checks: s.stores.filter(toCheck).length,
  cases: s.cases.filter((c) => c.state === "new").length,
  privacy: s.privacy.filter((p) => !p.done).length + s.leaks.filter((l) => !l.ownersTold || !l.regulatorTold).length,
  leads: s.leads.filter((l) => l.stage === "New").length,
  down: s.services.filter((x) => x.state !== "ok").length,
});
