import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cheapest, hasFeature, monthCost, planFor, planOf, plans } from "../src/lib/admin/plans";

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
    assert.equal(planFor("variants").id, "grow");
    assert.equal(planFor("csv").id, "pro");
    assert.equal(hasFeature("start", "variants"), false);
    assert.equal(hasFeature(undefined, "csv"), true); // Tech2Buddy's own store is Pro
  });
});
