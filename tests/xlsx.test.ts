import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { columnName, xlsx } from "../src/lib/admin/xlsx";

const colours = { brand: "#ff3b1f", onBrand: "#111114", soft: "#ffebe9" };
const make = (rows: (string | number)[][]) =>
  new TextDecoder().decode(
    xlsx({ store: "Kasi & Co", title: "Orders", sub: "test", colours, columns: [{ label: "Customer", width: 20 }, { label: "Total", width: 12, type: "money", total: true }], rows }),
  );

describe("Excel files", () => {
  it("names columns past Z", () => {
    assert.deepEqual([0, 25, 26, 51, 52].map(columnName), ["A", "Z", "AA", "AZ", "BA"]);
  });
  it("carries the store's name and colour", () => {
    const x = make([["Sipho", 10]]);
    assert.ok(x.includes("Kasi &amp; Co"));
    assert.ok(x.includes("FFFF3B1F"));
  });
  it("adds totals to the cent", () => {
    assert.ok(make([["a", 0.1], ["b", 0.2]]).includes("<f>SUBTOTAL(109,B5:B6)</f><v>0.3</v>"));
  });
  it("keeps what shoppers type as text, never a formula", () => {
    const x = make([["=1+1<b>", 5]]);
    assert.ok(x.includes('t="inlineStr"><is><t xml:space="preserve">=1+1&lt;b&gt;</t>'));
    assert.equal(x.match(/<f>/g)?.length, 1); // only the total
  });
  it("is a table without frozen rows or filter buttons", () => {
    const x = make([["Sipho", 10]]);
    assert.ok(x.includes('ref="A4:B5"'));
    assert.ok(!/<pane|<autoFilter/.test(x));
  });
  it("has no totals row when there is nothing in it", () => {
    assert.ok(!make([]).includes("SUBTOTAL"));
  });
});
