import { asClient } from "./place";
import type { Role } from "./types";

/**
 * What each staff role may do. The screens hide what a role can't use; once logins exist,
 * the server checks the same list on every change, so hiding a button is never the only guard.
 */

export type Permission =
  | "products" // add and edit products, stock
  | "discounts" // discount codes and gift cards
  | "customers" // see customers, notes, export or erase
  | "content" // shop banner and announcement
  | "analytics"
  | "reports" // profit and accountant exports
  | "refunds" // refund, cancel, take payments
  | "editOrders" // change items, returns, create orders by hand
  | "payouts"
  | "plan"
  | "settings"; // payments, delivery, staff, emails

const all: Permission[] = ["products", "discounts", "customers", "content", "analytics", "reports", "refunds", "editOrders", "payouts", "plan", "settings"];

export const permissions: Record<Role, Permission[]> = {
  Owner: all,
  Manager: ["products", "discounts", "customers", "content", "analytics", "refunds", "editOrders"],
  Packer: [], // orders only: pack, ship, mark collected, print, comment
};

export const roleSummary: Record<Role, string> = {
  Owner: "Everything, including payouts, the plan, payments and staff.",
  Manager: "Orders, refunds, products, discounts, customers and content. Not payouts, reports, plan or settings.",
  Packer: "Sees orders, packs and ships them, prints slips. No refunds, no prices to change, no customers list.",
};

export const can = (role: Role, p: Permission) => permissions[role].includes(p);

/** Which permission a page needs (pages not listed are open to every role). */
export const pageNeeds: [string, Permission][] = [
  ["/admin/orders/new", "editOrders"],
  ["/admin/orders/abandoned", "customers"],
  ["/admin/products", "products"],
  ["/admin/discounts", "discounts"],
  ["/admin/gift-cards", "discounts"],
  ["/admin/customers", "customers"],
  ["/admin/design", "content"],
  ["/admin/content", "content"],
  ["/admin/analytics", "analytics"],
  ["/admin/reports", "reports"],
  ["/admin/payouts", "payouts"],
  ["/admin/plan", "plan"],
  ["/admin/settings", "settings"],
];

export const canOpen = (role: Role, at: string) => {
  const path = asClient(at);
  const need = pageNeeds.find(([p]) => path === p || path.startsWith(p + "/"));
  return !need || can(role, need[1]);
};
