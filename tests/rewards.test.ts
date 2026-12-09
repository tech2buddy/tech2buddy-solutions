import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanGiftCode, giftCardPays, giftCardProblem, newGiftCode, pointsBalance, pointsFor, pointsUsable, pointsValue } from "../src/lib/admin/rewards";
import { accountantCsv, profitReport } from "../src/lib/admin/reports";
import { canOpen, can } from "../src/lib/admin/roles";
import { pricing } from "../src/lib/admin/pricing";
import type { AdminProduct, AdminState, GiftCard, Order } from "../src/lib/admin/types";

const card = (x: Partial<GiftCard> = {}): GiftCard => ({ id: "g1", code: "GIFT-ABCD-EFGH", initial: 500, balance: 500, createdAt: "2026-01-01", note: "", active: true, uses: [], ...x });
const order = (x: Partial<Order>): Order =>
  ({ id: "1", createdAt: "2026-11-15T10:00:00.000Z", customer: { name: "A", email: "a@x.co", phone: "" }, method: "collect", lines: [], subtotal: 0, discount: 0, shipping: 0, total: 0, refunded: 0, payment: "paid", payMethod: "Card", fulfilment: "unfulfilled", status: "open", note: "", tags: [], timeline: [], ...x }) as Order;

describe("gift cards", () => {
  it("makes readable codes with no look-alike letters", () => {
    for (let i = 0; i < 500; i++) assert.match(newGiftCode(), /^GIFT-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);
  });
  it("tidies what staff type", () => {
    assert.equal(cleanGiftCode("gift abcd efgh"), "GIFT-ABCD-EFGH");
    assert.equal(cleanGiftCode("abcd-efgh"), "GIFT-ABCD-EFGH");
  });
  it("refuses cards that can't be used", () => {
    assert.equal(giftCardProblem(undefined), "No gift card with that code.");
    assert.equal(giftCardProblem(card({ active: false })), "That gift card has been switched off.");
    assert.equal(giftCardProblem(card({ expiresAt: "2020-01-01" })), "That gift card has expired.");
    assert.equal(giftCardProblem(card({ balance: 0 })), "That gift card has no money left on it.");
    assert.equal(giftCardProblem(card()), undefined);
  });
  it("pays what's due, up to what's on the card", () => {
    assert.equal(giftCardPays(card({ balance: 500 }), 349.99), 349.99);
    assert.equal(giftCardPays(card({ balance: 100.1 }), 349.99), 100.1);
    assert.equal(giftCardPays(card({ balance: 500 }), 0), 0);
  });
});

describe("loyalty points", () => {
  const l = { on: true, earnPer: 10, pointValue: 0.1 };
  it("earns on items after discounts and refunds, not delivery", () => {
    assert.equal(pointsFor(order({ subtotal: 1000, discount: 100, shipping: 80, total: 980 }), l), 90);
    assert.equal(pointsFor(order({ subtotal: 1000, refunded: 200, total: 1000, payment: "partially_refunded" }), l), 80);
    assert.equal(pointsFor(order({ subtotal: 99.99, total: 99.99 }), l), 9); // only full R10s
  });
  it("earns nothing on unpaid, cancelled or refunded orders", () => {
    assert.equal(pointsFor(order({ subtotal: 500, payment: "pending" }), l), 0);
    assert.equal(pointsFor(order({ subtotal: 500, status: "cancelled" }), l), 0);
    assert.equal(pointsFor(order({ subtotal: 500, payment: "refunded", refunded: 500 }), l), 0);
  });
  it("keeps a balance and never goes below zero", () => {
    const orders = [order({ subtotal: 500 }), order({ subtotal: 300 })];
    assert.deepEqual(pointsBalance(orders, l, 30), { earned: 80, used: 30, balance: 50 });
    assert.equal(pointsBalance(orders, l, 999).balance, 0);
  });
  it("values points to the cent and never spends more than the order", () => {
    assert.equal(pointsValue(87, l), 8.7);
    assert.equal(pointsUsable(500, l, 20), 200); // R20 needs 200 points
    assert.equal(pointsUsable(50, l, 20), 50);
    assert.equal(pointsUsable(50, { ...l, pointValue: 0 }, 20), 0);
  });
  it("comes off after the discount and can't take the total below delivery", () => {
    const s = { products: [], discounts: [], settings: { delivery: { fee: 80, freeFrom: 1000 } } } as unknown as AdminState;
    const p = pricing(s, [{ code: "A", name: "A", price: 100, qty: 1 }], "delivery", undefined, 500);
    assert.equal(p.pointsOff, 100);
    assert.equal(p.total, 80);
  });
});

describe("profit report", () => {
  const products = [
    { code: "A", name: "Cable", price: 100, cost: 40 },
    { code: "B", name: "Charger", price: 400, variants: [{ sku: "B-W", values: ["White"], price: 400, stock: 1, id: "v" }], cost: 250 },
    { code: "C", name: "Case", price: 50 },
  ] as unknown as AdminProduct[];
  const from = Date.parse("2026-11-01");
  const to = Date.parse("2026-12-01");
  it("works out sales after discounts, costs and profit", () => {
    const orders = [
      order({ lines: [{ code: "A", name: "Cable", price: 100, qty: 2 }, { code: "B-W", name: "Charger White", price: 400, qty: 1 }], subtotal: 600, discount: 60, shipping: 80, total: 620 }),
      order({ id: "2", lines: [{ code: "A", name: "Cable", price: 100, qty: 1 }], subtotal: 100, total: 100, payment: "pending" }), // not paid: left out
      order({ id: "3", createdAt: "2026-10-31T23:00:00.000Z", lines: [{ code: "A", name: "Cable", price: 100, qty: 1 }], subtotal: 100, total: 100 }), // last month
    ];
    const r = profitReport(orders, products, from, to);
    assert.equal(r.orders, 1);
    assert.equal(r.sales, 540); // R600 − R60
    assert.equal(r.cost, 330); // 2 × R40 + R250 (variant uses its product's cost)
    assert.equal(r.profit, 210);
    assert.equal(r.margin, 38.9);
    assert.deepEqual(r.missingCost, []);
  });
  it("takes refunds off, but not a refunded delivery fee", () => {
    const r = profitReport([order({ lines: [{ code: "A", name: "Cable", price: 100, qty: 1 }], subtotal: 100, shipping: 80, total: 180, refunded: 180, payment: "refunded" })], products, from, to);
    assert.equal(r.refunds, 100);
    assert.equal(r.sales, 0);
  });
  it("flags products with no cost price", () => {
    const r = profitReport([order({ lines: [{ code: "C", name: "Case", price: 50, qty: 2 }], subtotal: 100, total: 100 })], products, from, to);
    assert.deepEqual(r.missingCost, ["Case"]);
    assert.equal(r.profit, 100);
  });
});

describe("accountant file", () => {
  const from = Date.parse("2026-11-01");
  const to = Date.parse("2026-12-01");
  const orders = [
    order({ id: "1", customer: { name: 'Sipho "Sips" Dube', email: "", phone: "" }, subtotal: 1000, discount: 100, shipping: 80, total: 980 }),
    order({ id: "2", createdAt: "2026-11-20T10:00:00.000Z", subtotal: 100.1, total: 100.1, refunded: 50, payment: "partially_refunded", giftCard: { code: "GIFT-X", amount: 20 } }),
  ];
  it("has two-decimal amounts and a correct totals row", () => {
    const rows = accountantCsv(orders, from, to, false).split("\r\n");
    assert.equal(rows.length, 4);
    assert.ok(rows[1].includes('"Sipho ""Sips"" Dube"'));
    assert.ok(rows[1].endsWith("900.00,80.00,980.00,0.00,0.00,980.00"));
    assert.ok(rows[3].endsWith("1000.10,80.00,1080.10,20.00,50.00,1030.10"));
  });
  it("adds VAT only for VAT-registered stores", () => {
    assert.ok(!accountantCsv(orders, from, to, false).includes("VAT"));
    const rows = accountantCsv(orders, from, to, true).split("\r\n");
    assert.ok(rows[0].includes("VAT included"));
    assert.ok(rows[1].includes(",127.83,")); // VAT in R980
  });
});

describe("staff roles", () => {
  it("lets each role open only its pages", () => {
    assert.ok(canOpen("Owner", "/admin/settings"));
    assert.ok(!canOpen("Manager", "/admin/payouts"));
    assert.ok(canOpen("Manager", "/admin/products/edit"));
    assert.ok(canOpen("Packer", "/admin/orders/view"));
    assert.ok(!canOpen("Packer", "/admin/orders/new"));
    assert.ok(!canOpen("Packer", "/admin/customers"));
    assert.ok(canOpen("Packer", "/admin"));
  });
  it("keeps money actions from packers", () => {
    assert.ok(!can("Packer", "refunds"));
    assert.ok(can("Manager", "refunds"));
    assert.ok(!can("Manager", "settings"));
  });
});
