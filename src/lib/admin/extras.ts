import { linesTotal } from "../money";
import { first, last, rng, type BaseState } from "./seed";
import type { AdminState, Checkout, EmailKind, EmailTemplate, SiteContent } from "./types";

/**
 * Parts of the demo data added after the first version: stock history, customer records,
 * abandoned checkouts, email wording and shop content. Fills in whatever a saved copy is missing,
 * so demo data saved earlier keeps working.
 */

export const defaultEmails: Record<EmailKind, EmailTemplate> = {
  confirmation: {
    subject: "Order #{{order}} confirmed",
    body: "Hi {{name}},\n\nThanks for your order. We're getting it ready and will let you know as soon as it's on its way.",
  },
  shipped: {
    subject: "Order #{{order}} is on its way",
    body: "Hi {{name}},\n\nYour order has left us with {{carrier}}. Track it with number {{tracking}}.",
  },
  ready: {
    subject: "Order #{{order}} is ready to collect",
    body: "Hi {{name}},\n\nYour order is packed and waiting for you at {{collect}}. Bring your order number.",
  },
  refund: {
    subject: "Refund for order #{{order}}",
    body: "Hi {{name}},\n\nWe've refunded {{amount}}. It can take 3 to 7 working days to show in your account.",
  },
  abandoned: {
    subject: "You left something in your cart",
    body: "Hi {{name}},\n\nYour cart is still saved. Finish your order whenever you're ready.",
  },
  staff: {
    subject: "New order #{{order}} · {{total}}",
    body: "{{name}} placed an order for {{total}}. Open it in the admin to pack it.",
  },
};

export const defaultContent: SiteContent = {
  announcement: { on: false, text: "Free delivery on orders over R1 000", link: "/store/shop" },
  hero: {
    headline: "Tech that keeps you going.",
    sub: "Chargers, power, audio and accessories, fairly priced. Order online, pay securely, and we bring it to you.",
    button: "Shop now",
    link: "/store/shop",
  },
};

/** A handful of DEMO abandoned checkouts from the last week. */
function demoCheckouts(s: BaseState): Checkout[] {
  const r = rng(77);
  const sellable = s.products.filter((p) => p.status === "active");
  if (!sellable.length) return [];
  return Array.from({ length: 7 }, (_, k) => {
    const n = 1 + Math.floor(r() * 2);
    const lines = Array.from({ length: n }, () => sellable[Math.floor(r() * sellable.length)])
      .filter((p, i, a) => a.indexOf(p) === i)
      .map((p) => ({ code: p.code, name: p.name, price: p.price, qty: 1, image: p.image }));
    const name = `${first[Math.floor(r() * first.length)]} ${last[Math.floor(r() * last.length)]}`;
    return {
      id: `c${k + 1}`,
      at: new Date(Date.now() - (k * 19 + 3 + r() * 10) * 3_600_000).toISOString(),
      customer: { name, email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`, phone: `07${Math.floor(10_000_000 + r() * 89_999_999)}` },
      lines,
      subtotal: linesTotal(lines),
      marketing: r() > 0.45,
      recovered: k === 5 ? s.orders[8]?.id : undefined,
    };
  });
}

export function withExtras(s: BaseState & Partial<AdminState>): AdminState {
  return {
    ...s,
    stockLog: s.stockLog ?? [],
    customers: s.customers ?? {},
    checkouts: s.checkouts ?? demoCheckouts(s),
    emails: { ...defaultEmails, ...s.emails },
    content: s.content ?? defaultContent,
    giftCards: s.giftCards ?? [],
    settings: {
      ...s.settings,
      alerts: s.settings.alerts ?? { sound: true, email: true },
      loyalty: s.settings.loyalty ?? { on: false, earnPer: 10, pointValue: 0.1 },
      offline: s.settings.offline ?? { eft: false, bank: { holder: "", bank: "", account: "", branch: "" }, cashOnCollect: false },
    },
  };
}
