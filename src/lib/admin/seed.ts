import { linesTotal, percentOf, sum } from "../money";
import { products as catalogue } from "../products";
import { delivery } from "../order";
import { site } from "../site";
import { clientCategories, clientContent, clientProducts, demoClient } from "./client";
import type { AdminProduct, AdminState, Category, Discount, Order, OrderLine, PayMethod, Staff } from "./types";

/**
 * DEMO DATA. Every order, customer, visitor and number here is made up, so the admin can be
 * tried end to end before the database is connected. It is generated the same way each time.
 */

export const cities = [
  { city: "Johannesburg", province: "Gauteng", lat: -26.2, lon: 28.05, w: 26 },
  { city: "Pretoria", province: "Gauteng", lat: -25.75, lon: 28.19, w: 14 },
  { city: "Cape Town", province: "Western Cape", lat: -33.92, lon: 18.42, w: 18 },
  { city: "Durban", province: "KwaZulu-Natal", lat: -29.86, lon: 31.03, w: 12 },
  { city: "Gqeberha", province: "Eastern Cape", lat: -33.96, lon: 25.6, w: 5 },
  { city: "Bloemfontein", province: "Free State", lat: -29.12, lon: 26.21, w: 5 },
  { city: "Polokwane", province: "Limpopo", lat: -23.9, lon: 29.45, w: 4 },
  { city: "Mbombela", province: "Mpumalanga", lat: -25.47, lon: 30.97, w: 3 },
  { city: "East London", province: "Eastern Cape", lat: -33.02, lon: 27.91, w: 3 },
  { city: "Stellenbosch", province: "Western Cape", lat: -33.93, lon: 18.86, w: 3 },
  { city: "Pietermaritzburg", province: "KwaZulu-Natal", lat: -29.6, lon: 30.38, w: 3 },
  { city: "Kimberley", province: "Northern Cape", lat: -28.74, lon: 24.77, w: 2 },
  { city: "Rustenburg", province: "North West", lat: -25.67, lon: 27.24, w: 2 },
];

/** A few visitors come from outside South Africa. */
export const abroad = [
  { country: "Botswana", w: 3 },
  { country: "Namibia", w: 2 },
  { country: "United Kingdom", w: 2 },
  { country: "Zimbabwe", w: 2 },
  { country: "United States", w: 1 },
];

export const first = ["Thabo", "Lerato", "Sipho", "Naledi", "Kagiso", "Ayanda", "Zanele", "Pieter", "Megan", "Ruan", "Fatima", "Yusuf", "Nomvula", "Tshepo", "Keabetswe", "Liam", "Amahle", "Bongani", "Chloe", "Neo", "Priya", "Mandla", "Refilwe", "Jaco"];
export const last = ["Mokoena", "Dlamini", "Nkosi", "van der Merwe", "Naidoo", "Botha", "Khumalo", "Pillay", "Mahlangu", "Smith", "Ndlovu", "Petersen", "Molefe", "Adams", "Sithole", "Jacobs"];
const streets = ["Jan Smuts Ave", "Main Rd", "Church St", "Long St", "Florida Rd", "Beyers Naudé Dr", "Oxford Rd", "Voortrekker Rd", "Rivonia Rd", "Musgrave Rd"];

/** A tiny random-number generator with a fixed seed, so the demo looks the same on every device. */
export function rng(seed = 20261208) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function weighted<T extends { w: number }>(list: T[], r: number) {
  const total = list.reduce((s, x) => s + x.w, 0);
  let n = r * total;
  for (const x of list) {
    n -= x.w;
    if (n <= 0) return x;
  }
  return list[list.length - 1];
}

const ourCategories: Category[] = [
  { id: "power", name: "Power", description: "Power banks and portable batteries." },
  { id: "charging", name: "Charging", description: "Wall chargers and wireless pads." },
  { id: "audio", name: "Audio", description: "Earbuds and speakers." },
  { id: "cables", name: "Cables", description: "USB-C, Lightning and adapters." },
  { id: "protection", name: "Protection", description: "Cases, sleeves and screen guards." },
];

const stock: Record<string, [number, number]> = {
  // code: [stock, cost]
  "T2B-P01": [24, 190],
  "T2B-C01": [3, 215],
  "T2B-A01": [17, 240],
  "T2B-X01": [62, 38],
  "T2B-S01": [9, 120],
  "T2B-S02": [0, 55],
};

const payMethods: { m: PayMethod; w: number }[] = [
  { m: "Card", w: 46 },
  { m: "Instant EFT", w: 22 },
  { m: "Apple Pay", w: 12 },
  { m: "Capitec Pay", w: 10 },
  { m: "SnapScan", w: 6 },
  { m: "EFT (manual)", w: 4 },
];

const DAY = 86_400_000;
const iso = (t: number) => new Date(t).toISOString();

export type BaseState = Omit<AdminState, "stockLog" | "customers" | "checkouts" | "emails" | "content" | "giftCards">;
export type Shop = "ours" | "client";

/** Our own store, or the demo client's. */
export function seed(now = Date.now(), shop: Shop = "ours"): BaseState & Pick<Partial<AdminState>, "content"> {
  const ours = shop === "ours";
  const r = rng();
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];

  const categories = ours ? ourCategories : clientCategories;
  const products: AdminProduct[] = !ours ? clientProducts(iso(now - 6 * DAY)) : catalogue.map((p) => ({
    code: p.code,
    name: p.name,
    spec: p.spec,
    category: p.category.toLowerCase(),
    price: p.price,
    cost: stock[p.code]?.[1],
    stock: stock[p.code]?.[0] ?? 10,
    lowStockAt: 5,
    status: "active",
    badge: p.badge,
    image: p.image,
    about: p.about,
    updatedAt: iso(now - 6 * DAY),
  }));
  // one running special, so the Specials view has something in it
  const buds = products.find((p) => p.code === "T2B-A01");
  if (buds) {
    buds.compareAt = 549;
    buds.saleEnd = iso(now + 9 * DAY).slice(0, 10);
  }

  const orders: Order[] = [];
  const count = 46;
  for (let i = 0; i < count; i++) {
    // spread over 30 days, busier recently
    // the refunded and cancelled examples are a week or two old
    const age = i === 9 || i === 17 ? (6 + r() * 12) * DAY : Math.pow(r(), 1.6) * 30 * DAY;
    const at = now - age - r() * 3_600_000;
    const where = weighted(cities, r());
    const name = `${pick(first)} ${pick(last)}`;
    const method = r() < 0.3 ? "collect" : "delivery";

    const lines: OrderLine[] = [];
    const n = r() < 0.6 ? 1 : r() < 0.8 ? 2 : 3;
    for (let k = 0; k < n; k++) {
      const p = pick(products);
      const existing = lines.find((l) => l.code === p.code);
      if (existing) existing.qty++;
      else lines.push({ code: p.code, name: p.name, price: p.price, qty: r() < 0.85 ? 1 : 2, image: p.image });
    }
    const subtotal = linesTotal(lines);
    const useCode = r() < 0.15;
    const discount = useCode ? percentOf(subtotal, 10) : 0;
    const shipping = method === "collect" || subtotal >= delivery.freeFrom ? 0 : delivery.fee;
    const total = sum([subtotal, -discount, shipping]);
    const payMethod = weighted(payMethods, r()).m;

    const days = age / DAY;
    const manual = payMethod === "EFT (manual)";
    let payment: Order["payment"] = manual && days < 2 ? "pending" : "paid";
    let fulfilment: Order["fulfilment"] = "unfulfilled";
    if (payment === "paid") {
      if (method === "collect") fulfilment = days > 2 ? "collected" : days > 0.6 ? "ready" : "unfulfilled";
      else fulfilment = days > 4 ? "delivered" : days > 1 ? "shipped" : "unfulfilled";
    }
    let status: Order["status"] = days > 12 && (fulfilment === "delivered" || fulfilment === "collected") ? "archived" : "open";
    let refunded = 0;
    if (i === 9) {
      payment = "refunded";
      refunded = total;
      status = "archived";
    }
    if (i === 17) {
      payment = "voided";
      fulfilment = "unfulfilled";
      status = "cancelled";
    }

    const id = String(1001 + count - 1 - i); // newest order gets the highest number after sorting
    const email = `${name.split(" ")[0].toLowerCase()}.${name.split(" ").slice(-1)[0].toLowerCase().replace(/\s/g, "")}@example.com`;
    const order: Order = {
      id,
      createdAt: iso(at),
      customer: { name, email, phone: `08${Math.floor(r() * 9)} ${100 + Math.floor(r() * 899)} ${1000 + Math.floor(r() * 8999)}` },
      method,
      address:
        method === "delivery"
          ? { street: `${1 + Math.floor(r() * 220)} ${pick(streets)}`, suburb: "", city: where.city, province: where.province, postal: String(1000 + Math.floor(r() * 8000)) }
          : undefined,
      lines,
      subtotal,
      discount,
      discountCode: useCode ? "WELCOME10" : undefined,
      shipping,
      total,
      refunded,
      payment,
      payMethod,
      pfPaymentId: manual ? undefined : String(2_400_000 + Math.floor(r() * 99_999)),
      fulfilment,
      tracking: fulfilment === "shipped" || fulfilment === "delivered" ? { carrier: pick(["The Courier Guy", "Pargo", "PostNet"]), number: `TCG${100000 + Math.floor(r() * 899999)}` } : undefined,
      status,
      note: i === 2 ? "Please call before delivery, gate code 4411." : "",
      tags: i % 11 === 0 ? ["student"] : [],
      timeline: [],
    };
    order.timeline = history(order, at);
    orders.push(order);
  }
  // number orders by date: oldest 1001, newest highest
  orders.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).forEach((o, k) => (o.id = String(1001 + k)));
  orders.reverse();

  const discounts: Discount[] = [
    autoFreeDelivery(delivery.freeFrom, orders.filter((o) => o.method === "delivery" && !o.shipping).length, iso(now - 90 * DAY)),
    { id: "d1", code: "WELCOME10", kind: "percent", value: 10, minSpend: 0, used: orders.filter((o) => o.discountCode).length, startsAt: iso(now - 40 * DAY), active: true },
    { id: "d2", code: "VARSITY50", kind: "amount", value: 50, minSpend: 400, limit: 200, used: 31, startsAt: iso(now - 20 * DAY), endsAt: iso(now + 25 * DAY), active: true },
    { id: "d3", code: "SHIPFREE", kind: "free_shipping", value: 0, minSpend: 300, used: 12, startsAt: iso(now - 60 * DAY), endsAt: iso(now - 5 * DAY), active: false },
  ];

  const staff: Staff[] = [
    { id: "s1", name: ours ? site.founder.name || "You (owner)" : demoClient.owner, email: ours ? site.email : demoClient.email, role: "Owner", twoFA: true, lastActive: iso(now) },
    { id: "s2", name: "Packing desk", email: ours ? "packing@tech2buddy.co.za" : demoClient.staff, role: "Packer", twoFA: false, lastActive: iso(now - 2 * DAY) },
  ];

  return {
    version: 1,
    seededAt: iso(now),
    ...(ours ? {} : { content: clientContent }),
    products,
    categories,
    orders,
    discounts,
    staff,
    activity: [
      { at: iso(now - 2 * 3_600_000), who: "You", text: ours ? "Started a special on Buddy Buds (R549 → R449)" : "Started a special on Washed black hoodie (R1 099 → R899)" },
      { at: iso(now - 26 * 3_600_000), who: "Packing desk", text: `Shipped order #${orders[4]?.id}` },
      { at: iso(now - 3 * DAY), who: "You", text: `Changed stock of ${products[1].name} to ${products[1].stock}` },
    ],
    settings: {
      payfast: { mode: "test", merchantId: "", keySet: false, passphraseSet: false, lastNotification: iso(now - 40 * 60_000) },
      store: { name: ours ? "Tech2Buddy" : demoClient.name, email: ours ? site.email : demoClient.email, phone: "", vatNumber: "", address: "" },
      delivery: { fee: delivery.fee, freeFrom: delivery.freeFrom, eta: delivery.eta, collectAddress: "" },
    },
  };
}

/** "Free delivery over R1 000": an automatic discount, so it's managed with the other discounts. */
export function autoFreeDelivery(from: number, used: number, startsAt: string): Discount {
  return {
    id: "d-auto-free",
    code: `Free delivery over R${from.toLocaleString("en-ZA")}`,
    auto: true,
    kind: "free_shipping",
    value: 0,
    minSpend: from,
    used,
    startsAt,
    active: true,
  };
}

/** The story of an order so far, newest first. */
function history(o: Order, at: number): Order["timeline"] {
  const t: Order["timeline"] = [];
  const step = (h: number, text: string, by?: string) => t.push({ at: iso(at + h * 3_600_000), text, by });
  step(0, `Order placed (${o.lines.reduce((s, l) => s + l.qty, 0)} item${o.lines.length > 1 || o.lines[0].qty > 1 ? "s" : ""})`);
  step(0, `Order confirmation emailed to ${o.customer.email}`);
  if (o.payment === "voided") {
    step(30, "Order cancelled: payment never arrived", "You");
    return t.reverse();
  }
  if (o.payment !== "pending") step(0.02, o.payMethod === "EFT (manual)" ? "Marked as paid (EFT received)" : `Payment confirmed by PayFast (${o.payMethod})`, o.payMethod === "EFT (manual)" ? "You" : undefined);
  if (o.fulfilment === "ready" || o.fulfilment === "collected") step(14, "Marked ready for collection; customer emailed", "Packing desk");
  if (o.fulfilment === "collected") step(40, "Collected by customer", "Packing desk");
  if (o.fulfilment === "shipped" || o.fulfilment === "delivered") step(20, `Shipped with ${o.tracking?.carrier}, tracking ${o.tracking?.number}; customer emailed`, "Packing desk");
  if (o.fulfilment === "delivered") step(80, "Delivered");
  if (o.payment === "refunded") step(100, `Refunded R${o.refunded} to ${o.payMethod} via PayFast`, "You");
  return t.reverse();
}
