import { percentOf } from "../money";
import { planOf, type PlanId } from "../admin/plans";
import type { TradeId } from "../admin/brand";
import type { Checks, HqOrder, HqState, HqStore, StoreStatus, Steps } from "./types";

/**
 * DEMO DATA. Every store, person and number here is made up, so HQ can be tried before real
 * sellers join. It goes when the database is connected.
 */

const DAY = 86_400_000;

/** Same "random" numbers every time, so the demo doesn't change between visits. */
function dice(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type Row = [name: string, owner: string, trade: TradeId, plan: PlanId, status: StoreStatus, age: number, perDay: number, basket: number, products: number, staff: number, more?: Partial<HqStore>];
const done: Steps = { products: true, design: true, payments: true, delivery: true };
const checked: Checks = { identity: true, bank: true, details: true, goods: true, terms: true };
export const unchecked: Checks = { identity: false, bank: false, details: false, goods: false, terms: false };

const rows: Row[] = [
  ["Kasi Thread Co", "Sipho Dlamini", "street", "pro", "live", 148, 5.2, 640, 186, 4, { domain: "kasithread.example" }],
  ["Bloom and Braid", "Naledi Mokoena", "beauty", "grow", "live", 121, 3.6, 420, 74, 2, { domain: "bloomandbraid.example" }],
  ["Umqhele Designs", "Zanele Khumalo", "traditional", "grow", "live", 96, 1.5, 1350, 41, 2],
  ["Sugar Street Bakes", "Aisha Patel", "food", "start", "live", 88, 2.4, 260, 18, 1],
  ["Little Acorn Kids", "Megan van Wyk", "kids", "grow", "live", 74, 1.9, 380, 63, 1, { planPayment: "failed" }],
  ["Second Story Thrift", "Lebo Nkosi", "thrift", "start", "live", 63, 1.7, 210, 25, 1, { late: 4, refunds: 8 }],
  ["Veld Home", "Pieter Botha", "home", "pro", "live", 57, 2.1, 890, 132, 3, { domain: "veldhome.example", domainWaiting: true }],
  ["Iron Lane Gymwear", "Thabo Sithole", "sport", "grow", "live", 45, 1.4, 560, 38, 2],
  ["Harbour Tailors", "Yusuf Adams", "formal", "start", "live", 39, 0, 0, 12, 1],
  ["Paper and Petal", "Chloe Naidoo", "gifts", "start", "live", 28, 0.9, 190, 22, 1],
  ["Rosebank Rail", "Tumi Molefe", "boutique", "grow", "paused", 52, 0, 0, 47, 1, { pausedWhy: "Selling branded goods without proof they're real" }],
  ["Glow by Ntombi", "Ntombi Zulu", "beauty", "start", "setup", 12, 0, 0, 6, 1, { steps: { products: true, design: true, payments: false, delivery: false } }],
  ["Charge Point SA", "Kyle Jacobs", "tech", "start", "setup", 9, 0, 0, 0, 1, { steps: { products: false, design: true, payments: false, delivery: false } }],
  ["Mama's Atchar", "Precious Maluleke", "food", "start", "setup", 3, 0, 0, 4, 1, { checks: { ...unchecked, terms: true, bank: true } }],
  ["Corner Cap Co", "Bheki Mthembu", "street", "grow", "closed", 110, 0, 0, 31, 1, { leftWhy: "Stopped selling", pausedWhy: "The owner asked us to close it" }],
  ["Sole Society", "Ayanda Cele", "street", "start", "setup", 1, 0, 0, 0, 1, { steps: { products: false, design: false, payments: false, delivery: false } }],
];

const shoppers = ["Lerato M.", "Johan P.", "Fatima K.", "Bongani S.", "Emma R.", "Karabo T.", "Riaan V.", "Nomsa D."];
export const slug = (name: string) => name.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function seedHq(now = Date.now()): HqState {
  const at = (daysAgo: number) => new Date(now - daysAgo * DAY).toISOString();

  const stores = rows.map(([name, person, trade, plan, status, age, perDay, basket, products, staff, more], i): HqStore => {
    const r = dice(i * 97 + 11);
    const sales: number[] = [];
    const orders: number[] = [];
    for (let d = 0; d < 30; d++) {
      const open = 29 - d < age - 4; // no sales while the shop was still being set up
      const n = open && perDay ? Math.max(0, Math.round(perDay * (0.75 + d / 60) + (r() - 0.5) * perDay * 1.6)) : 0;
      orders.push(n);
      sales.push(n ? Math.round(n * basket * (0.8 + r() * 0.4)) : 0);
    }
    const recent = Array.from({ length: perDay ? 5 : 0 }, (_, k): HqOrder => ({
      id: String(1000 + age * 3 - k),
      at: at(k * (1 / perDay) + r() * 0.3),
      total: Math.round(basket * (0.6 + r() * 0.9)),
      state: k < 1 ? "To pack" : k < 3 ? "Shipped" : "Delivered",
      shopper: shoppers[Math.floor(r() * shoppers.length)],
      phone: `082 555 0${100 + Math.floor(r() * 899)}`,
    }));
    const first = person.split(" ")[0].toLowerCase();
    return {
      id: `s${i + 1}`,
      name,
      address: slug(name),
      owner: { name: person, email: `${first}@${slug(name)}.example`, phone: `071 555 0${110 + i * 7}` },
      trade,
      plan,
      status,
      createdAt: at(age),
      lastSeen: at(status === "live" ? r() * (perDay ? 1.5 : 19) : Math.min(age, r() * 8)),
      steps: done,
      checks: status === "setup" ? { ...unchecked, terms: true } : checked,
      refunds: perDay > 3 ? 2 : perDay ? 1 : 0,
      late: 0,
      freeMonths: 0,
      products,
      staff,
      sales,
      orders,
      recent,
      planPayment: planOf(plan).monthly ? "ok" : "free",
      failedAt: more?.planPayment === "failed" ? at(2.2) : undefined,
      notes: [],
      ...more,
    };
  });

  stores[10].notes = [{ at: at(4), who: "You", text: "Asked for supplier invoices. No reply yet." }];
  stores[8].notes = [{ at: at(6), who: "You", text: "Phoned. Busy with wedding season, will add new suits next week." }];

  return {
    version: 2,
    seededAt: new Date(now).toISOString(),
    stores,
    splits: [
      { id: "p1", storeId: "s2", orderId: "1361", at: at(0.6), total: 840, expected: percentOf(840, 1), got: 0, state: "open" },
      { id: "p2", storeId: "s4", orderId: "1259", at: at(3.1), total: 310, expected: percentOf(310, 3), got: 3.1, state: "open" },
      { id: "p3", storeId: "s8", orderId: "1130", at: at(11), total: 560, expected: percentOf(560, 1), got: 0, state: "fixed" },
    ],
    jobs: [
      { id: "j1", storeId: "s4", kind: "New-order alert", error: "The phone no longer has the app", at: at(0.1), tries: 5, state: "failed" },
      { id: "j2", storeId: "s7", kind: "Order email", error: "The shopper's email address doesn't exist", at: at(0.4), tries: 3, state: "failed" },
      { id: "j3", storeId: "s1", kind: "PayFast message", error: "Amount didn't match the order", at: at(1.3), tries: 1, state: "failed" },
      { id: "j4", storeId: "s3", kind: "Order email", error: "Email service was busy", at: at(2), tries: 2, state: "done" },
    ],
    tickets: [
      {
        id: "t1",
        storeId: "s4",
        subject: "I didn't get an alert for my last order",
        state: "new",
        messages: [{ at: at(0.08), from: "seller", who: "Aisha Patel", text: "Hi, someone ordered a cake box this morning but my phone never made a sound. I only saw it when I opened the app. Please help, I can't miss orders." }],
      },
      {
        id: "t2",
        storeId: "s12",
        subject: "PayFast is asking for a bank letter",
        state: "new",
        messages: [{ at: at(0.9), from: "seller", who: "Ntombi Zulu", text: "I'm trying to connect PayFast and they want a bank confirmation letter. I only have a personal account. Can I still open my shop?" }],
      },
      {
        id: "t3",
        storeId: "s1",
        subject: "Can I have two shops?",
        state: "waiting",
        messages: [
          { at: at(3), from: "seller", who: "Sipho Dlamini", text: "I want a separate shop for my kids' range. Can I run both from one login?" },
          { at: at(2.6), from: "us", who: "You", text: "Yes, one login can have more than one shop. Each shop has its own plan. Would you like us to open the second one for you?" },
        ],
      },
      {
        id: "t4",
        storeId: "s7",
        subject: "Domain not working",
        state: "done",
        messages: [
          { at: at(9), from: "seller", who: "Pieter Botha", text: "My domain shows an error page since yesterday." },
          { at: at(8.8), from: "us", who: "You", text: "The DNS record had a typo. It's fixed, and your shop is showing again." },
        ],
      },
    ],
    switches: [
      { id: "courier-booking", name: "Courier booking", hint: "Book a courier from an order", on: "some", stores: ["s1", "s7"] },
      { id: "reviews", name: "Product reviews", hint: "Shoppers rate what they bought", on: "some", stores: ["s2"] },
      { id: "points-online", name: "Loyalty points at checkout", hint: "Shoppers spend points online", on: "off", stores: [] },
      { id: "app-scan", name: "Waybill scanning in the app", hint: "Scan a barcode to add tracking", on: "all", stores: [] },
    ],
    notices: [{ id: "n1", at: at(13), title: "Ready for festive orders?", body: "Check your stock and set your last delivery date before 15 December, so shoppers know what will arrive in time.", to: "all" }],
    cases: [
      { id: "c1", storeId: "s6", about: "Didn't arrive", from: "Kagiso N.", orderId: "1187", text: "I paid on the 28th and nothing came. The shop doesn't answer my messages.", at: at(0.7), state: "new" },
      { id: "c2", storeId: "s6", about: "No refund", from: "Anele P.", orderId: "1179", text: "They said they would refund me two weeks ago.", at: at(2.4), state: "asked" },
      { id: "c3", storeId: "s11", about: "Fake or banned goods", from: "A brand owner", text: "This shop sells copies of our jackets.", at: at(5), state: "asked" },
      { id: "c4", storeId: "s2", about: "Wrong or broken", from: "Lindi M.", orderId: "1302", text: "The bottle leaked in the box.", at: at(12), state: "done", outcome: "The shop sent a new one" },
    ],
    privacy: [
      { id: "d1", kind: "Delete their details", who: "lindi@mail.example", storeId: "s2", at: at(6) },
      { id: "d2", kind: "See their details", who: "johan@mail.example", storeId: "s1", at: at(22), done: at(19) },
    ],
    leaks: [],
    leads: [
      { id: "l1", name: "Nomfundo, Glamour Wigs", contact: "073 555 0188", want: "Online store", from: "Instagram", at: at(0.3), stage: "New", value: 0, next: "Phone back" },
      { id: "l2", name: "Karoo Guest House", contact: "bookings@karoo.example", want: "Website or app", from: "Contact form", at: at(4), stage: "Talking", value: 18000, next: "Send examples of booking pages" },
      { id: "l3", name: "Lesedi High School", contact: "office@lesedi.example", want: "Tech supply", from: "Contact form", at: at(9), stage: "Quote sent", value: 42500, next: "Follow up on the quote for 50 chargers" },
      { id: "l4", name: "Veld Home", contact: "Pieter Botha", want: "Custom store", from: "Plan page", at: at(16), stage: "Talking", value: 60000, next: "Meet about moving to their own store" },
    ],
    offers: [
      { code: "FIRST100", months: 3, used: 4, limit: 100, on: true },
      { code: "MARKETDAY", months: 1, used: 2, on: false },
    ],
    costs: [
      { id: "k1", name: "Hosting (Cloudflare)", monthly: 480 },
      { id: "k2", name: "Database (Supabase)", monthly: 450 },
      { id: "k3", name: "Emails and SMS", monthly: 350 },
      { id: "k4", name: "Domains and mailbox", monthly: 120 },
    ],
    income: Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now);
      d.setUTCDate(1);
      d.setUTCMonth(d.getUTCMonth() - 11 + i);
      return { month: d.toISOString().slice(0, 7), platform: Math.round(300 * i), store: 4200 + 950 * i, studio: [0, 12000, 0, 18500, 24000, 0, 32000, 15000, 0, 45000, 28000, 18000][i] };
    }),
    services: [
      { id: "shops", name: "Shops", state: "ok" },
      { id: "admin", name: "Sellers' admin and app", state: "ok" },
      { id: "payfast", name: "PayFast payments", state: "ok" },
      { id: "alerts", name: "Order alerts", state: "ok" },
      { id: "email", name: "Emails", state: "slow", note: "Some order emails arrive up to 20 minutes late", since: at(0.15) },
      { id: "couriers", name: "Courier bookings", state: "ok" },
    ],
    backups: { last: at(0.25) },
    launch: [],
    team: [
      { name: "You", email: "founder@tech2buddy.example", role: "Founder", twoFA: true, lastSeen: at(0) },
      { name: "Support person", email: "support@tech2buddy.example", role: "Support", twoFA: false, lastSeen: at(1.2) },
    ],
    audit: [
      { at: at(0.2), who: "You", text: "Signed in" },
      { at: at(2.6), who: "You", text: "Answered \"Can I have two shops?\"", storeId: "s1" },
      { at: at(4), who: "You", text: "Paused the store", storeId: "s11" },
      { at: at(6), who: "You", text: "Added a note", storeId: "s9" },
      { at: at(8.8), who: "You", text: "Closed \"Domain not working\"", storeId: "s7" },
      { at: at(13), who: "You", text: "Sent \"Ready for festive orders?\" to every store" },
    ],
  };
}
