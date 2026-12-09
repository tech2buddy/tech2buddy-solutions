import { clampMoney, fromCents, linesTotal, percentOf, rand, safeQty, share, sum, toCents } from "../money";
import type { AdminState, Discount, Order, OrderLine } from "./types";

/**
 * Pricing for orders made in the admin: discounts, delivery and totals, all in whole cents
 * (see lib/money.ts). Pure functions with no browser code, so the tests can run them.
 */

/** Is the discount on right now (switched on, started, not ended, not used up)? */
export function discountLive(d: Discount, at = Date.now()) {
  if (!d.active || new Date(d.startsAt).getTime() > at) return false;
  if (d.endsAt && new Date(d.endsAt).getTime() < at) return false;
  return !(d.limit && d.used >= d.limit);
}

/** The product a line belongs to (a line's code is the product's SKU, or one of its variants'). */
export const productOf = (s: AdminState, code: string) => s.products.find((p) => p.code === code || p.variants?.some((v) => v.sku === code));

function inScope(s: AdminState, d: Discount, l: OrderLine) {
  if (!d.appliesTo || d.appliesTo === "all") return true;
  const p = productOf(s, l.code);
  if (!p) return false;
  return !!d.targets?.includes(d.appliesTo === "products" ? p.code : p.category);
}

/** How much a discount takes off these items (0 if it doesn't apply). */
export function amountOff(s: AdminState, d: Discount, lines: OrderLine[]) {
  const eligible = lines.filter((l) => inScope(s, d, l));
  const sub = linesTotal(eligible);
  const pct = Math.min(100, Math.max(0, d.value || 0)); // a percentage can't go past 100% or below 0
  if (d.kind === "percent") return percentOf(sub, pct);
  if (d.kind === "amount") return clampMoney(d.value, sub); // never more than the items cost
  if (d.kind === "bxgy") {
    // every (buy + get) items, the cheapest `get` of them are discounted
    const buy = Math.max(1, Math.floor(d.buyQty || 1));
    const get = Math.max(1, Math.floor(d.getQty || 1));
    const units = eligible.flatMap((l) => Array<number>(safeQty(l.qty)).fill(toCents(l.price))).sort((x, y) => y - x);
    const groups = Math.floor(units.length / (buy + get));
    const cheapest = units.slice(units.length - groups * get).reduce((t, c) => t + c, 0);
    return percentOf(fromCents(cheapest), pct);
  }
  return 0;
}

/**
 * Price an order: automatic discounts plus an optional code. Like Shopify's default,
 * one money-off discount applies (the biggest), plus free delivery if one qualifies.
 */
/** `points` is the Rand value of loyalty points the customer spends; it comes off after the discount. */
export function pricing(s: AdminState, lines: OrderLine[], method: Order["method"], code?: string, points = 0) {
  const subtotal = linesTotal(lines);
  const typed = code?.trim().toUpperCase();
  const coded = typed ? s.discounts.find((d) => !d.auto && d.code === typed) : undefined;
  let codeError: string | undefined;
  if (typed && !coded) codeError = "No discount with that code.";
  else if (coded && !discountLive(coded)) codeError = "That code isn't on right now.";
  else if (coded && subtotal < coded.minSpend) codeError = `Needs an order of ${rand(coded.minSpend)} or more.`;
  const usable = [...s.discounts.filter((d) => d.auto), ...(coded && !codeError ? [coded] : [])].filter((d) => discountLive(d) && subtotal >= d.minSpend);
  let off: { d: Discount; amount: number } | undefined;
  for (const d of usable) {
    if (d.kind === "free_shipping") continue;
    const amount = amountOff(s, d, lines);
    if (amount > 0 && (!off || amount > off.amount)) off = { d, amount };
  }
  if (coded && !codeError && coded.kind !== "free_shipping" && off?.d !== coded) codeError = amountOff(s, coded, lines) ? "A bigger automatic discount already applies." : "None of these items qualify for that code.";
  const free = method === "delivery" ? usable.find((d) => d.kind === "free_shipping") : undefined;
  const shipping = method === "collect" || subtotal === 0 || free ? 0 : clampMoney(s.settings.delivery.fee);
  const discount = clampMoney(off?.amount ?? 0, subtotal);
  const pointsOff = clampMoney(points, sum([subtotal, -discount]));
  return { subtotal, discount, discountTitle: off?.d.code, used: [off?.d.id, free?.id].filter(Boolean) as string[], freeDelivery: free, shipping, codeError, pointsOff, total: sum([subtotal, -discount, -pointsOff, shipping]) };
}

/**
 * New totals when an order's items change. The discount is worked out again for the new items
 * (10% off stays 10%, R50 off stays R50 unless the items cost less); if the discount no longer
 * exists, the order keeps the same share of discount it had. Delivery stays what was charged.
 */
export function repriceEdit(s: AdminState, o: Order, lines: OrderLine[]) {
  const subtotal = linesTotal(lines);
  const code = o.discount > 0 && o.discountCode ? s.discounts.find((d) => d.code === o.discountCode) : undefined;
  const pts = o.points?.value ?? 0; // points already spent stay spent, but never more than the new items
  const codeOff = sum([o.discount, -pts]) <= 0 ? 0 : code ? amountOff(s, code, lines) : o.subtotal ? clampMoney(share(sum([o.discount, -pts]), subtotal, o.subtotal), subtotal) : 0;
  const discount = clampMoney(sum([codeOff, pts]), subtotal);
  return { subtotal, discount, total: sum([subtotal, -discount, o.shipping]) };
}
