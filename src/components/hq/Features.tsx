"use client";

import { useState } from "react";
import { Btn, Card, Modal, Page } from "@/components/admin/ui";
import { saveSwitch, useHq } from "@/lib/hq/store";
import type { Switch } from "@/lib/hq/types";
import { featuresIn, feature, groups, hasFeature, plans } from "@/lib/admin/plans";
import { rand } from "@/lib/money";
import { listCls, useView, Views } from "./parts";

const ways: { v: Switch["on"]; label: string }[] = [
  { v: "off", label: "Off" },
  { v: "some", label: "Some stores" },
  { v: "all", label: "Everyone" },
];

/** What each plan includes, straight from the list the seller's admin and the website use. */
function ByPlan() {
  const { stores } = useHq();
  const on = (id: string) => stores.filter((s) => s.plan === id && s.status !== "closed").length;
  const limit = (n?: number) => n ?? "No limit";
  const cell = "w-[19%] px-1 py-2.5 text-center text-[13.5px] tabular-nums md:w-[16%] md:text-[14px]";
  return (
    <Card flush>
      <table className="w-full">
        <thead>
          <tr className="border-b border-line align-top">
            <td />
            {plans.map((p) => (
              <th key={p.id} scope="col" className={`${cell} font-normal`}>
                <span className="block text-[14.5px] font-semibold">{p.name}</span>
                <span className="block text-[12.5px] text-muted">
                  {p.monthly ? rand(p.monthly) : "Free"}
                  {p.feePct ? ` + ${p.feePct}%` : ""}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--line)]">
          {(
            [
              ["Stores on it now", (p) => on(p.id)],
              ["Products", (p) => limit(p.products)],
              ["Staff logins", (p) => limit(p.staff)],
              ["Discount codes at once", (p) => limit(p.codes)],
            ] as [string, (p: (typeof plans)[number]) => React.ReactNode][]
          ).map(([label, of]) => (
            <tr key={label}>
              <th scope="row" className="py-2.5 pl-4 pr-2 text-left text-[14px] font-normal md:pl-5">
                {label}
              </th>
              {plans.map((p) => (
                <td key={p.id} className={cell}>
                  {of(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {groups.map((g) => (
          <tbody key={g.id} className="divide-y divide-[var(--line)] border-t border-line">
            <tr>
              <th scope="rowgroup" colSpan={4} className="px-4 pb-2 pt-5 text-left text-[14px] font-semibold md:px-5">
                {g.title}
              </th>
            </tr>
            {featuresIn(g.id).map((f) => (
              <tr key={f}>
                <th scope="row" className="py-2.5 pl-4 pr-2 text-left text-[14px] font-normal leading-snug md:pl-5">
                  {feature(f).name}
                  {feature(f).soon && <span className="text-muted"> · not built yet</span>}
                </th>
                {plans.map((p) => (
                  <td key={p.id} className={cell}>
                    {hasFeature(p.id, f) ? <span aria-label="Included">✓</span> : <span className="text-ink/25" aria-label="Not included">–</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </Card>
  );
}

/** What each plan includes, and new things we're trying with a few stores first. */
export default function Features() {
  const [view, setView] = useView(["plans", "new"] as const);
  const { switches, stores } = useHq();
  const [edit, setEdit] = useState<Switch | null>(null);
  const name = (id: string) => stores.find((s) => s.id === id)?.name;
  const where = (x: Switch) => (x.on === "all" ? "Everyone" : x.on === "off" ? "Off" : x.stores.map(name).filter(Boolean).join(", "));
  const pick = (id: string) => setEdit((e) => e && { ...e, stores: e.stores.includes(id) ? e.stores.filter((x) => x !== id) : [...e.stores, id] });

  return (
    <Page title="Features" sub="What each plan includes, and what we're trying out.">
      <Views
        value={view}
        onChange={setView}
        items={[
          { v: "plans", label: "By plan" },
          { v: "new", label: "Trying out" },
        ]}
      >
        {view === "plans" ? (
          <ByPlan />
        ) : (
          <Card flush>
            <ul className={listCls}>
              {switches.map((x) => (
                <li key={x.id} className="flex items-center gap-4 px-4 py-3.5 md:px-5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-medium">{x.name}</span>
                    <span className="block text-[13px] text-muted">{x.hint}</span>
                    <span className="mt-0.5 block text-[13px]">{where(x)}</span>
                  </span>
                  <Btn onClick={() => setEdit(x)}>Change</Btn>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </Views>
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.name ?? ""}
        footer={
          <>
            <Btn onClick={() => setEdit(null)}>Cancel</Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (edit) saveSwitch(edit);
                setEdit(null);
              }}
            >
              Save
            </Btn>
          </>
        }
      >
        {edit && (
          <>
            <div role="radiogroup" aria-label="Who gets it" className="mb-3 grid grid-cols-3 rounded-xl bg-surface p-1">
              {ways.map((w) => (
                <button
                  key={w.v}
                  type="button"
                  role="radio"
                  aria-checked={edit.on === w.v}
                  onClick={() => setEdit({ ...edit, on: w.v })}
                  className={`h-9 rounded-lg text-[13.5px] font-semibold ${edit.on === w.v ? "bg-white shadow-sm dark:!bg-[#3a3a3c]" : "text-ink/60"}`}
                >
                  {w.label}
                </button>
              ))}
            </div>
            {edit.on === "some" && (
              <ul className="pb-2">
                {stores
                  .filter((s) => s.status !== "closed")
                  .map((s) => (
                    <li key={s.id}>
                      <label className="flex h-11 cursor-pointer items-center justify-between rounded-xl px-2 text-[14.5px] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                        {s.name}
                        <input type="checkbox" className="h-[18px] w-[18px] accent-[var(--blue)]" checked={edit.stores.includes(s.id)} onChange={() => pick(s.id)} />
                      </label>
                    </li>
                  ))}
              </ul>
            )}
          </>
        )}
      </Modal>
    </Page>
  );
}
