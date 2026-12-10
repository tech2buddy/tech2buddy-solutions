import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { hqCan, hqCanOpen } from "../src/lib/hq/access";
import { byPlan, cutByDay, cutOf, funnel, checksLeft, daysLeft, mayOpen, mayTrustUs, planFailed, planIncome, reach, salesOf, splitGap, standing, toCheck, vatLimit, waiting, whyLeft, worries, yearIncome } from "../src/lib/hq/figures";
import { seedHq, slug } from "../src/lib/hq/seed";
import { seed as seedShop } from "../src/lib/admin/seed";
import { sum } from "../src/lib/money";

const now = Date.UTC(2026, 11, 10, 10);
const s = seedHq(now);
const store = (name: string) => s.stores.find((x) => x.name === name)!;

test("our percentage follows the store's plan", () => {
  const x = { ...store("Sugar Street Bakes"), sales: [100, 250.5], orders: [1, 1] };
  assert.equal(cutOf({ ...x, plan: "start" }), 10.52); // 3.00 + 7.52, rounded per day
  assert.equal(cutOf({ ...x, plan: "grow" }), 3.51);
  assert.equal(cutOf({ ...x, plan: "pro" }), 0);
});

test("the daily, by-store and by-plan totals agree", () => {
  const total = sum(s.stores.map((x) => cutOf(x)));
  assert.equal(sum(cutByDay(s.stores)), total);
  assert.equal(sum(byPlan(s.stores).map((b) => b.cut)), total);
  assert.equal(sum(byPlan(s.stores).map((b) => b.fees)), planIncome(s.stores));
});

test("plan income leaves out failed payments and stores that are paused or closed", () => {
  const grow = { ...store("Bloom and Braid") };
  assert.equal(planIncome([grow]), 149);
  assert.equal(planIncome([{ ...grow, planPayment: "failed" }]), 0);
  assert.equal(planIncome([{ ...grow, status: "paused" }]), 0);
  assert.equal(planIncome([{ ...grow, status: "closed" }]), 0);
  assert.deepEqual(planFailed(s.stores).map((x) => x.name), ["Little Acorn Kids"]);
});

test("where a store stands", () => {
  assert.equal(standing(store("Kasi Thread Co"), now), "selling");
  assert.equal(standing(store("Harbour Tailors"), now), "quiet");
  assert.equal(standing(store("Glow by Ntombi"), now), "stuck");
  assert.equal(standing(store("Sole Society"), now), "setup");
  assert.equal(standing(store("Rosebank Rail"), now), "paused");
});

test("each step of the funnel is at most the one before", () => {
  const n = funnel(s.stores).map((x) => x.n);
  assert.equal(n[0], s.stores.length);
  n.slice(1).forEach((x, i) => assert.ok(x <= n[i]));
});

test("shopper details need the seller's yes, and it runs out", () => {
  const x = store("Kasi Thread Co");
  const until = new Date(now + 1000).toISOString();
  assert.equal(mayTrustUs(x, now), false);
  assert.equal(mayTrustUs({ ...x, access: { state: "asked", why: "", until } }, now), false);
  assert.equal(mayTrustUs({ ...x, access: { state: "given", why: "", until } }, now), true);
  assert.equal(mayTrustUs({ ...x, access: { state: "given", why: "", until } }, now + 2000), false);
});

test("what PayFast still owes us, and what's waiting", () => {
  assert.equal(splitGap(s.splits[0]), 8.4);
  assert.equal(splitGap(s.splits[1]), 6.2);
  assert.deepEqual(waiting(s, now), { tickets: 2, stuck: 2, failed: 1, splits: 2, jobs: 3, checks: 1, cases: 1, privacy: 1, leads: 1, down: 1 });
  assert.equal(reach(s.stores, "all"), s.stores.length - 1); // not the closed one
  assert.ok(salesOf(store("Kasi Thread Co")) > 0);
});

test("HQ roles", () => {
  assert.ok(hqCanOpen("Founder", "/hq/team"));
  assert.ok(hqCanOpen("Support", "/hq/stores/view"));
  for (const p of ["/hq/money", "/hq/team", "/hq/features", "/hq/messages", "/hq/stores/new", "/hq/our-store", "/hq/our-store/payouts", "/hq/launch"]) assert.equal(hqCanOpen("Support", p), false, p);
  for (const p of ["/hq/support", "/hq/team", "/hq/stores/new", "/hq/safety", "/hq/leads", "/hq/our-store", "/hq/our-store/orders"]) assert.equal(hqCanOpen("Finance", p), false, p);
  assert.equal(hqCan("Support", "manage"), false);
});

test("store addresses are clean", () => {
  assert.equal(slug("Mama's Atchar"), "mamas-atchar");
  assert.equal(slug("  Glow & Co! "), "glow-co");
});

test("a shop opens only when the seller is ready and every check is done", () => {
  const x = store("Mama's Atchar");
  assert.ok(toCheck(x));
  assert.equal(mayOpen(x), false);
  assert.deepEqual(checksLeft(x), ["identity", "details", "goods"]);
  const checks = { identity: true, bank: true, details: true, goods: true, terms: true };
  assert.ok(mayOpen({ ...x, checks }));
  assert.equal(mayOpen({ ...x, checks, steps: { ...x.steps, payments: false } }), false);
  assert.equal(mayOpen({ ...x, checks, status: "paused" }), false);
});

test("free months bring in no plan fee", () => {
  const x = store("Bloom and Braid");
  assert.equal(planIncome([{ ...x, freeMonths: 2 }]), 0);
  assert.ok(cutOf({ ...x, freeMonths: 2 }) > 0);
});

test("stores to keep an eye on, and why stores left", () => {
  assert.deepEqual(worries(store("Kasi Thread Co"), s.cases), []);
  assert.equal(worries(store("Second Story Thrift"), s.cases).length, 3);
  assert.deepEqual(whyLeft(s.stores), [["Stopped selling", 1]]);
});

test("privacy answers are due in 30 days; VAT looks at the last 12 months", () => {
  assert.equal(daysLeft(new Date(now - 6 * 86_400_000).toISOString(), now), 24);
  assert.ok(daysLeft(new Date(now - 33 * 86_400_000).toISOString(), now) < 0);
  const m = { month: "2026-01", platform: 100, store: 50, studio: 0.5 };
  assert.equal(yearIncome(Array(13).fill(m)), 1806);
  assert.equal(vatLimit, 2_300_000);
  assert.equal(s.income.length, 12);
  assert.equal(s.income[11].month, "2026-12");
});

test("our store and the demo client have their own products, names and people", () => {
  const ours = seedShop(now);
  const client = seedShop(now, "client");
  assert.equal(ours.settings.store.name, "Tech2Buddy");
  assert.equal(client.settings.store.name, "Kasi Thread Co");
  const codes = new Set(ours.products.map((p) => p.code));
  assert.ok(client.products.every((p) => !codes.has(p.code)));
  assert.ok(client.orders.every((o) => o.lines.every((l) => !codes.has(l.code))));
  assert.ok(!JSON.stringify(client).toLowerCase().includes("tech2buddy"));
});

test("HQ and the seller admin never link to each other", () => {
  const read = (dir: string) => readdirSync(new URL(`../src/${dir}/`, import.meta.url)).map((f) => [f, readFileSync(new URL(`../src/${dir}/${f}`, import.meta.url), "utf8")] as const);
  for (const [f, code] of [...read("components/hq"), ...read("lib/hq")]) {
    assert.ok(!/["'`]\/admin/.test(code), `${f} links to the seller admin`);
    if (f !== "OurStore.tsx") assert.ok(!code.includes("lib/admin/store"), `${f} reads a store's data`);
  }
  // the frame has a "Back to HQ" link, drawn only around our own store
  for (const [f, code] of read("components/admin")) if (f !== "AdminShell.tsx") assert.ok(!/["'`]\/hq|lib\/hq|components\/hq/.test(code), `${f} knows about HQ`);
});

test("every page of our own store checks the HQ role first", () => {
  const dir = new URL("../src/app/hq/our-store/", import.meta.url);
  const pages = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => f.endsWith("page.tsx"));
  assert.ok(pages.length > 15);
  for (const f of pages) assert.ok(readFileSync(new URL(f.replaceAll("\\", "/"), dir), "utf8").includes("components/hq/OwnScreen"), f);
});
