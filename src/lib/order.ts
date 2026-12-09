import { linesTotal, sum } from "./money";
import { productByCode, type Product } from "./products";

/**
 * Pricing an order. Used by the checkout page to show totals AND by the server to charge them,
 * so the price always comes from the catalogue, never from what the browser sends.
 */

// PLACEHOLDER delivery terms: set your real fee and free-delivery threshold.
export const delivery = {
  fee: 80, // Rand, door-to-door anywhere in South Africa
  freeFrom: 1000, // orders of at least this much ship free
  eta: "2–4 working days",
  collectNote: "We'll email and SMS you when it's ready, with the collection address.",
};

export const provinces = ["Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga", "North West", "Northern Cape", "Western Cape"];

export type Method = "delivery" | "collect";
export type Line = { p: Product; n: number };

export function priceOrder(basket: Record<string, number>, method: Method) {
  const lines: Line[] = Object.entries(basket)
    .map(([code, n]) => ({ p: productByCode(code), n: Math.floor(Number(n)) }))
    .filter((l): l is Line => !!l.p && l.n > 0 && l.n <= 99);
  const subtotal = linesTotal(lines.map((l) => ({ price: l.p.price, qty: l.n })));
  const shipping = method === "collect" || subtotal >= delivery.freeFrom || subtotal === 0 ? 0 : delivery.fee;
  return { lines, subtotal, shipping, total: sum([subtotal, shipping]) };
}

/** South African mobile numbers as 0XXXXXXXXX (accepts +27 / 27 / spaces). Null if it isn't one. */
export function saMobile(raw: string) {
  const d = raw.replace(/[^\d+]/g, "").replace(/^\+?27/, "0");
  return /^0[6-8]\d{8}$/.test(d) ? d : null;
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
