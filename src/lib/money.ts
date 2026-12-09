/**
 * All money maths in one place, done in whole cents.
 *
 * Computers store numbers like 0.1 and 0.2 slightly wrong, so adding Rand amounts directly can
 * give R0.30000000000000004 or round R1.005 down to R1.00. Working in whole cents (integers)
 * avoids that: every function here turns Rand into cents, does the sum on integers, and turns
 * the answer back into Rand rounded to the cent.
 *
 * Rounding is "half away from zero" (R0.005 → R0.01, −R0.005 → −R0.01), the usual rule for money.
 * No imports, so the same file runs in the browser, on the server and in the tests.
 */

/** Rand → whole cents. Not-a-number and infinity count as 0. */
export function toCents(rand: number): number {
  if (!Number.isFinite(rand)) return 0;
  const sign = rand < 0 ? -1 : 1;
  const abs = Math.abs(rand);
  // shift the decimal point in the text, not by multiplying, so 1.005 becomes 100.5 and not 100.49999
  const shifted = String(abs).includes("e") ? abs * 100 : Number(`${abs}e2`);
  return sign * Math.round(shifted) || 0; // `|| 0` turns −0 into 0
}

/** Whole cents → Rand. */
export const fromCents = (cents: number): number => Math.round(cents) / 100;

/** Round a Rand amount to the cent. */
export const round2 = (rand: number): number => fromCents(toCents(rand));

/** Divide cents and round half away from zero (Math.round alone rounds −0.5 up to 0). */
function divRound(numerator: number, denominator: number): number {
  if (!denominator) return 0;
  const q = numerator / denominator;
  return (Math.sign(q) * Math.round(Math.abs(q) + 1e-9)) || 0;
}

/** Add Rand amounts exactly. */
export const sum = (amounts: number[]): number => fromCents(amounts.reduce((t, a) => t + toCents(a), 0));

/** Price × quantity, exactly. A quantity that isn't a whole number of 0 or more counts as 0. */
export const lineTotal = (price: number, qty: number): number => fromCents(toCents(price) * safeQty(qty));

/** The total of some order lines. */
export const linesTotal = (lines: { price: number; qty: number }[]): number =>
  fromCents(lines.reduce((t, l) => t + toCents(l.price) * safeQty(l.qty), 0));

/** pct% of an amount, rounded to the cent (10% of R99.99 = R10.00). */
export const percentOf = (rand: number, pct: number): number =>
  Number.isFinite(pct) ? fromCents(divRound(toCents(rand) * pct, 100)) : 0;

/** amount × part ÷ whole, rounded to the cent. Used to share a discount across some of the items. */
export const share = (rand: number, part: number, whole: number): number =>
  fromCents(divRound(toCents(rand) * toCents(part), toCents(whole)));

/** The VAT inside a VAT-inclusive price (15%: R115 holds R15). */
export const vatIncluded = (total: number, ratePct = 15): number =>
  fromCents(divRound(toCents(total) * ratePct, 100 + ratePct));

/** Never below 0, never above max (if given), rounded to the cent. */
export const clampMoney = (rand: number, max?: number): number => {
  const c = Math.max(0, toCents(rand));
  return fromCents(max === undefined ? c : Math.min(c, Math.max(0, toCents(max))));
};

/** A quantity: a whole number from 0 up. Anything else counts as 0. */
export function safeQty(n: number): number {
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/**
 * Read an amount someone typed: "R1 299", "1299.50", "1 299,50", "1,299.50", "R 49". Returns
 * undefined if it isn't an amount. A comma with one or two digits after it is the decimal comma
 * South Africans write; otherwise commas and spaces are thousands separators.
 */
export function parseRand(text: string): number | undefined {
  let s = String(text).replace(/[\s  ']/g, "").replace(/^R/i, "");
  if (!s) return undefined;
  const neg = s.startsWith("-") || s.startsWith("−");
  if (neg) s = s.slice(1);
  if (s.includes(",") && s.includes(".")) {
    // the later one is the decimal mark
    s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (s.includes(",")) {
    s = /^\d*,\d{1,2}$/.test(s) ? s.replace(",", ".") : s.replace(/,/g, "");
  }
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return undefined;
  const n = round2(Number(s));
  return neg ? -n : n;
}

/** Show an amount: R1 299, R49,50, −R80. Rounded to the cent first, so float noise never shows. */
export function rand(amount: number): string {
  const c = toCents(amount);
  const abs = Math.abs(c) / 100;
  const text = abs.toLocaleString("en-ZA", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
  return `${c < 0 ? "−" : ""}R${text}`;
}
