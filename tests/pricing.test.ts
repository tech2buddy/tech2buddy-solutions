import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toCents } from "../src/lib/money";
import { priceOrder } from "../src/lib/order";
import { amountOff, pricing, repriceEdit } from "../src/lib/admin/pricing";
import type { AdminState, Discount, Order, OrderLine } from "../src/lib/admin/types";

const past = "2020-01-01T00:00:00.000Z";
const d = (x: Partial<Discount> & Pick<Discount, "id" | "code" | "kind" | "value">): Discount =>
  ({ minSpend: 0, used: 0, startsAt: past, active: true, ...x }) as Discount;

const state = (discounts: Discount[] = []) =>
  ({
    products: [
      { code: "CAB", name: "Cable", price: 99, category: "cables" },
      { code: "CHG", name: "Charger", price: 399.99, category: "charging" },
      { code: "CHEAP", name: "Sticker", price: 0.1, category: "other" },
    ],
    discounts,
    settings: { delivery: { fee: 80, freeFrom: 1000 } },
  }) as unknown as AdminState;

const line = (code: string, price: number, qty: number): OrderLine => ({ code, name: code, price, qty }) as OrderLine;

const TEN = d({ id: "ten", code: "TEN", kind: "percent", value: 10 });
const BIG = d({ id: "big", code: "BIG", kind: "amount", value: 500 });
const FIFTY = d({ id: "fifty", code: "FIFTY", kind: "amount", value: 50, minSpend: 400 });
const B1G1 = d({ id: "b1g1", code: "CABLES2", kind: "bxgy", value: 100, buyQty: 1, getQty: 1, appliesTo: "categories", targets: ["cables"] });
const FREE = d({ id: "free", code: "Free delivery", kind: "free_shipping", value: 0, minSpend: 1000, auto: true });

describe("pricing an order", () => {
  it("adds up with no float noise", () => {
    const p = pricing(state(), [line("CHEAP", 0.1, 1), line("CHEAP2", 0.2, 1)], "collect");
    assert.equal(p.subtotal, 0.3);
    assert.equal(p.total, 0.3);
  });
  it("takes a percentage off to the cent", () => {
    const p = pricing(state([TEN]), [line("CAB", 99, 3)], "delivery", "ten");
    assert.equal(p.subtotal, 297);
    assert.equal(p.discount, 29.7);
    assert.equal(p.total, 347.3);
  });
  it("never takes off more than the items cost", () => {
    const p = pricing(state([BIG]), [line("CAB", 99, 1)], "delivery", "BIG");
    assert.equal(p.discount, 99);
    assert.equal(p.total, 80); // delivery is still paid
  });
  it("respects a minimum spend", () => {
    assert.equal(pricing(state([FIFTY]), [line("CAB", 99, 1)], "collect", "FIFTY").codeError, "Needs an order of R400 or more.");
    assert.equal(pricing(state([FIFTY]), [line("CHG", 399.99, 1)], "collect", "FIFTY").codeError, "Needs an order of R400 or more.");
    assert.equal(pricing(state([FIFTY]), [line("CHG", 399.99, 2)], "collect", "FIFTY").discount, 50);
  });
  it("gives free delivery from the threshold, and none when collecting", () => {
    assert.equal(pricing(state([FREE]), [line("CHG", 399.99, 3)], "delivery").shipping, 0); // R1 199.97
    assert.equal(pricing(state([FREE]), [line("CHG", 399.99, 2)], "delivery").shipping, 80); // R799.98
    assert.equal(pricing(state(), [line("CHG", 399.99, 2)], "collect").shipping, 0);
    assert.equal(pricing(state(), [], "delivery").total, 0); // empty basket pays no delivery
  });
  it("buy one get one free: the cheapest of each pair, only in the category", () => {
    const s = state([B1G1]);
    assert.equal(pricing(s, [line("CAB", 99, 1)], "collect", "CABLES2").codeError, "None of these items qualify for that code.");
    assert.equal(pricing(s, [line("CAB", 99, 2)], "collect", "CABLES2").discount, 99);
    assert.equal(pricing(s, [line("CAB", 99, 3)], "collect", "CABLES2").discount, 99);
    assert.equal(pricing(s, [line("CAB", 99, 4)], "collect", "CABLES2").discount, 198);
    assert.equal(pricing(s, [line("CAB", 99, 2), line("CHG", 399.99, 2)], "collect", "CABLES2").discount, 99); // chargers don't count
  });
  it("half price on the second item rounds to the cent", () => {
    const half = d({ ...B1G1, id: "half", code: "HALF", value: 50, appliesTo: "all" });
    assert.equal(amountOff(state(), half, [line("CHG", 399.99, 2)]), 200); // R199.995 → R200.00
  });
  it("caps a broken percentage at 100%", () => {
    const bad = d({ id: "bad", code: "BAD", kind: "percent", value: 150 });
    const p = pricing(state([bad]), [line("CAB", 99, 1)], "collect", "BAD");
    assert.equal(p.discount, 99);
    assert.equal(p.total, 0);
  });
  it("totals always equal items − discount + delivery, never below 0 (3 000 random orders)", () => {
    let seed = 7;
    const r = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    const all = [TEN, BIG, FIFTY, B1G1, FREE, d({ id: "p33", code: "P33", kind: "percent", value: 33.33 })];
    for (let i = 0; i < 3000; i++) {
      const lines = Array.from({ length: 1 + Math.floor(r() * 4) }, (_, k) => line(["CAB", "CHG", "CHEAP"][k % 3], Math.floor(r() * 200_000) / 100, 1 + Math.floor(r() * 5)));
      const code = all[Math.floor(r() * all.length)].code;
      const p = pricing(state(all), lines, r() < 0.5 ? "delivery" : "collect", code);
      const cents = lines.reduce((t, l) => t + toCents(l.price) * l.qty, 0);
      assert.equal(toCents(p.subtotal), cents);
      assert.ok(p.discount >= 0 && p.discount <= p.subtotal, "discount within the items");
      assert.ok(p.total >= 0, "never negative");
      assert.equal(toCents(p.total), toCents(p.subtotal) - toCents(p.discount) + toCents(p.shipping));
      assert.equal(p.total, Math.round(p.total * 100) / 100, "whole cents");
    }
  });
});

describe("editing an order", () => {
  const order = (x: Partial<Order>) => ({ subtotal: 1000, discount: 100, discountCode: "TEN", shipping: 80, total: 980, ...x }) as Order;
  it("works a percentage out again on the new items", () => {
    const p = repriceEdit(state([TEN]), order({}), [line("CAB", 100, 5)]);
    assert.deepEqual(p, { subtotal: 500, discount: 50, total: 530 });
  });
  it("keeps the same share if the code was deleted", () => {
    const p = repriceEdit(state([]), order({}), [line("CAB", 100, 5)]);
    assert.deepEqual(p, { subtotal: 500, discount: 50, total: 530 });
  });
  it("leaves an order without a discount alone", () => {
    const p = repriceEdit(state([TEN]), order({ discount: 0, total: 1080 }), [line("CAB", 100, 3)]);
    assert.deepEqual(p, { subtotal: 300, discount: 0, total: 380 });
  });
  it("can't discount below zero when items are removed", () => {
    const p = repriceEdit(state([BIG]), order({ discount: 500, discountCode: "BIG" }), [line("CAB", 99, 1)]);
    assert.deepEqual(p, { subtotal: 99, discount: 99, total: 80 });
  });
});

describe("the shop's checkout (what PayFast is asked to charge)", () => {
  it("prices from the catalogue, ignoring bad quantities", () => {
    const o = priceOrder({ "T2B-P01": 2, "NOPE": 3, "T2B-C01": -1 }, "delivery");
    assert.equal(o.lines.length, 1);
    assert.equal(o.subtotal, 698);
    assert.equal(o.shipping, 80);
    assert.equal(o.total, 778);
  });
  it("ships free from R1 000 and never charges delivery for collection", () => {
    assert.equal(priceOrder({ "T2B-P01": 3 }, "delivery").shipping, 0); // R1 047
    assert.equal(priceOrder({ "T2B-P01": 1 }, "collect").total, 349);
  });
  it("refuses silly quantities", () => {
    assert.equal(priceOrder({ "T2B-P01": 1000 }, "collect").lines.length, 0);
    assert.equal(priceOrder({ "T2B-P01": 1.9 }, "collect").subtotal, 349);
    assert.equal(priceOrder({ "T2B-P01": "2" as unknown as number }, "collect").subtotal, 698);
  });
});
