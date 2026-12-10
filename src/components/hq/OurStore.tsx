"use client";

import { dailySessions } from "@/lib/admin/live";
import { needsAction, useAdmin } from "@/lib/admin/store";
import { sum } from "@/lib/money";

/**
 * Our own store, seen from HQ. This is the only place HQ reads a store's own data, and under
 * /hq that is always ours, never a client's. It pays no percentage, so it stays out of what
 * the platform earns.
 */
export function useOurStore() {
  const s = useAdmin();
  const days = dailySessions(s.orders, 30);
  return {
    name: s.settings.store.name,
    today: days[days.length - 1].sales,
    month: sum(days.map((d) => d.sales)),
    toDo: s.orders.filter(needsAction).length,
    products: s.products.length,
    lastOrder: s.orders[0]?.createdAt,
  };
}
