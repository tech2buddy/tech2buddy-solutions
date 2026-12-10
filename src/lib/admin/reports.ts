import { clampMoney, fromCents, lineTotal, share, sum, toCents, vatIncluded } from "../money";
import type { AdminProduct, Order } from "./types";

/**
 * Profit and the accountant's export. Pure functions (no browser code), so the tests run them.
 * All amounts include VAT, like the prices in the shop.
 */

/** Orders that count as sales: paid (fully or partly), not cancelled. */
export const counts = (o: Order) => o.status !== "cancelled" && o.payment !== "pending" && o.payment !== "voided";

/** What one unit cost us, from the product's cost price (variants use their product's). Undefined if not set. */
export function unitCost(products: AdminProduct[], code: string) {
  const p = products.find((x) => x.code === code || x.variants?.some((v) => v.sku === code));
  return p?.cost;
}

export type ProductProfit = { code: string; name: string; qty: number; sales: number; cost: number; profit: number; costKnown: boolean };

/**
 * Profit on items between two dates. Sales are the items after discounts (delivery is left out:
 * it pays the courier). Refunds come off sales. Costs use today's cost prices.
 */
export function profitReport(orders: Order[], products: AdminProduct[], from: number, to: number) {
  const list = orders.filter((o) => counts(o) && new Date(o.createdAt).getTime() >= from && new Date(o.createdAt).getTime() < to);
  const byCode = new Map<string, ProductProfit>();
  let refunds = 0; // in cents
  for (const o of list) {
    const items = clampMoney(sum([o.subtotal, -o.discount]));
    // a refund of the delivery fee isn't an item refund
    refunds += Math.min(toCents(o.refunded), toCents(items));
    for (const l of o.lines) {
      const sales = o.subtotal ? share(lineTotal(l.price, l.qty), items, o.subtotal) : 0;
      const each = unitCost(products, l.code);
      const row = byCode.get(l.code) ?? { code: l.code, name: l.name, qty: 0, sales: 0, cost: 0, profit: 0, costKnown: true };
      row.qty += l.qty;
      row.sales = sum([row.sales, sales]);
      row.cost = sum([row.cost, each === undefined ? 0 : lineTotal(each, l.qty)]);
      row.costKnown = row.costKnown && each !== undefined;
      byCode.set(l.code, row);
    }
  }
  const rows = [...byCode.values()].map((r) => ({ ...r, profit: sum([r.sales, -r.cost]) })).sort((a, b) => b.profit - a.profit);
  const itemSales = sum(rows.map((r) => r.sales));
  const sales = sum([itemSales, -fromCents(refunds)]);
  const cost = sum(rows.map((r) => r.cost));
  const profit = sum([sales, -cost]);
  return {
    orders: list.length,
    sales,
    refunds: fromCents(refunds),
    cost,
    profit,
    margin: sales > 0 ? Math.round((profit / sales) * 1000) / 10 : 0, // percent, 1 decimal
    rows,
    missingCost: rows.filter((r) => !r.costKnown).map((r) => r.name),
  };
}

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const amount = (n: number) => (toCents(n) / 100).toFixed(2);

/** One row per order, the way bookkeepers want it. VAT is worked out only if the store is VAT-registered. */
export function accountantRows(orders: Order[], from: number, to: number, vatRegistered: boolean) {
  const list = orders
    .filter((o) => o.status !== "cancelled" && new Date(o.createdAt).getTime() >= from && new Date(o.createdAt).getTime() < to)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const text = ["Date", "Order", "Customer", "Paid with", "Status"];
  const money = ["Items after discounts", "Delivery", "Total", ...(vatRegistered ? ["VAT included"] : []), "Gift card used", "Refunded", "Net received"];
  const rows = list.map((o) => {
    const items = clampMoney(sum([o.subtotal, -o.discount]));
    const paid = o.payment !== "pending" && o.payment !== "voided";
    const net = paid ? sum([o.total, -o.refunded, -(o.owing && o.owing > 0 ? o.owing : 0)]) : 0;
    return {
      text: [o.createdAt, o.id, o.customer.name, o.payMethod, paid ? (o.refunded >= o.total ? "Refunded" : o.refunded > 0 ? "Partly refunded" : "Paid") : "Not paid"],
      money: [items, o.shipping, o.total, ...(vatRegistered ? [vatIncluded(o.total)] : []), o.giftCard?.amount ?? 0, o.refunded, net],
    };
  });
  return { text, money, rows };
}

/** The same as a plain file for accounting programs: amounts with two decimals and a dot. */
export function accountantCsv(orders: Order[], from: number, to: number, vatRegistered: boolean) {
  const { text, money, rows } = accountantRows(orders, from, to, vatRegistered);
  const foot = ["Total", "", "", "", "", ...money.map((_, i) => amount(sum(rows.map((r) => r.money[i]))))];
  const body = rows.map((r) => [r.text[0].slice(0, 10), ...r.text.slice(1), ...r.money.map(amount)]);
  return [[...text, ...money], ...body, foot].map((r) => r.map(csvCell).join(",")).join("\r\n");
}
