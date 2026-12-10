import { percentOf, sum } from "../money";
import type { Discount } from "./types";

/**
 * The plans sellers can be on, and what each one includes. One list for the website, the seller's
 * Plan page, every locked screen, HQ and (later) billing. To move a feature, change its `from`.
 *
 * How features are sorted:
 *   Start: everything you need to open a shop and get paid. We only earn when they sell, so nothing here holds a sale back.
 *   Grow:  brings in more sales, or costs us money for each store (WhatsApp messages, domains).
 *   Pro:   saves time once a shop is busy, plus no fee per sale.
 *
 * LAUNCH PRICES: rand, VAT not added (you aren't VAT-registered yet).
 */

export type PlanId = "start" | "grow" | "pro";
const order: PlanId[] = ["start", "grow", "pro"];

type Group = "shop" | "sell" | "orders" | "run";
/** In the order a seller thinks about them. */
export const groups: { id: Group; title: string }[] = [
  { id: "shop", title: "Your shop" },
  { id: "sell", title: "Selling more" },
  { id: "orders", title: "Orders and delivery" },
  { id: "run", title: "Running the business" },
];

/** `soon`: agreed, but not built yet. It's shown as coming, never as something they already have. */
type Info = { name: string; group: Group; from: "grow" | "pro"; soon?: true };

export const featureList = {
  themes: { name: "All 5 themes and every section", group: "shop", from: "grow" },
  ownDomain: { name: "Your own domain", group: "shop", from: "grow", soon: true },
  removeBranding: { name: "No “Powered by Tech2Buddy”", group: "shop", from: "pro" },

  automaticDiscounts: { name: "Automatic discounts", group: "sell", from: "grow" },
  buyXGetY: { name: "Buy X get Y deals", group: "sell", from: "grow" },
  abandoned: { name: "Abandoned checkout reminders", group: "sell", from: "grow" },
  giftCards: { name: "Gift cards", group: "sell", from: "pro" },
  loyalty: { name: "Loyalty points", group: "sell", from: "pro" },
  newsletter: { name: "Email newsletters", group: "sell", from: "pro", soon: true },

  whatsappAlerts: { name: "WhatsApp alert for every order", group: "orders", from: "grow", soon: true },
  courierRates: { name: "Live courier prices at checkout", group: "orders", from: "grow", soon: true },
  courierBooking: { name: "Book couriers from the admin", group: "orders", from: "pro", soon: true },
  bulkPrint: { name: "Print packing slips and invoices in bulk", group: "orders", from: "pro" },

  analytics: { name: "Full analytics and live visitors", group: "run", from: "grow" },
  stockHistory: { name: "Stock history", group: "run", from: "grow" },
  importProducts: { name: "Import products from a spreadsheet", group: "run", from: "grow" },
  bulkEdit: { name: "Edit many products at once", group: "run", from: "pro" },
  profit: { name: "Profit reports and accountant downloads", group: "run", from: "pro" },
  prioritySupport: { name: "Priority support", group: "run", from: "pro" },
} as const satisfies Record<string, Info>;

export type Feature = keyof typeof featureList;
const all = Object.keys(featureList) as Feature[];
export const feature = (f: Feature): Info => featureList[f];
export const featuresIn = (group: Group) => all.filter((f) => featureList[f].group === group);

/** What every store gets, whatever the plan. */
export const everyPlan = [
  "Your shop on any phone or computer",
  "Card and instant EFT payments",
  "Sizes, colours and other options",
  "Delivery, collection and tracking numbers",
  "Orders, refunds and returns",
  "Invoices and packing slips",
  "Customers and their order history",
  "Low-stock warnings",
  "Today's sales on your phone",
  "Download your products, orders and customers",
];

export type Plan = {
  id: PlanId;
  name: string;
  monthly: number; // Rand a month
  feePct: number; // our cut of each sale, on top of PayFast's
  products?: number; // undefined = unlimited
  staff?: number; // logins, the owner included
  codes?: number; // discount codes that can be on at once
  pitch: string;
  features: Feature[];
};

/** Everything up to and including this plan, so a bigger plan can never miss something a smaller one has. */
const upTo = (id: PlanId) => all.filter((f) => order.indexOf(featureList[f].from) <= order.indexOf(id));

export const plans: Plan[] = [
  { id: "start", name: "Start", monthly: 0, feePct: 3, products: 25, staff: 1, codes: 1, pitch: "Open your shop for free. Pay only when you sell.", features: upTo("start") },
  { id: "grow", name: "Grow", monthly: 149, feePct: 1, products: 250, staff: 3, pitch: "Look the part, run specials and see what's working.", features: upTo("grow") },
  { id: "pro", name: "Pro", monthly: 299, feePct: 0, pitch: "No limits, and tools that save you time every day.", features: upTo("pro") },
];

export const planOf = (id?: PlanId) => plans.find((p) => p.id === id) ?? plans[2];
export const hasFeature = (id: PlanId | undefined, f: Feature) => planOf(id).features.includes(f);
/** The cheapest plan that includes a feature. */
export const planFor = (f: Feature) => planOf(featureList[f].from);
/** What a plan adds to the one below it. */
export const added = (p: Plan) => all.filter((f) => featureList[f].from === p.id);
export const isBigger = (a: PlanId, b: PlanId) => order.indexOf(a) > order.indexOf(b);

/** What a month would cost on a plan with these sales. */
export const monthCost = (p: Plan, sales: number) => sum([p.monthly, percentOf(sales, p.feePct)]);

/** The plan that would have cost least for these sales (ties go to the smaller plan), skipping any the shop is too big for. */
export function cheapest(sales: number, shop: { products?: number; staff?: number } = {}) {
  const fits = plans.filter((p) => (shop.products ?? 0) <= (p.products ?? Infinity) && (shop.staff ?? 0) <= (p.staff ?? Infinity));
  return fits.reduce((best, p) => (monthCost(p, sales) < monthCost(best, sales) ? p : best));
}

/* ---------- limits and moving between plans ---------- */

/** How many more products fit. */
export const roomFor = (p: Plan, products: number) => Math.max(0, (p.products ?? Infinity) - products);

/** Why a discount can't be switched on with this plan. Switching one off is always allowed. */
export function discountBlock(d: Discount, others: Discount[], p: Plan): Feature | "codes" | undefined {
  if (!d.active) return undefined;
  if (d.auto && !p.features.includes("automaticDiscounts")) return "automaticDiscounts";
  if (d.kind === "bxgy" && !p.features.includes("buyXGetY")) return "buyXGetY";
  if (!d.auto && p.codes !== undefined && others.filter((x) => x.id !== d.id && !x.auto && x.active).length >= p.codes) return "codes";
  return undefined;
}

/** After moving to a smaller plan: discounts it doesn't include are switched off, never deleted. */
export function fitDiscounts(list: Discount[], p: Plan): Discount[] {
  const kept: Discount[] = [];
  for (const d of list) kept.push(discountBlock(d, kept, p) ? { ...d, active: false } : d);
  return kept;
}

/** What a store gives up by moving to a smaller plan, in plain words. Empty when it gives up nothing. */
export function givesUp(from: PlanId, to: PlanId, shop: { products: number; staff: number }) {
  const [a, b] = [planOf(from), planOf(to)];
  const features = a.features.filter((f) => !b.features.includes(f) && !feature(f).soon);
  const limits: string[] = [];
  if (b.products !== undefined && shop.products > b.products) limits.push(`${shop.products} products is more than the ${b.products} on ${b.name}. They all stay in the shop, but no new ones can be added.`);
  if (b.staff !== undefined && shop.staff > b.staff) limits.push(`${b.name} has ${b.staff} staff login${b.staff === 1 ? "" : "s"}. The others can't log in.`);
  return { features, limits };
}
