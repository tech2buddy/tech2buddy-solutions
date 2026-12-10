import { percentOf, sum } from "../money";

/**
 * The packages sellers can be on. One list, used by the Plan page, the upgrade prompts and
 * (later) billing, so a price or limit is changed in one place.
 *
 * LAUNCH PRICES: rand, VAT not added (you aren't VAT-registered yet). Change them here.
 */

export type PlanId = "start" | "grow" | "pro";

export type Feature =
  | "themes"
  | "ownDomain"
  | "removeBranding"
  | "eftAndCash"
  | "cardMachine"
  | "whatsappAlerts"
  | "bulkPrint"
  | "courierRates"
  | "courierBooking"
  | "automaticDiscounts"
  | "buyXGetY"
  | "giftCards"
  | "loyalty"
  | "abandoned"
  | "newsletter"
  | "variants"
  | "stockHistory"
  | "bulkEdit"
  | "csv"
  | "analytics"
  | "profit"
  | "prioritySupport";

export type Plan = {
  id: PlanId;
  name: string;
  monthly: number; // Rand a month
  feePct: number; // our cut of each sale, on top of PayFast's
  products?: number; // undefined = unlimited
  staff?: number;
  codes?: number; // discount codes that can be on at once
  pitch: string;
  features: Feature[];
};

const grow: Feature[] = ["themes", "ownDomain", "eftAndCash", "whatsappAlerts", "courierRates", "automaticDiscounts", "buyXGetY", "abandoned", "variants", "stockHistory", "analytics"];

export const plans: Plan[] = [
  { id: "start", name: "Start", monthly: 0, feePct: 3, products: 25, staff: 1, codes: 1, pitch: "Open a store for free. Pay only when you sell.", features: [] },
  { id: "grow", name: "Grow", monthly: 149, feePct: 1, products: 250, staff: 3, pitch: "Your own domain, WhatsApp alerts and courier rates.", features: grow },
  {
    id: "pro",
    name: "Pro",
    monthly: 299,
    feePct: 0,
    pitch: "No fees per sale, unlimited everything, priority help.",
    features: [...grow, "removeBranding", "cardMachine", "bulkPrint", "courierBooking", "giftCards", "loyalty", "newsletter", "bulkEdit", "csv", "profit", "prioritySupport"],
  },
];

/** What each feature is called on the Plan page and in upgrade prompts. */
export const featureName: Record<Feature, string> = {
  themes: "All 4 themes and every section",
  ownDomain: "Your own domain",
  removeBranding: "No “Powered by Tech2Buddy”",
  eftAndCash: "EFT and cash on collection",
  cardMachine: "Card machine sales in your shop",
  whatsappAlerts: "WhatsApp alert for every order",
  bulkPrint: "Print packing slips and invoices in bulk",
  courierRates: "Courier rates and tracking",
  courierBooking: "Book couriers from the admin",
  automaticDiscounts: "Automatic discounts",
  buyXGetY: "Buy X get Y deals",
  giftCards: "Gift cards",
  loyalty: "Loyalty points",
  abandoned: "Abandoned checkout reminders",
  newsletter: "Email newsletters",
  variants: "Sizes, colours and other variants",
  stockHistory: "Stock history and low-stock alerts",
  bulkEdit: "Bulk edit",
  csv: "Import and export products (CSV)",
  analytics: "Full analytics and live visitors",
  profit: "Profit reports and accountant exports",
  prioritySupport: "Priority WhatsApp support",
};

export const planOf = (id?: PlanId) => plans.find((p) => p.id === id) ?? plans[2];
export const hasFeature = (id: PlanId | undefined, f: Feature) => planOf(id).features.includes(f);
/** The cheapest plan that includes a feature. */
export const planFor = (f: Feature) => plans.find((p) => p.features.includes(f)) ?? plans[2];

/** What a month would cost on a plan with these sales. */
export const monthCost = (p: Plan, sales: number) => sum([p.monthly, percentOf(sales, p.feePct)]);

/** The plan that would have cost least for these sales (ties go to the smaller plan). */
export function cheapest(sales: number) {
  return plans.reduce((best, p) => (monthCost(p, sales) < monthCost(best, sales) ? p : best));
}
