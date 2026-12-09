import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clampMoney, fromCents, lineTotal, linesTotal, parseRand, percentOf, rand, round2, safeQty, share, sum, toCents, vatIncluded } from "../src/lib/money";

// a fixed random sequence, so a failure can be repeated
function rng(seed: number) {
  return () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}
const plain = (s: string) => s.replace(/[\s  ]/g, " ");

describe("toCents", () => {
  it("rounds the amounts plain multiplication gets wrong", () => {
    assert.equal(toCents(1.005), 101); // 1.005 * 100 = 100.49999…
    assert.equal(toCents(1.015), 102);
    assert.equal(toCents(0.1 + 0.2), 30);
    assert.equal(toCents(4.35), 435);
    assert.equal(toCents(-1.005), -101);
  });
  it("treats bad numbers as 0, never −0", () => {
    assert.equal(toCents(NaN), 0);
    assert.equal(toCents(Infinity), 0);
    assert.ok(Object.is(toCents(-0.001), 0));
  });
  it("round-trips every cent value up to R100 000", () => {
    for (let c = 0; c <= 10_000_000; c += 7) assert.equal(toCents(fromCents(c)), c);
  });
});

describe("adding and multiplying", () => {
  it("adds without float noise", () => {
    assert.equal(sum([0.1, 0.2]), 0.3);
    assert.equal(sum(Array(1000).fill(0.01)), 10);
    assert.equal(sum([349.99, 0.01, -50]), 300);
  });
  it("prices lines exactly", () => {
    assert.equal(lineTotal(19.99, 3), 59.97);
    assert.equal(lineTotal(0.07, 100), 7);
    assert.equal(linesTotal([{ price: 0.1, qty: 1 }, { price: 0.2, qty: 1 }]), 0.3);
  });
  it("ignores impossible quantities", () => {
    assert.equal(lineTotal(100, -2), 0);
    assert.equal(lineTotal(100, 2.7), 200);
    assert.equal(lineTotal(100, NaN), 0);
    assert.equal(safeQty(Infinity), 0);
  });
  it("matches exact integer maths on 5 000 random baskets", () => {
    const r = rng(1);
    for (let i = 0; i < 5000; i++) {
      const lines = Array.from({ length: 1 + Math.floor(r() * 6) }, () => ({ cents: Math.floor(r() * 500_000), qty: 1 + Math.floor(r() * 9) }));
      const expected = lines.reduce((t, l) => t + l.cents * l.qty, 0);
      assert.equal(toCents(linesTotal(lines.map((l) => ({ price: l.cents / 100, qty: l.qty })))), expected);
    }
  });
});

describe("percentages, shares and VAT", () => {
  it("rounds half a cent away from zero", () => {
    assert.equal(percentOf(99.99, 10), 10); // R9.999
    assert.equal(percentOf(0.05, 10), 0.01); // half a cent
    assert.equal(percentOf(349, 15), 52.35);
    assert.equal(percentOf(-0.05, 10), -0.01);
  });
  it("is never more than half a cent from the exact answer", () => {
    const r = rng(2);
    for (let i = 0; i < 5000; i++) {
      const cents = Math.floor(r() * 10_000_000);
      const pct = Math.floor(r() * 10_000) / 100;
      const exact = (cents * pct) / 100; // in cents
      assert.ok(Math.abs(toCents(percentOf(cents / 100, pct)) - exact) <= 0.5 + 1e-6, `${pct}% of ${cents}c`);
    }
  });
  it("shares a discount across part of an order", () => {
    assert.equal(share(100, 900, 1000), 90);
    assert.equal(share(100, 0, 1000), 0);
    assert.equal(share(100, 5, 0), 0); // nothing to divide by
  });
  it("finds the VAT inside a price", () => {
    assert.equal(vatIncluded(115), 15);
    assert.equal(vatIncluded(1177), 153.52);
    assert.equal(vatIncluded(0), 0);
    assert.equal(sum([vatIncluded(1000), 1000 - vatIncluded(1000)]), 1000);
  });
  it("clamps", () => {
    assert.equal(clampMoney(-5), 0);
    assert.equal(clampMoney(150, 100), 100);
    assert.equal(clampMoney(12.345), 12.35);
    assert.equal(clampMoney(5, -1), 0);
    assert.equal(round2(2.675), 2.68);
  });
});

describe("reading what people type", () => {
  const cases: [string, number | undefined][] = [
    ["1299", 1299],
    ["R1 299", 1299],
    ["R 49", 49],
    ["1 299,50", 1299.5],
    ["1 299,50", 1299.5],
    ["1,299.50", 1299.5],
    ["1.299,50", 1299.5],
    ["49,5", 49.5],
    ["49.", 49],
    [".5", 0.5],
    ["1,299", 1299],
    ["12.345", 12.35],
    ["-50", -50],
    ["", undefined],
    ["   ", undefined],
    ["abc", undefined],
    ["1e5", undefined],
    ["12-3", undefined],
    ["R", undefined],
  ];
  for (const [text, want] of cases) it(JSON.stringify(text), () => assert.equal(parseRand(text), want));
});

describe("showing amounts", () => {
  it("never shows float noise", () => {
    assert.equal(plain(rand(0.1 + 0.2)), "R0,30");
    assert.equal(plain(rand(349.000000001)), "R349");
    assert.equal(plain(rand(1299)), "R1 299");
    assert.equal(plain(rand(4052.67)), "R4 052,67");
    assert.equal(plain(rand(-80)), "−R80");
    assert.equal(plain(rand(-0.001)), "R0");
  });
});
