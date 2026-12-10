import type { HqRole } from "./types";

/**
 * Who in the Tech2Buddy team may do what. These are not store roles: no Owner, Manager or
 * Packer can lead here. Once logins exist, HQ's server checks the same list.
 */

export type HqPermission =
  | "stores" // see stores
  | "manage" // pause, close, reopen, change a plan, add a store
  | "support" // tickets, notes, ask for access to shopper details
  | "money" // our earnings, plan payments, split checks
  | "own" // our own store
  | "safety" // checks, complaints, privacy
  | "leads"
  | "growth"
  | "notices" // messages to every seller
  | "switches"
  | "system"
  | "team"; // staff and the audit log

const all: HqPermission[] = ["stores", "manage", "support", "money", "own", "safety", "leads", "growth", "notices", "switches", "system", "team"];

export const hqPermissions: Record<HqRole, HqPermission[]> = {
  Founder: all,
  Support: ["stores", "support", "safety", "leads", "system"],
  Finance: ["stores", "money", "growth"],
};

export const hqRoleSummary: Record<HqRole, string> = {
  Founder: "Everything, including the team, plans and pausing a store.",
  Support: "Stores, support, safety, leads and failed jobs. No earnings, plans or pausing.",
  Finance: "Stores, money and growth. No support messages or shopper details.",
};

export const hqCan = (role: HqRole, p: HqPermission) => hqPermissions[role].includes(p);

const pageNeeds: [string, HqPermission][] = [
  ["/hq/stores/new", "manage"],
  ["/hq/stores", "stores"],
  ["/hq/money", "money"],
  ["/hq/support", "support"],
  ["/hq/our-store", "own"],
  ["/hq/safety", "safety"],
  ["/hq/leads", "leads"],
  ["/hq/launch", "team"],
  ["/hq/growth", "growth"],
  ["/hq/messages", "notices"],
  ["/hq/features", "switches"],
  ["/hq/system", "system"],
  ["/hq/team", "team"],
];

export const hqCanOpen = (role: HqRole, path: string) => {
  const need = pageNeeds.find(([p]) => path === p || path.startsWith(p + "/"));
  return !need || hqCan(role, need[1]);
};
