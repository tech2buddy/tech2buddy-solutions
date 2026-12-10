"use client";

import { useSyncExternalStore } from "react";
import { planOf, type PlanId } from "../admin/plans";
import type { TradeId } from "../admin/brand";
import { notify } from "../toast";
import { hqCan, type HqPermission } from "./access";
import { mayOpen } from "./figures";
import { seedHq, slug, unchecked } from "./seed";
import type { Case, Checks, Cost, HqRole, HqState, HqStaff, HqStore, Lead, LeftWhy, Notice, Offer, PrivacyAsk, Service, StoreStatus, Switch } from "./types";

/**
 * HQ's data, kept in this browser for the demo, under its own key. It never touches the seller
 * admin's data. When the database is connected, each action below runs on HQ's own server.
 */

const KEY = "t2b-hq-demo";
const ME = "You";
let state: HqState | null = null;
const listeners = new Set<() => void>();

function load(): HqState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null") as HqState | null;
    if (saved?.version === 2) return saved;
  } catch {}
  const fresh = seedHq();
  write(fresh);
  return fresh;
}

function write(s: HqState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    notify("Couldn't save in this browser: storage is full.");
  }
}

const get = () => (state ??= load());

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = null;
    fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

/** Read HQ's data; the screen updates when it changes. Only used in browser-only components. */
export const useHq = () => useSyncExternalStore(subscribe, get, get);

function put(next: HqState) {
  state = next;
  write(next);
  listeners.forEach((fn) => fn());
}

/** Every change names the permission it needs and leaves a line in the audit log. */
function commit(need: HqPermission, log: string, change: (s: HqState) => Partial<HqState>, storeId?: string) {
  const s = get();
  const role = s.viewAs ?? "Founder";
  if (!hqCan(role, need)) {
    notify(`The ${role} role can't do that`);
    return false;
  }
  put({ ...s, ...change(s), audit: [{ at: now(), who: ME, text: log, storeId }, ...s.audit] });
  notify(log);
  return true;
}

const now = () => new Date().toISOString();
const newId = (p: string) => `${p}${Date.now().toString(36)}`;
const edit = (s: HqState, id: string, change: (x: HqStore) => Partial<HqStore>) => ({ stores: s.stores.map((x) => (x.id === id ? { ...x, ...change(x) } : x)) });

export function resetHq() {
  put(seedHq());
  notify("Demo data reset");
}

/* ---------- roles (demo) ---------- */

export function useHqRole() {
  const s = useHq();
  const role = s.viewAs ?? "Founder";
  return { role, allowed: (p: HqPermission) => hqCan(role, p) };
}
export const setHqViewAs = (role: HqRole) => put({ ...get(), viewAs: role === "Founder" ? undefined : role });

/* ---------- stores ---------- */

/** A free web address for a new store: kasi-thread, then kasi-thread-2. */
export function freeAddress(name: string) {
  const base = slug(name) || "shop";
  const taken = new Set(get().stores.map((s) => s.address));
  let a = base;
  for (let i = 2; taken.has(a); i++) a = `${base}-${i}`;
  return a;
}

export function addStore(n: { name: string; owner: string; email: string; phone: string; trade: TradeId; plan: PlanId }) {
  const id = newId("s");
  const store: HqStore = {
    id,
    name: n.name.trim(),
    address: freeAddress(n.name),
    owner: { name: n.owner.trim(), email: n.email.trim().toLowerCase(), phone: n.phone.trim() },
    trade: n.trade,
    plan: n.plan,
    status: "setup",
    createdAt: now(),
    lastSeen: now(),
    steps: { products: false, design: false, payments: false, delivery: false },
    checks: unchecked,
    refunds: 0,
    late: 0,
    freeMonths: 0,
    products: 0,
    staff: 1,
    sales: Array(30).fill(0),
    orders: Array(30).fill(0),
    recent: [],
    planPayment: planOf(n.plan).monthly ? "ok" : "free",
    notes: [],
  };
  return commit("manage", `Added ${store.name}`, (s) => ({ stores: [store, ...s.stores] }), id) ? id : undefined;
}

const did: Record<StoreStatus, string> = { live: "Reopened", setup: "Reopened", paused: "Paused", closed: "Closed" };
export const setStatus = (x: HqStore, status: StoreStatus, why?: string, leftWhy?: LeftWhy) =>
  commit("manage", `${did[status]} ${x.name}`, (s) => edit(s, x.id, () => ({ status, pausedWhy: status === "live" || status === "setup" ? undefined : why, leftWhy: status === "closed" ? leftWhy : undefined })), x.id);

/** Back to where it was: open if it had finished setting up, otherwise still setting up. */
export const reopen = (x: HqStore) => setStatus(x, [...Object.values(x.steps), ...Object.values(x.checks)].every(Boolean) ? "live" : "setup");

export const setCheck = (x: HqStore, k: keyof Checks, ok: boolean) =>
  commit("safety", `${ok ? "Checked" : "Unchecked"} ${x.name}: ${k === "goods" ? "what they sell" : k === "bank" ? "PayFast" : k === "identity" ? "who they are" : k === "details" ? "shop details" : "agreements"}`, (s) => edit(s, x.id, (o) => ({ checks: { ...o.checks, [k]: ok } })), x.id);

/** Open a new shop to shoppers. Only when the seller is ready and every check is done. */
export const openStore = (id: string) => {
  const x = get().stores.find((s) => s.id === id);
  return !!x && mayOpen(x) && commit("manage", `Opened ${x.name}`, (s) => edit(s, id, () => ({ status: "live" })), id);
};

export const giveFreeMonths = (x: HqStore, months: number, why: string) =>
  commit("money", `Gave ${x.name} ${months} free month${months === 1 ? "" : "s"}: ${why.trim()}`, (s) => edit(s, x.id, (o) => ({ freeMonths: o.freeMonths + months, planPayment: planOf(o.plan).monthly ? "ok" : "free", failedAt: undefined })), x.id);

export const setPlan = (x: HqStore, plan: PlanId) =>
  commit("manage", `Moved ${x.name} to ${planOf(plan).name}`, (s) => edit(s, x.id, () => ({ plan, planPayment: planOf(plan).monthly ? "ok" : "free", failedAt: undefined })), x.id);

export const addNote = (x: HqStore, text: string) =>
  commit("support", `Added a note on ${x.name}`, (s) => edit(s, x.id, (o) => ({ notes: [{ at: now(), who: ME, text: text.trim() }, ...o.notes] })), x.id);

/* ---------- shopper details: only with the seller's yes, for 24 hours ---------- */

export const askAccess = (x: HqStore, why: string) =>
  commit("support", `Asked ${x.name} to show shopper details`, (s) => edit(s, x.id, () => ({ access: { state: "asked", why: why.trim() } })), x.id);
/** DEMO: stands in for the seller tapping Allow in their own admin. */
export const sellerSaysYes = (x: HqStore) =>
  commit("support", `${x.name} allowed access for 24 hours`, (s) => edit(s, x.id, (o) => ({ access: { state: "given", why: o.access?.why ?? "", until: new Date(Date.now() + 86_400_000).toISOString() } })), x.id);
export const endAccess = (x: HqStore) => commit("support", `Ended access to ${x.name}`, (s) => edit(s, x.id, () => ({ access: undefined })), x.id);

/* ---------- money ---------- */

/** DEMO: the reminder and retry go through PayFast subscriptions once billing is connected. */
export const planReminder = (x: HqStore) => commit("money", `Reminded ${x.name} about the plan payment`, () => ({}), x.id);
export const planPaid = (x: HqStore) => commit("money", `Marked ${x.name}'s plan as paid`, (s) => edit(s, x.id, () => ({ planPayment: "ok", failedAt: undefined })), x.id);
export const fixSplit = (id: string, orderId: string, storeId: string) =>
  commit("money", `Sorted out the percentage on order #${orderId}`, (s) => ({ splits: s.splits.map((i) => (i.id === id ? { ...i, state: "fixed" } : i)) }), storeId);

/* ---------- support ---------- */

/** We write to the owner first. */
export const writeTo = (x: HqStore, subject: string, text: string) =>
  commit("support", `Wrote to ${x.name}: "${subject.trim()}"`, (s) => ({ tickets: [{ id: newId("t"), storeId: x.id, subject: subject.trim(), state: "waiting", messages: [{ at: now(), from: "us", who: ME, text: text.trim() }] }, ...s.tickets] }), x.id);

export const reply = (id: string, text: string) => {
  const t = get().tickets.find((x) => x.id === id);
  if (!t || !text.trim()) return false;
  return commit(
    "support",
    `Answered "${t.subject}"`,
    (s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, state: "waiting", messages: [...x.messages, { at: now(), from: "us", who: ME, text: text.trim() }] } : x)) }),
    t.storeId,
  );
};
export const setTicket = (id: string, state: "new" | "done") => {
  const t = get().tickets.find((x) => x.id === id);
  return !!t && commit("support", `${state === "done" ? "Closed" : "Reopened"} "${t.subject}"`, (s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, state } : x)) }), t.storeId);
};

/* ---------- complaints and privacy ---------- */

export const askStore = (c: Case) => commit("safety", `Asked the store to answer about "${c.about}"`, (s) => ({ cases: s.cases.map((x) => (x.id === c.id ? { ...x, state: "asked" } : x)) }), c.storeId);
export const closeCase = (c: Case, outcome: string) =>
  commit("safety", `Closed "${c.about}": ${outcome.trim()}`, (s) => ({ cases: s.cases.map((x) => (x.id === c.id ? { ...x, state: "done", outcome: outcome.trim() } : x)) }), c.storeId);
export const addCase = (c: Omit<Case, "id" | "at" | "state">) => commit("safety", `Added a complaint: ${c.about}`, (s) => ({ cases: [{ ...c, id: newId("c"), at: now(), state: "new" }, ...s.cases] }), c.storeId);

export const privacyDone = (p: PrivacyAsk) => commit("safety", `Finished a privacy request: ${p.kind.toLowerCase()}`, (s) => ({ privacy: s.privacy.map((x) => (x.id === p.id ? { ...x, done: now() } : x)) }), p.storeId);
export const addPrivacy = (p: Pick<PrivacyAsk, "kind" | "who" | "storeId">) => commit("safety", `Added a privacy request: ${p.kind.toLowerCase()}`, (s) => ({ privacy: [{ ...p, id: newId("d"), at: now() }, ...s.privacy] }), p.storeId);

export const addLeak = (what: string, stores: string[]) => commit("safety", "Recorded a data leak", (s) => ({ leaks: [{ id: newId("k"), at: now(), what: what.trim(), stores }, ...s.leaks] }));
export const leakStep = (id: string, step: "ownersTold" | "regulatorTold") =>
  commit("safety", step === "ownersTold" ? "Told the store owners about the leak" : "Told the Information Regulator about the leak", (s) => ({ leaks: s.leaks.map((x) => (x.id === id ? { ...x, [step]: now() } : x)) }));

/* ---------- leads, offers, costs ---------- */

export const addLead = (l: Omit<Lead, "id" | "at" | "stage">) => commit("leads", `Added a lead: ${l.name.trim()}`, (s) => ({ leads: [{ ...l, name: l.name.trim(), id: newId("l"), at: now(), stage: "New" }, ...s.leads] }));
export const saveLead = (l: Lead) => commit("leads", `${l.name}: ${l.stage.toLowerCase()}`, (s) => ({ leads: s.leads.map((x) => (x.id === l.id ? l : x)) }));

export const offerTaken = (code: string) => get().offers.some((o) => o.code === code);
export const addOffer = (o: Pick<Offer, "code" | "months" | "limit">) => !offerTaken(o.code) && commit("growth", `Added the code ${o.code}`, (s) => ({ offers: [{ ...o, used: 0, on: true }, ...s.offers] }));
export const setOffer = (code: string, on: boolean) => commit("growth", `Turned ${code} ${on ? "on" : "off"}`, (s) => ({ offers: s.offers.map((o) => (o.code === code ? { ...o, on } : o)) }));

export const addCost = (name: string, monthly: number) => commit("money", `Added a cost: ${name.trim()}`, (s) => ({ costs: [...s.costs, { id: newId("k"), name: name.trim(), monthly }] }));
export const removeCost = (c: Cost) => commit("money", `Removed the cost ${c.name}`, (s) => ({ costs: s.costs.filter((x) => x.id !== c.id) }));

/* ---------- platform ---------- */

export const setService = (x: Service, state: Service["state"], note = "") =>
  commit("system", `${x.name}: ${state === "ok" ? "working again" : state}`, (s) => ({ services: s.services.map((o) => (o.id === x.id ? { id: x.id, name: x.name, state, ...(state === "ok" ? {} : { note: note.trim(), since: now() }) } : o)) }));
export const backupTested = () => commit("system", "Tested restoring a backup", (s) => ({ backups: { ...s.backups, tested: now() } }));
export const domainWorks = (x: HqStore) => commit("system", `${x.domain} is working`, (s) => edit(s, x.id, () => ({ domainWaiting: undefined })), x.id);
export const tick = (id: string, what: string, on: boolean) => commit("team", `${on ? "Done" : "Not done"}: ${what}`, (s) => ({ launch: on ? [...s.launch, id] : s.launch.filter((x) => x !== id) }));

/** DEMO: pretends the retry worked. */
export const retryJob = (id: string) => {
  const j = get().jobs.find((x) => x.id === id);
  return !!j && commit("system", `Tried again: ${j.kind}`, (s) => ({ jobs: s.jobs.map((x) => (x.id === id ? { ...x, state: "done", tries: x.tries + 1 } : x)) }), j.storeId);
};

const where = (x: Pick<Switch, "on" | "stores">) => (x.on === "all" ? "on for everyone" : x.on === "off" ? "off" : `on for ${x.stores.length} store${x.stores.length === 1 ? "" : "s"}`);
export const saveSwitch = (x: Switch) => {
  const clean: Switch = { ...x, stores: x.on === "some" ? x.stores : [], on: x.on === "some" && !x.stores.length ? "off" : x.on };
  return commit("switches", `${x.name}: ${where(clean)}`, (s) => ({ switches: s.switches.map((o) => (o.id === x.id ? clean : o)) }));
};

export const sendNotice = (n: Pick<Notice, "title" | "body" | "to">) =>
  commit("notices", `Sent "${n.title.trim()}" to ${n.to === "all" ? "every store" : `${planOf(n.to).name} stores`}`, (s) => ({
    notices: [{ id: newId("n"), at: now(), title: n.title.trim(), body: n.body.trim(), to: n.to }, ...s.notices],
  }));

export const addStaff = (p: Pick<HqStaff, "name" | "email" | "role">) =>
  commit("team", `Added ${p.name.trim()} as ${p.role}`, (s) => ({ team: [...s.team, { ...p, name: p.name.trim(), email: p.email.trim().toLowerCase(), twoFA: false, lastSeen: "" }] }));
export const setStaffRole = (email: string, role: HqRole) => {
  const p = get().team.find((x) => x.email === email);
  return !!p && commit("team", `Made ${p.name} ${role}`, (s) => ({ team: s.team.map((x) => (x.email === email ? { ...x, role } : x)) }));
};
export const removeStaff = (email: string) => {
  const p = get().team.find((x) => x.email === email);
  return !!p && commit("team", `Removed ${p.name}`, (s) => ({ team: s.team.filter((x) => x.email !== email) }));
};
