import type { PlanId } from "../admin/plans";
import type { TradeId } from "../admin/brand";

/**
 * Tech2Buddy HQ: the people who run the platform, looking at every store.
 * Kept apart from the seller admin: its own types, data, roles and (later) its own login.
 */

export type StoreStatus = "setup" | "live" | "paused" | "closed";

/** What a new seller must finish before they can sell. */
export type Steps = { products: boolean; design: boolean; payments: boolean; delivery: boolean };

/** What we must see before a store may open. */
export type Checks = { identity: boolean; bank: boolean; details: boolean; goods: boolean; terms: boolean };

export type LeftWhy = "Too expensive" | "Stopped selling" | "Went to another platform" | "Missing something they need" | "We closed it";

export type HqOrder = { id: string; at: string; total: number; state: "To pack" | "Shipped" | "Delivered"; shopper: string; phone: string };

export type HqStore = {
  id: string;
  name: string;
  address: string; // the first part of its web address
  domain?: string; // the seller's own domain
  domainWaiting?: boolean; // they still have to point it at us
  owner: { name: string; email: string; phone: string };
  trade: TradeId;
  plan: PlanId;
  status: StoreStatus;
  pausedWhy?: string;
  createdAt: string;
  lastSeen: string; // the owner last opened their admin
  steps: Steps;
  checks: Checks;
  leftWhy?: LeftWhy; // closed stores
  products: number;
  staff: number;
  sales: number[]; // paid online, Rand a day, oldest first, last 30 days
  orders: number[]; // orders a day, same days
  recent: HqOrder[];
  refunds: number; // orders refunded in the last 30 days
  late: number; // paid orders not sent after five days
  freeMonths: number; // plan months still to come that we gave for free
  planPayment: "ok" | "failed" | "free"; // free = on Start, nothing to pay
  failedAt?: string;
  notes: { at: string; who: string; text: string }[]; // ours; the seller never sees these
  access?: { state: "asked" | "given"; until?: string; why: string }; // the seller lets us see shopper details for a day
};

/** PayFast paid us something other than our percentage. */
export type SplitIssue = { id: string; storeId: string; orderId: string; at: string; total: number; expected: number; got: number; state: "open" | "fixed" };

/** Something the platform tried to do for a store and couldn't. */
export type Job = { id: string; storeId: string; kind: string; error: string; at: string; tries: number; state: "failed" | "done" };

export type Ticket = {
  id: string;
  storeId: string;
  subject: string;
  state: "new" | "waiting" | "done"; // waiting = we answered and it's with the seller
  messages: { at: string; from: "seller" | "us"; who: string; text: string }[];
};

/** A shopper, or someone whose rights were broken, writes to us about a store. */
export type CaseAbout = "Didn't arrive" | "Wrong or broken" | "No refund" | "Fake or banned goods" | "Takedown notice";
export type Case = {
  id: string;
  storeId: string;
  about: CaseAbout;
  from: string;
  orderId?: string;
  text: string;
  at: string;
  state: "new" | "asked" | "done"; // asked = the store must answer us
  outcome?: string;
};

export type PrivacyAsk = { id: string; kind: "See their details" | "Delete their details" | "Fix their details"; who: string; storeId?: string; at: string; done?: string };

/** Personal details got out, or might have. */
export type Leak = { id: string; at: string; what: string; stores: string[]; ownersTold?: string; regulatorTold?: string };

export type LeadStage = "New" | "Talking" | "Quote sent" | "Won" | "Lost";
export type LeadWant = "Online store" | "Custom store" | "Website or app" | "Tech supply";
/** Someone who wants to work with Tech2Buddy: a seller to sign up, or a studio job. */
export type Lead = { id: string; name: string; contact: string; want: LeadWant; from: string; at: string; stage: LeadStage; value: number; next: string };

/** A sign-up code that gives free plan months. */
export type Offer = { code: string; months: number; used: number; limit?: number; on: boolean };

export type Cost = { id: string; name: string; monthly: number };
/** What the company took in a month, from everything it does. Counts towards the VAT limit. */
export type Income = { month: string; platform: number; store: number; studio: number };

export type Service = { id: string; name: string; state: "ok" | "slow" | "down"; note?: string; since?: string };

export type Switch = { id: string; name: string; hint: string; on: "off" | "some" | "all"; stores: string[] };

export type Notice = { id: string; at: string; title: string; body: string; to: "all" | PlanId };

export type HqRole = "Founder" | "Support" | "Finance";
export type HqStaff = { name: string; email: string; role: HqRole; twoFA: boolean; lastSeen: string };
export type Audit = { at: string; who: string; text: string; storeId?: string };

export type HqState = {
  version: 2;
  seededAt: string;
  stores: HqStore[];
  splits: SplitIssue[];
  jobs: Job[];
  tickets: Ticket[];
  switches: Switch[];
  notices: Notice[];
  cases: Case[];
  privacy: PrivacyAsk[];
  leaks: Leak[];
  leads: Lead[];
  offers: Offer[];
  costs: Cost[];
  income: Income[]; // oldest first, last 12 months
  services: Service[];
  backups: { last: string; tested?: string };
  launch: string[]; // finished items on the "before we open" list
  team: HqStaff[];
  audit: Audit[]; // newest first; nobody can edit it
  viewAs?: HqRole; // demo only
};
