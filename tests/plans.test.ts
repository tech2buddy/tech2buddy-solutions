import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { added, cheapest, discountBlock, featuresIn, fitDiscounts, givesUp, groups, hasFeature, monthCost, planFor, planOf, plans, roomFor } from "../src/lib/admin/plans";
import type { Discount } from "../src/lib/admin/types";

describe("plans", () => {
  it("cost a month = fee + cut of sales, to the cent", () => {
    assert.equal(monthCost(planOf("start"), 1000), 30);
    assert.equal(monthCost(planOf("grow"), 1000), 159);
    assert.equal(monthCost(planOf("pro"), 1000), 299);
    assert.equal(monthCost(planOf("start"), 333.33), 10); // 3% of R333.33 = R9.9999
  });
  it("suggests the cheapest plan for the sales", () => {
    assert.equal(cheapest(0).id, "start");
    assert.equal(cheapest(7000).id, "start"); // R210 vs R219
    assert.equal(cheapest(8000).id, "grow"); // R240 vs R229
    assert.equal(cheapest(20000).id, "pro"); // R349 vs R299
  });
  it("each plan includes everything the plan below has", () => {
    for (let i = 1; i < plans.length; i++) for (const f of plans[i - 1].features) assert.ok(plans[i].features.includes(f), `${plans[i].id} missing ${f}`);
  });
  it("knows which plan unlocks a feature", () => {
    assert.equal(planFor("themes").id, "grow");
    assert.equal(planFor("bulkEdit").id, "pro");
    assert.equal(hasFeature("start", "themes"), false);
    assert.equal(hasFeature(undefined, "bulkEdit"), true); // Tech2Buddy's own store is Pro
  });
  it("puts every feature in exactly one group and one plan", () => {
    const grouped = groups.flatMap((g) => featuresIn(g.id));
    assert.equal(new Set(grouped).size, grouped.length);
    assert.deepEqual([...grouped].sort(), [...planOf("pro").features].sort());
    assert.deepEqual(plans.flatMap((p) => added(p)).sort(), [...grouped].sort());
  });
  it("never suggests a plan the shop is too big for", () => {
    assert.equal(cheapest(0, { products: 26 }).id, "grow");
    assert.equal(cheapest(0, { products: 10, staff: 4 }).id, "pro");
    assert.equal(cheapest(0, { products: 25, staff: 1 }).id, "start");
  });
});

const code = (id: string, more: Partial<Discount> = {}): Discount => ({ id, code: id, kind: "percent", value: 10, minSpend: 0, used: 0, startsAt: "2026-01-01", active: true, ...more });

describe("limits", () => {
  it("counts the room left for products", () => {
    assert.equal(roomFor(planOf("start"), 24), 1);
    assert.equal(roomFor(planOf("start"), 40), 0);
    assert.equal(roomFor(planOf("pro"), 9000), Infinity);
  });
  it("blocks discounts the plan doesn't include, but always lets you switch one off", () => {
    const start = planOf("start");
    assert.equal(discountBlock(code("a"), [], start), undefined);
    assert.equal(discountBlock(code("a"), [code("a")], start), undefined); // itself doesn't count
    assert.equal(discountBlock(code("b"), [code("a")], start), "codes");
    assert.equal(discountBlock(code("b", { auto: true }), [], start), "automaticDiscounts");
    assert.equal(discountBlock(code("b", { kind: "bxgy" }), [], start), "buyXGetY");
    assert.equal(discountBlock(code("b", { auto: true, active: false }), [], start), undefined);
    assert.equal(discountBlock(code("b", { kind: "bxgy", auto: true }), [code("a")], planOf("grow")), undefined);
  });
  it("moving down switches off what doesn't fit and deletes nothing", () => {
    const list = [code("a"), code("b"), code("c", { auto: true }), code("d", { active: false })];
    assert.deepEqual(fitDiscounts(list, planOf("start")).map((d) => d.active), [true, false, false, false]);
    assert.deepEqual(fitDiscounts(list, planOf("grow")), list);
  });
  it("says what a smaller plan gives up", () => {
    const x = givesUp("pro", "start", { products: 63, staff: 2 });
    assert.ok(x.features.includes("giftCards") && x.features.includes("themes"));
    assert.ok(!x.features.includes("newsletter")); // not built yet, so nobody loses it
    assert.equal(x.limits.length, 2);
    assert.deepEqual(givesUp("grow", "pro", { products: 63, staff: 2 }), { features: [], limits: [] });
  });
});
