"use client";

import { useSyncExternalStore } from "react";
import { isOurs } from "./place";
import { autoFreeDelivery, first, last, seed } from "./seed";
import { withExtras } from "./extras";
import { clampMoney, linesTotal, rand, sum } from "../money";
import { pricing, productOf, repriceEdit } from "./pricing";
import { cleanGiftCode, giftCardPays, giftCardProblem, newGiftCode, pointsBalance, pointsUsable, pointsValue } from "./rewards";
import { discountBlock, fitDiscounts, hasFeature, planOf, roomFor, type PlanId } from "./plans";
import { can, type Permission } from "./roles";
import { notify } from "../toast";
import type { AdminProduct, AdminState, Category, Checkout, CustomerInfo, Discount, EmailKind, EmailTemplate, Order, OrderLine, GiftCard, OrderReturn, PayMethod, Role, Settings, SiteContent, StockMove, StockReason } from "./types";

/**
 * The admin's data, kept in this browser for the demo (localStorage).
 * Every change goes through the actions below; when the database is connected, each action
 * becomes a server action that writes to the database and refreshes the live shop.
 */

/** Our own store and the demo client never share data. */
const key = () => (isOurs() ? "t2b-admin-demo" : "t2b-client-demo");
const start = () => withExtras(seed(Date.now(), isOurs() ? "ours" : "client"));
const ME = "You";
let state: AdminState | null = null;
let stateKey = ""; // whose data `state` is: moving between HQ and a client's admin loads the other store
const listeners = new Set<() => void>();

function load(): AdminState {
  try {
    const saved = JSON.parse(localStorage.getItem(key()) || "null") as AdminState | null;
    if (saved?.version === 1) {
      // demo data saved before automatic discounts existed: free delivery becomes one
      if (!saved.discounts.some((d) => d.auto))
        saved.discounts = [autoFreeDelivery(saved.settings.delivery.freeFrom, 0, saved.seededAt), ...saved.discounts];
      return withExtras(saved);
    }
  } catch {}
  const fresh = start();
  save(fresh);
  return fresh;
}

function save(s: AdminState) {
  try {
    localStorage.setItem(key(), JSON.stringify(s));
  } catch {
    // usually the browser's storage is full (uploaded photos take the most room)
    notify("Couldn't save in this browser: storage is full. Remove a few uploaded photos.");
  }
}

export function getState(): AdminState {
  if (!state || stateKey !== key()) {
    stateKey = key();
    state = load();
  }
  return state;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === key()) {
      state = null;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

/** Read the admin data; the screen updates whenever it changes. Only used in browser-only components. */
export function useAdmin() {
  return useSyncExternalStore(subscribe, getState, getState);
}

function commit(update: (s: AdminState) => AdminState, log?: string) {
  let next = update(getState());
  if (log) next = { ...next, activity: [{ at: new Date().toISOString(), who: ME, text: log }, ...next.activity].slice(0, 200) };
  state = next;
  stateKey = key();
  save(next);
  listeners.forEach((fn) => fn());
  if (log) notify(log);
}

/** The store's name, ready for a file name. */
export const fileName = () => getState().settings.store.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "store";

export function resetDemo() {
  state = start();
  stateKey = key();
  save(state);
  listeners.forEach((fn) => fn());
  notify("Demo data reset");
}

/* ---------- orders ---------- */

const now = () => new Date().toISOString();

function changeOrder(id: string, change: (o: Order) => Partial<Order>, event: string, log?: string, comment = false) {
  commit(
    (s) => ({
      ...s,
      orders: s.orders.map((o) => (o.id === id ? { ...o, ...change(o), timeline: [{ at: now(), text: event, by: ME, comment }, ...o.timeline] } : o)),
    }),
    log,
  );
}

export const orderActions = {
  markPaid: (id: string) => changeOrder(id, () => ({ payment: "paid", owing: undefined }), "Marked as paid (EFT received)", `Marked order #${id} as paid`),
  ready: (id: string) =>
    changeOrder(id, () => ({ fulfilment: "ready" }), "Marked ready for collection; customer emailed", `Order #${id} is ready for collection`),
  collected: (id: string) => changeOrder(id, () => ({ fulfilment: "collected" }), "Collected by customer", `Order #${id} collected`),
  ship: (id: string, carrier: string, number: string) =>
    changeOrder(
      id,
      () => ({ fulfilment: "shipped", tracking: { carrier, number } }),
      `Shipped with ${carrier}${number ? `, tracking ${number}` : ""}; customer emailed`,
      `Shipped order #${id}`,
    ),
  delivered: (id: string) => changeOrder(id, () => ({ fulfilment: "delivered" }), "Marked as delivered", `Order #${id} delivered`),
  refund: (id: string, asked: number, reason: string, restock: Record<string, number>) => {
    const o0 = getState().orders.find((o) => o.id === id);
    if (!o0) return;
    const amount = clampMoney(asked, refundable(o0)); // never refund more than the customer paid
    if (amount <= 0) return;
    // put returned items back in stock
    if (Object.keys(restock).length)
      commit((s) => ({ ...s, ...applyStock(s, Object.entries(restock).map(([code, n]) => ({ code, change: n, reason: "Returned", note: `Refund on #${id}` }))) }));
    changeOrder(
      id,
      (o) => {
        const refunded = clampMoney(sum([o.refunded, amount]), o.total);
        return { refunded, payment: refunded >= o.total ? "refunded" : "partially_refunded" };
      },
      `Refunded ${rand(amount)} to ${o0.payMethod} via PayFast${reason ? ` (${reason})` : ""}`,
      `Refunded ${rand(amount)} on order #${id}`,
    );
  },
  cancel: (id: string, reason: string) =>
    changeOrder(id, (o) => ({ status: "cancelled", payment: o.payment === "pending" ? "voided" : o.payment }), `Order cancelled${reason ? `: ${reason}` : ""}`, `Cancelled order #${id}`),
  archive: (id: string, archived: boolean) =>
    changeOrder(id, () => ({ status: archived ? "archived" : "open" }), archived ? "Archived" : "Moved back to open orders"),
  comment: (id: string, text: string) => changeOrder(id, () => ({}), text, undefined, true),
  setNote: (id: string, note: string) => commit((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, note } : o)) })),
  setTags: (id: string, tags: string[]) => commit((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, tags } : o)) })),
};

/* ---------- discounts that apply by themselves, and orders created by staff ---------- */

export { discountLive, productOf, pricing, repriceEdit } from "./pricing";

export type NewOrder = {
  code?: string; // a discount code the customer gave
  lines: OrderLine[];
  customer: Order["customer"];
  method: Order["method"];
  address?: Order["address"];
  note: string;
  paid: boolean;
  payMethod: PayMethod;
  giftCode?: string; // a gift card the customer pays (part of) the order with
  points?: number; // loyalty points the customer wants to spend
};

/**
 * Totals for a hand-made order, with any loyalty points and gift card. The Create order screen
 * shows exactly this, and createOrder saves exactly this, so what staff see is what's charged.
 */
export function orderTotals(s: AdminState, n: Pick<NewOrder, "lines" | "method" | "code" | "customer" | "giftCode" | "points">) {
  const l = s.settings.loyalty;
  const key = customerKey(n.customer);
  const known = !!(n.customer.email || n.customer.phone);
  const pts = l?.on && known ? pointsBalance(s.orders.filter((o) => customerKey(o.customer) === key), l, s.customers[key]?.pointsUsed ?? 0) : undefined;
  const before = pricing(s, n.lines, n.method, n.code);
  const pointsUsed = pts && l && n.points ? Math.min(Math.floor(n.points), pointsUsable(pts.balance, l, sum([before.subtotal, -before.discount]))) : 0;
  const p = pricing(s, n.lines, n.method, n.code, pointsUsed && l ? pointsValue(pointsUsed, l) : 0);
  const typed = n.giftCode?.trim();
  const card = typed ? s.giftCards.find((c) => c.code === cleanGiftCode(typed)) : undefined;
  const giftError = typed ? giftCardProblem(card) : undefined;
  const gift = card && !giftError ? giftCardPays(card, p.total) : 0;
  return { ...p, points: pts, pointsUsed, card: giftError ? undefined : card, giftError, gift, due: sum([p.total, -gift]) };
}

/** Create an order by hand (WhatsApp, phone or walk-in sale). Takes the items out of stock. Returns the order number. */
export function createOrder(n: NewOrder) {
  const s = getState();
  const id = nextOrderId(s);
  const p = orderTotals(s, n);
  const byCard = p.card && p.gift > 0 && p.due <= 0; // the gift card covers everything
  const paid = n.paid || !!byCard;
  const payMethod: PayMethod = byCard ? "Gift card" : n.payMethod;
  const key = customerKey(n.customer);
  const at = now();
  const order: Order = {
    id,
    createdAt: at,
    customer: n.customer,
    method: n.method,
    address: n.method === "delivery" ? n.address : undefined,
    lines: n.lines,
    subtotal: p.subtotal,
    discount: sum([p.discount, p.pointsOff]),
    discountCode: p.discountTitle,
    points: p.pointsUsed ? { used: p.pointsUsed, value: p.pointsOff } : undefined,
    giftCard: p.card && p.gift ? { code: p.card.code, amount: p.gift } : undefined,
    shipping: p.shipping,
    total: p.total,
    refunded: 0,
    payment: paid ? "paid" : "pending",
    payMethod,
    fulfilment: "unfulfilled",
    status: "open",
    note: n.note,
    tags: ["Manual"],
    source: "manual",
    timeline: [
      ...(byCard
        ? []
        : [
            paid
              ? { at, text: `Payment of ${rand(p.due)} received (${payMethod})`, by: ME }
              : { at, text: `Waiting for an EFT of ${rand(p.due)} with reference #${id}`, by: ME },
          ]),
      ...(p.card && p.gift ? [{ at, text: `${rand(p.gift)} paid with gift card ${p.card.code}`, by: ME }] : []),
      ...(p.pointsUsed ? [{ at, text: `${p.pointsUsed} loyalty points used (−${rand(p.pointsOff)})`, by: ME }] : []),
      { at, text: "Order created by hand", by: ME },
    ],
  };
  commit(
    (st) => ({
      ...st,
      orders: [order, ...st.orders],
      ...applyStock(st, n.lines.map((l) => ({ code: l.code, change: -l.qty, reason: "Sold", note: `Order #${id}` }))),
      discounts: st.discounts.map((d) => (p.used.includes(d.id) ? { ...d, used: d.used + 1 } : d)),
      giftCards: st.giftCards.map((c) => (p.card && c.id === p.card.id && p.gift ? { ...c, balance: sum([c.balance, -p.gift]), uses: [{ at, orderId: id, amount: p.gift }, ...c.uses] } : c)),
      customers: p.pointsUsed ? { ...st.customers, [key]: { ...noInfo, ...st.customers[key], pointsUsed: (st.customers[key]?.pointsUsed ?? 0) + p.pointsUsed } } : st.customers,
    }),
    `Created order #${id} for ${n.customer.name}`,
  );
  return id;
}

const nextOrderId = (s: AdminState) => String(Math.max(1000, ...s.orders.map((o) => Number(o.id) || 0)) + 1);

/* ---------- stock and its history ---------- */

type StockChange = { code: string; change: number; reason: StockReason; note?: string; by?: string };

/** Change stock (a product's, or one variant's) and record each change in the stock history. */
function applyStock(s: AdminState, changes: StockChange[]): Pick<AdminState, "products" | "stockLog"> {
  const at = now();
  const moves: StockMove[] = [];
  let products = s.products;
  for (const c of changes) {
    if (!c.change) continue;
    products = products.map((p) => {
      if (p.code === c.code && !p.variants?.length) {
        const after = p.stock + c.change;
        if (p.trackStock !== false) moves.push({ at, code: p.code, name: p.name, change: c.change, after, reason: c.reason, note: c.note, by: c.by ?? ME });
        return { ...p, stock: after };
      }
      const v = p.variants?.find((x) => x.sku === c.code);
      if (!v) return p;
      const variants = p.variants!.map((x) => (x === v ? { ...x, stock: x.stock + c.change } : x));
      if (p.trackStock !== false) moves.push({ at, code: p.code, sku: v.sku, name: `${p.name} – ${v.values.join(" / ")}`, change: c.change, after: v.stock + c.change, reason: c.reason, note: c.note, by: c.by ?? ME });
      return { ...p, variants, stock: variants.reduce((t, x) => t + x.stock, 0) };
    });
  }
  return { products, stockLog: [...moves.reverse(), ...s.stockLog].slice(0, 1000) };
}

/** The stock changes between two versions of a product (an edit, an import, the bulk editor). */
function stockDiff(before: AdminProduct | undefined, after: AdminProduct, reason: StockReason, note: string): StockMove[] {
  if (after.trackStock === false) return [];
  const at = now();
  if (after.variants?.length)
    return after.variants.flatMap((v) => {
      const was = before?.variants?.find((x) => x.id === v.id || x.sku === v.sku)?.stock ?? 0;
      return v.stock === was ? [] : [{ at, code: after.code, sku: v.sku, name: `${after.name} – ${v.values.join(" / ")}`, change: v.stock - was, after: v.stock, reason, note, by: ME }];
    });
  const was = before && !before.variants?.length ? before.stock : 0;
  return after.stock === was ? [] : [{ at, code: after.code, name: after.name, change: after.stock - was, after: after.stock, reason, note, by: ME }];
}

/** Count, receive or write off stock, with a reason. `code` is the product's SKU or a variant's. */
export function adjustStock(code: string, change: number, reason: StockReason, note?: string) {
  if (!change) return;
  const s = getState();
  const p = productOf(s, code);
  commit((st) => ({ ...st, ...applyStock(st, [{ code, change, reason, note }]) }), `${reason}: ${change > 0 ? "+" : ""}${change} ${p?.name ?? code}`);
}

/** Is any tracked part of this product (or one of its variants) at or below its low-stock level? */
export function lowStock(p: AdminProduct) {
  if (p.trackStock === false) return false;
  return p.variants?.length ? p.variants.some((v) => v.stock <= p.lowStockAt) : p.stock <= p.lowStockAt;
}

/* ---------- editing orders, returns ---------- */

/** The total an edit would give, for the Edit order dialog. */
export const previewEdit = (o: Order, lines: OrderLine[]) => repriceEdit(getState(), o, lines).total;

/** Change the items on an order (Shopify's "Edit order"). Stock follows; any difference in price is tracked as owing. */
export function editOrder(id: string, lines: OrderLine[], reason: string) {
  const s = getState();
  const o = s.orders.find((x) => x.id === id);
  if (!o) return;
  const qty = (ls: OrderLine[], code: string) => ls.filter((l) => l.code === code).reduce((t, l) => t + l.qty, 0);
  const codes = [...new Set([...o.lines, ...lines].map((l) => l.code))];
  const changes = codes.map((code) => ({ code, change: qty(o.lines, code) - qty(lines, code), reason: "Order edited" as const, note: `#${id}` }));
  const name = (code: string) => [...lines, ...o.lines].find((l) => l.code === code)?.name;
  const said = changes
    .filter((c) => c.change)
    .map((c) => (c.change < 0 ? `added ${-c.change} × ${name(c.code)}` : `removed ${c.change} × ${name(c.code)}`))
    .join(", ");
  const { subtotal, discount, total } = repriceEdit(s, o, lines);
  const paid = o.payment !== "pending" && o.payment !== "voided";
  const owing = paid ? sum([o.owing ?? 0, total, -o.total]) : 0;
  const money = owing > 0 ? `. Customer owes ${rand(owing)}` : owing < 0 ? `. ${rand(-owing)} to refund` : "";
  commit(
    (st) => ({
      ...st,
      ...applyStock(st, changes),
      orders: st.orders.map((x) =>
        x.id === id
          ? {
              ...x,
              lines,
              subtotal,
              discount,
              total,
              owing: owing || undefined,
              payment: paid ? (owing > 0 ? "partially_paid" : x.payment === "partially_paid" ? "paid" : x.payment) : x.payment,
              timeline: [{ at: now(), text: `Edited: ${said}${reason ? ` (${reason})` : ""}${money}`, by: ME }, ...x.timeline],
            }
          : x,
      ),
    }),
    `Edited order #${id}`,
  );
}

/** Settle the difference left by an edit: take the balance from the customer, or refund the extra. */
export function settleOwing(id: string) {
  const o = getState().orders.find((x) => x.id === id);
  if (!o?.owing) return;
  const n = o.owing;
  changeOrder(
    id,
    () => ({ owing: undefined, payment: n > 0 ? "paid" : o.payment }),
    n > 0 ? `Received the balance of ${rand(n)}` : `Refunded the difference of ${rand(-n)} to ${o.payMethod}`,
    n > 0 ? `Balance received on #${id}` : `Refunded ${rand(-n)} on #${id}`,
  );
}

export const returns = {
  start: (id: string, lines: OrderReturn["lines"], reason: string) => {
    const r: OrderReturn = { id: `r${Date.now()}`, at: now(), lines, reason, status: "open" };
    changeOrder(
      id,
      (o) => ({ returns: [r, ...(o.returns ?? [])] }),
      `Return started: ${lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}${reason ? ` (${reason})` : ""}`,
      `Started a return on #${id}`,
    );
  },
  receive: (id: string, rid: string, restock: boolean) => {
    const r = getState().orders.find((o) => o.id === id)?.returns?.find((x) => x.id === rid);
    if (!r) return;
    if (restock) commit((s) => ({ ...s, ...applyStock(s, r.lines.map((l) => ({ code: l.code, change: l.qty, reason: "Returned", note: `Return on #${id}` }))) }));
    changeOrder(
      id,
      (o) => ({ returns: o.returns?.map((x) => (x.id === rid ? { ...x, status: "received" } : x)) }),
      restock ? "Returned items received and put back in stock" : "Returned items received (not restocked)",
      `Return received on #${id}`,
    );
  },
  close: (id: string, rid: string) =>
    changeOrder(id, (o) => ({ returns: o.returns?.map((x) => (x.id === rid ? { ...x, status: "closed" } : x)) }), "Return closed"),
};

/* ---------- customers ---------- */

/** One customer per email address (or phone, for walk-ins without email). */
export const customerKey = (c: Order["customer"]) => (c.email || c.phone || c.name).toLowerCase();

export const noInfo: CustomerInfo = { note: "", tags: [], marketing: false };

export function saveCustomerInfo(key: string, info: CustomerInfo, log = "Updated a customer") {
  commit((s) => ({ ...s, customers: { ...s.customers, [key]: info } }), log);
}

/**
 * POPIA erasure: remove the person's name, contact details and address from their orders and checkouts.
 * The orders themselves stay (amounts, items, dates) because tax law needs the records.
 */
export function eraseCustomer(key: string) {
  const tag = `Erased customer ${Date.now().toString(36).slice(-4).toUpperCase()}`;
  commit(
    (s) => ({
      ...s,
      orders: s.orders.map((o) => (customerKey(o.customer) === key ? { ...o, customer: { name: tag, email: "", phone: "" }, address: undefined, note: "" } : o)),
      checkouts: s.checkouts.filter((c) => customerKey(c.customer) !== key),
      customers: { ...Object.fromEntries(Object.entries(s.customers).filter(([k]) => k !== key)), [tag.toLowerCase()]: { ...noInfo, erasedAt: now() } },
    }),
    "Erased a customer's personal details",
  );
}

/* ---------- abandoned checkouts ---------- */

export function remindCheckout(id: string) {
  const c = getState().checkouts.find((x) => x.id === id);
  commit((s) => ({ ...s, checkouts: s.checkouts.map((x) => (x.id === id ? { ...x, remindedAt: now() } : x)) }), `Sent a cart reminder to ${c?.customer.name}`);
}

export function deleteCheckout(id: string) {
  commit((s) => ({ ...s, checkouts: s.checkouts.filter((x) => x.id !== id) }), "Removed an abandoned checkout");
}

export const checkoutTotal = (c: Checkout) => linesTotal(c.lines);

/**
 * What can still be refunded as money: what the customer paid, less refunds, any balance they
 * still owe, and the part paid by gift card (that goes back as a new gift card, not as cash).
 */
export const refundable = (o: Order) => clampMoney(sum([o.total, -o.refunded, -Math.max(0, o.owing ?? 0), -(o.giftCard?.amount ?? 0)]));

/* ---------- emails, shop content ---------- */

export function saveEmail(kind: EmailKind, t: EmailTemplate) {
  commit((s) => ({ ...s, emails: { ...s.emails, [kind]: t } }), "Updated an email");
}

export function saveContent(c: SiteContent) {
  commit((s) => ({ ...s, content: c }), "Updated the shop's content");
}

/** Fill {{name}}-style blanks in an email. */
export const fillIn = (text: string, vars: Record<string, string>) => text.replace(/{{(\w+)}}/g, (m, k: string) => vars[k] ?? m);

/* ---------- a pretend online order, to try the new-order alert ---------- */

export function simulateOnlineOrder() {
  const s = getState();
  const pool = s.products.filter((p) => p.status === "active" && p.stock > 0 && !p.variants?.length);
  if (!pool.length) return;
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
  const items = [...new Set([pick(pool), pick(pool)])];
  const lines: OrderLine[] = items.map((p) => ({ code: p.code, name: p.name, price: p.price, qty: 1, image: p.image }));
  const name = `${pick(first)} ${pick(last)}`;
  const p = pricing(s, lines, "delivery");
  const id = nextOrderId(s);
  const at = now();
  const order: Order = {
    id,
    createdAt: at,
    customer: { name, email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`, phone: "082 000 0000" },
    method: "delivery",
    address: { street: "12 Test St", suburb: "Braamfontein", city: "Johannesburg", province: "Gauteng", postal: "2001" },
    lines,
    subtotal: p.subtotal,
    discount: p.discount,
    discountCode: p.discountTitle,
    shipping: p.shipping,
    total: p.total,
    refunded: 0,
    payment: "paid",
    payMethod: "Card",
    pfPaymentId: String(Math.floor(1e6 + Math.random() * 9e6)),
    fulfilment: "unfulfilled",
    status: "open",
    note: "",
    tags: ["Test"],
    source: "online",
    timeline: [
      { at, text: `Payment of ${rand(p.total)} received via PayFast (Card)` },
      { at, text: "Order placed on the store (test order)" },
    ],
  };
  commit((st) => ({ ...st, orders: [order, ...st.orders], ...applyStock(st, lines.map((l) => ({ code: l.code, change: -1, reason: "Sold", note: `Order #${id}`, by: "Online store" }))) }));
}

/* ---------- products and categories ---------- */

export function saveProduct(p: AdminProduct, isNew: boolean) {
  const { settings, products } = getState();
  if (isNew && !roomFor(planOf(settings.plan), products.length)) return; // the plan is full
  const product = { ...p, updatedAt: now() };
  commit(
    (s) => ({
      ...s,
      products: isNew ? [product, ...s.products] : s.products.map((x) => (x.code === p.code ? product : x)),
      stockLog: [...stockDiff(s.products.find((x) => x.code === p.code), product, isNew ? "Received" : "Correction", isNew ? "Starting stock" : "Changed on the product page"), ...s.stockLog],
    }),
    isNew ? `Added product ${p.name}` : `Updated product ${p.name}`,
  );
}

export function setProductStatus(codes: string[], status: AdminProduct["status"]) {
  commit(
    (s) => ({ ...s, products: s.products.map((p) => (codes.includes(p.code) ? { ...p, status, updatedAt: now() } : p)) }),
    `Set ${codes.length} product${codes.length > 1 ? "s" : ""} to ${status}`,
  );
}

/** Add or update many products at once (CSV import), creating any categories that don't exist yet. */
export function importProducts(list: { product: AdminProduct; isNew: boolean }[], newCategories: Category[]) {
  const { settings, products } = getState();
  if (!hasFeature(settings.plan, "importProducts") || list.filter((x) => x.isNew).length > roomFor(planOf(settings.plan), products.length)) return;
  const at = now();
  commit(
    (s) => {
      const incoming = new Map(list.map((x) => [x.product.code, { ...x.product, updatedAt: at }]));
      const updated = s.products.map((p) => incoming.get(p.code) ?? p);
      const added = list.filter((x) => x.isNew).map((x) => incoming.get(x.product.code)!);
      const moves = [...incoming.values()].flatMap((p) => stockDiff(s.products.find((x) => x.code === p.code), p, "Counted", "Spreadsheet import"));
      return { ...s, categories: [...s.categories, ...newCategories], products: [...added, ...updated], stockLog: [...moves, ...s.stockLog] };
    },
    `Imported ${list.length} product${list.length === 1 ? "" : "s"} from a spreadsheet`,
  );
}

/** Save many products at once (the bulk editor). */
export function bulkSave(changed: AdminProduct[]) {
  const at = now();
  commit(
    (s) => {
      const byCode = new Map(changed.map((p) => [p.code, { ...p, updatedAt: at }]));
      const moves = [...byCode.values()].flatMap((p) => stockDiff(s.products.find((x) => x.code === p.code), p, "Correction", "Bulk edit"));
      return { ...s, products: s.products.map((p) => byCode.get(p.code) ?? p), stockLog: [...moves, ...s.stockLog] };
    },
    `Updated ${changed.length} product${changed.length === 1 ? "" : "s"} in the bulk editor`,
  );
}

export function deleteProduct(code: string) {
  const name = getState().products.find((p) => p.code === code)?.name;
  commit((s) => ({ ...s, products: s.products.filter((p) => p.code !== code) }), `Deleted product ${name}`);
}

export function saveCategory(c: Category, isNew: boolean) {
  commit(
    (s) => ({ ...s, categories: isNew ? [...s.categories, c] : s.categories.map((x) => (x.id === c.id ? c : x)) }),
    isNew ? `Added category ${c.name}` : `Updated category ${c.name}`,
  );
}

export function deleteCategory(id: string) {
  const name = getState().categories.find((c) => c.id === id)?.name;
  commit((s) => ({ ...s, categories: s.categories.filter((c) => c.id !== id) }), `Deleted category ${name}`);
}

/* ---------- discounts, settings ---------- */

export function saveDiscount(d: Discount, isNew: boolean) {
  const { settings, discounts } = getState();
  if (discountBlock(d, discounts, planOf(settings.plan))) return;
  commit(
    (s) => ({ ...s, discounts: isNew ? [d, ...s.discounts] : s.discounts.map((x) => (x.id === d.id ? d : x)) }),
    isNew ? `Created discount ${d.code}` : `Updated discount ${d.code}`,
  );
}

export function deleteDiscount(id: string) {
  const code = getState().discounts.find((d) => d.id === id)?.code;
  commit((s) => ({ ...s, discounts: s.discounts.filter((d) => d.id !== id) }), `Deleted discount ${code}`);
}

export function saveSettings(settings: Settings, what: string) {
  commit((s) => ({ ...s, settings }), `Updated ${what}`);
}

/**
 * Move to another plan. Nothing is deleted: on a smaller plan, what it doesn't include is switched
 * off and can be switched on again after moving back up.
 */
export function changePlan(id: PlanId) {
  const p = planOf(id);
  commit((s) => {
    const l = s.settings.loyalty;
    return {
      ...s,
      discounts: fitDiscounts(s.discounts, p),
      settings: { ...s.settings, plan: id, loyalty: l && !p.features.includes("loyalty") ? { ...l, on: false } : l },
    };
  }, `Moved to the ${p.name} plan`);
}

/* ---------- helpers ---------- */

/** Is the product's special running right now? */
export function onSale(p: AdminProduct, at = Date.now()) {
  if (!p.compareAt || p.compareAt <= p.price) return false;
  if (p.saleStart && new Date(p.saleStart).getTime() > at) return false;
  if (p.saleEnd && new Date(p.saleEnd).getTime() + 86_400_000 < at) return false;
  return true;
}

export { rand } from "../money";
export { notify, useToasts } from "../toast";

export { ago, dateTime } from "../when";

export const paymentLabel: Record<Order["payment"], string> = {
  pending: "Payment pending",
  paid: "Paid",
  partially_paid: "Partly paid",
  partially_refunded: "Partly refunded",
  refunded: "Refunded",
  voided: "Voided",
};

export const fulfilmentLabel: Record<Order["fulfilment"], string> = {
  unfulfilled: "To pack",
  ready: "Ready to collect",
  shipped: "Shipped",
  delivered: "Delivered",
  collected: "Collected",
};

/** What the team needs to do next with this order, if anything. */
export function needsAction(o: Order) {
  if (o.status !== "open") return null;
  if (o.payment === "pending") return "Check payment";
  if (o.owing) return o.owing > 0 ? "Collect balance" : "Refund difference";
  if (o.payment === "paid" && o.fulfilment === "unfulfilled") return o.method === "collect" ? "Prepare for collection" : "Pack and ship";
  return null;
}

/* ---------- staff roles (demo: preview the admin as another role) ---------- */

export function setViewAs(role: Role) {
  commit((s) => ({ ...s, viewAs: role === "Owner" ? undefined : role }), role === "Owner" ? "Back to the owner's view" : `Previewing the admin as a ${role}`);
}

/** The role of whoever is using the admin. Demo: the owner, unless previewing another role. */
export function useRole() {
  const { viewAs } = useAdmin();
  const role: Role = viewAs ?? "Owner";
  return { role, can: (p: Permission) => can(role, p) };
}

/* ---------- gift cards ---------- */

export function createGiftCard(g: { amount: number; to?: string; note: string; expiresAt?: string }) {
  const s = getState();
  let code = newGiftCode();
  while (s.giftCards.some((c) => c.code === code)) code = newGiftCode();
  const card: GiftCard = { id: `g${Date.now()}`, code, initial: g.amount, balance: g.amount, createdAt: now(), expiresAt: g.expiresAt, to: g.to, note: g.note, active: true, uses: [] };
  commit((st) => ({ ...st, giftCards: [card, ...st.giftCards] }), `Created a ${rand(g.amount)} gift card${g.to ? ` for ${g.to}` : ""}`);
  return card;
}

export function setGiftCardActive(id: string, active: boolean) {
  commit((st) => ({ ...st, giftCards: st.giftCards.map((c) => (c.id === id ? { ...c, active } : c)) }), active ? "Switched a gift card back on" : "Switched a gift card off");
}
