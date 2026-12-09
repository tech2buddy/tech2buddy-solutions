import { clampMoney, fromCents, sum, toCents } from "../money";
import type { GiftCard, Order, Settings } from "./types";

/**
 * Gift cards and loyalty points. Pure functions (no browser code), so the tests run them.
 */

/* ---------- gift cards ---------- */

// no 0/O, 1/I/L: easy to read out over the phone
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** A new code like GIFT-7K2M-9QXP. */
export function newGiftCode(random = Math.random) {
  const part = () => Array.from({ length: 4 }, () => LETTERS[Math.floor(random() * LETTERS.length)]).join("");
  return `GIFT-${part()}-${part()}`;
}

/** Tidy what someone typed: "gift 7k2m 9qxp" → "GIFT-7K2M-9QXP". */
export const cleanGiftCode = (text: string) => {
  const raw = text.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^GIFT/, "");
  return raw.length === 8 ? `GIFT-${raw.slice(0, 4)}-${raw.slice(4)}` : text.trim().toUpperCase();
};

/** Why a gift card can't be used right now, or undefined if it can. */
export function giftCardProblem(c: GiftCard | undefined, at = Date.now()) {
  if (!c) return "No gift card with that code.";
  if (!c.active) return "That gift card has been switched off.";
  if (c.expiresAt && new Date(c.expiresAt).getTime() < at) return "That gift card has expired.";
  if (c.balance <= 0) return "That gift card has no money left on it.";
  return undefined;
}

/** How much of an amount due the card pays: all of it, or whatever is left on the card. */
export const giftCardPays = (c: GiftCard, due: number) => clampMoney(c.balance, due);

/* ---------- loyalty points ---------- */

type Loyalty = NonNullable<Settings["loyalty"]>;

/** Points an order earns: 1 for every full R`earnPer` spent on items, after discounts and refunds. */
export function pointsFor(o: Order, l: Loyalty) {
  if (o.status === "cancelled" || o.payment === "pending" || o.payment === "voided" || o.payment === "refunded") return 0;
  const spent = clampMoney(sum([o.subtotal, -o.discount, -o.refunded]));
  const per = toCents(l.earnPer);
  return per > 0 ? Math.floor(toCents(spent) / per) : 0;
}

/** A customer's points: earned on their orders, less what they've spent. */
export function pointsBalance(orders: Order[], l: Loyalty, used = 0) {
  const earned = orders.reduce((t, o) => t + pointsFor(o, l), 0);
  return { earned, used, balance: Math.max(0, earned - used) };
}

/** What some points are worth in Rand. */
export const pointsValue = (points: number, l: Loyalty) => fromCents(Math.max(0, Math.floor(points)) * toCents(l.pointValue));

/** The most points that can go towards an amount (never more than it costs). */
export function pointsUsable(balance: number, l: Loyalty, due: number) {
  const each = toCents(l.pointValue);
  if (each <= 0) return 0;
  return Math.max(0, Math.min(Math.floor(balance), Math.floor(toCents(due) / each)));
}
