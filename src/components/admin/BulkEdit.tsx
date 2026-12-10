"use client";

import { Locked, usePlan } from "./Plan";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { bulkSave, useAdmin } from "@/lib/admin/store";
import type { AdminProduct, ProductStatus } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { Card, Empty, NumberInput, Page, SaveBar, ScrollArea, Thumb } from "./ui";

/**
 * Shopify's bulk editor: a spreadsheet-like grid to change price, "was" price, cost,
 * quantity and status for many products at once. Variants get a row each.
 */

const cell =
  "h-9 w-full rounded-lg bg-transparent px-2 text-right text-[14px] tabular-nums outline-none transition hover:bg-black/[0.04] focus:bg-white focus:shadow-[0_0_0_2px_var(--blue)] dark:hover:bg-white/[0.06] dark:focus:bg-[#2c2c2e]";

function BulkEditBody() {
  const { products } = useAdmin();
  const codes = useSearchParams().get("codes")?.split(",").filter(Boolean);
  const base = products.filter((p) => !codes?.length || codes.includes(p.code));
  const [draft, setDraft] = useState<Record<string, AdminProduct>>({});
  const get = (p: AdminProduct) => draft[p.code] ?? p;
  const put = (p: AdminProduct, change: Partial<AdminProduct>) => setDraft((d) => ({ ...d, [p.code]: { ...get(p), ...change } }));
  const changed = Object.values(draft).filter((p) => JSON.stringify(p) !== JSON.stringify(products.find((x) => x.code === p.code)));
  const bad = changed.some((p) => p.price <= 0 || p.variants?.some((v) => v.price <= 0));

  return (
    <Page back={{ href: to("/products"), label: "Products" }} title="Bulk editor" sub={`${base.length} product${base.length === 1 ? "" : "s"}. Click a cell to change it.`}>
      <Card flush>
        {base.length === 0 ? (
          <Empty>No products to edit.</Empty>
        ) : (
          <ScrollArea>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-[14px]">
                <thead className="sticky top-0 z-[1] bg-white text-[12.5px] text-muted shadow-[0_0.5px_0_var(--line)] dark:bg-[#1c1c1e]">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium md:px-5">Product</th>
                    <th className="w-28 px-1 py-2 text-right font-medium">Price</th>
                    <th className="w-28 px-1 py-2 text-right font-medium">Was price</th>
                    <th className="w-28 px-1 py-2 text-right font-medium">Cost</th>
                    <th className="w-24 px-1 py-2 text-right font-medium">Quantity</th>
                    <th className="w-32 px-4 py-2 text-left font-medium md:px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {base.map((p0) => {
                    const p = get(p0);
                    const hasVariants = !!p.variants?.length;
                    return [
                      <tr key={p.code}>
                        <td className="px-4 py-1.5 md:px-5">
                          <span className="flex items-center gap-3">
                            <Thumb image={p.image} name={p.name} size={34} />
                            <span className="min-w-0">
                              <span className="block truncate font-medium">{p.name}</span>
                              <span className="block text-[12px] text-muted">{p.code}</span>
                            </span>
                          </span>
                        </td>
                        <td className="px-1">{!hasVariants && <NumberInput aria-label={`Price of ${p.name}`} className={cell} blankZero value={p.price} onChange={(n) => put(p0, { price: n ?? 0 })} />}</td>
                        <td className="px-1">
                          <NumberInput aria-label={`Was price of ${p.name}`} className={cell} value={p.compareAt} placeholder="–" onChange={(n) => put(p0, { compareAt: n })} />
                        </td>
                        <td className="px-1">
                          <NumberInput aria-label={`Cost of ${p.name}`} className={cell} value={p.cost} placeholder="–" onChange={(n) => put(p0, { cost: n })} />
                        </td>
                        <td className="px-1">
                          {hasVariants ? (
                            <span className="block px-2 text-right text-muted tabular-nums">{p.variants!.reduce((t, v) => t + v.stock, 0)}</span>
                          ) : p.trackStock === false ? (
                            <span className="block px-2 text-right text-muted">Not tracked</span>
                          ) : (
                            <NumberInput kind="whole" aria-label={`Quantity of ${p.name}`} className={cell} value={p.stock} onChange={(n) => put(p0, { stock: n ?? 0 })} />
                          )}
                        </td>
                        <td className="px-4 md:px-5">
                          <select aria-label={`Status of ${p.name}`} className="h-9 w-full rounded-lg bg-transparent text-[14px] outline-none hover:bg-black/[0.04] dark:hover:bg-white/[0.06]" value={p.status} onChange={(e) => put(p0, { status: e.target.value as ProductStatus })}>
                            <option value="active">Active</option>
                            <option value="draft">Draft</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                      </tr>,
                      ...(p.variants ?? []).map((v) => {
                        const setV = (change: Partial<typeof v>) => {
                          const variants = p.variants!.map((x) => (x.id === v.id ? { ...x, ...change } : x));
                          put(p0, { variants, stock: variants.reduce((t, x) => t + x.stock, 0), price: Math.min(...variants.map((x) => x.price)) });
                        };
                        return (
                          <tr key={v.id} className="text-[13.5px]">
                            <td className="py-1 pl-[68px] pr-4 text-muted md:pl-[72px]">{v.values.join(" / ")}</td>
                            <td className="px-1">
                              <NumberInput aria-label={`Price of ${p.name} ${v.values.join(" ")}`} className={cell} blankZero value={v.price} onChange={(n) => setV({ price: n ?? 0 })} />
                            </td>
                            <td />
                            <td />
                            <td className="px-1">
                              {p.trackStock !== false && <NumberInput kind="whole" aria-label={`Quantity of ${p.name} ${v.values.join(" ")}`} className={cell} value={v.stock} onChange={(n) => setV({ stock: n ?? 0 })} />}
                            </td>
                            <td />
                          </tr>
                        );
                      }),
                    ];
                  })}
                </tbody>
              </table>
            </div>
          </ScrollArea>
        )}
      </Card>
      <SaveBar
        show={changed.length > 0}
        canSave={!bad}
        note={bad ? "Every price needs to be more than R0" : `${changed.length} product${changed.length === 1 ? "" : "s"} changed`}
        onDiscard={() => setDraft({})}
        onSave={() => {
          bulkSave(changed.map((p) => (p.compareAt && p.compareAt <= p.price ? { ...p, compareAt: undefined } : p)));
          setDraft({});
        }}
      />
    </Page>
  );
}

export default function BulkEdit() {
  const { has } = usePlan();
  if (has("bulkEdit")) return <BulkEditBody />;
  return (
    <Page title="Bulk editor" back={{ href: to("/products"), label: "Products" }}>
      <Locked feature="bulkEdit">Change prices and stock for many products in one grid. Part of Pro, from R299 a month.</Locked>
    </Page>
  );
}
