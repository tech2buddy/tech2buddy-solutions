"use client";

import Link from "next/link";
import { Locked, usePlan } from "./Plan";
import { useState } from "react";
import {
  deleteDiscount,
  rand,
  saveDiscount,
  useAdmin,
} from "@/lib/admin/store";
import type { AdminState, Discount } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import {
  BarIcon,
  Tabs,
  Btn,
  Card,
  Empty,
  ScrollArea,
  Field,
  inputCls,
  Modal,
  NumberInput,
  Page,
  Pill,
  plus,
} from "./ui";

function describe(d: Discount, s: AdminState) {
  const scope =
    d.kind === "free_shipping" || !d.appliesTo || d.appliesTo === "all"
      ? ""
      : d.appliesTo === "categories"
        ? ` on ${(d.targets ?? []).map((id) => s.categories.find((c) => c.id === id)?.name ?? id).join(", ")}`
        : ` on ${d.targets?.length === 1 ? s.products.find((p) => p.code === d.targets![0])?.name : `${d.targets?.length ?? 0} products`}`;
  const what =
    d.kind === "percent"
      ? `${d.value}% off${scope || " the order"}`
      : d.kind === "amount"
        ? `${rand(d.value)} off${scope || " the order"}`
        : d.kind === "bxgy"
          ? `Buy ${d.buyQty ?? 1}, get ${d.getQty ?? 1} ${d.value >= 100 ? "free" : `${d.value}% off`}${scope}`
          : "Free delivery";
  return `${d.auto ? "Automatic · " : ""}${what}${d.minSpend ? ` · orders over ${rand(d.minSpend)}` : d.kind === "free_shipping" ? " on every order" : ""}`;
}

function state(d: Discount): {
  label: string;
  tone: "green" | "blue" | "grey";
} {
  const now = Date.now();
  if (!d.active) return { label: "Off", tone: "grey" };
  if (new Date(d.startsAt).getTime() > now)
    return { label: "Scheduled", tone: "blue" };
  if (d.endsAt && new Date(d.endsAt).getTime() < now)
    return { label: "Ended", tone: "grey" };
  if (d.limit && d.used >= d.limit) return { label: "Used up", tone: "grey" };
  return { label: "Active", tone: "green" };
}

export default function Discounts() {
  const s = useAdmin();
  const { discounts } = s;
  const [edit, setEdit] = useState<{ d: Discount; isNew: boolean } | null>(
    null,
  );
  const fresh = (): Discount => ({
    id: `d${Date.now()}`,
    code: "",
    kind: "percent",
    value: 10,
    minSpend: 0,
    used: 0,
    startsAt: new Date().toISOString(),
    active: true,
  });

  return (
    <Page
      title="Discounts"
      sub={
        <>
          Codes shoppers type at checkout, and automatic discounts that apply by themselves.{" "}
          <Link href={to("/gift-cards")} className="font-medium text-blue md:hidden">
            Gift cards
          </Link>
        </>
      }
      phoneAction={
        <BarIcon
          label="Create discount"
          d={plus}
          onClick={() => setEdit({ d: fresh(), isNew: true })}
        />
      }
      actions={
        <>
          <Btn href={to("/gift-cards")}>Gift cards</Btn>
          <Btn
            variant="primary"
            onClick={() => setEdit({ d: fresh(), isNew: true })}
          >
            Create discount
          </Btn>
        </>
      }
    >
      <Card flush>
        {discounts.length === 0 ? (
          <Empty>No discount codes yet.</Empty>
        ) : (
          <ScrollArea>
            <ul className="divide-y divide-[var(--line)]">
              {discounts.map((d) => {
                const st = state(d);
                return (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() => setEdit({ d, isNew: false })}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-black/[0.025] md:px-5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className={`text-[14px] font-semibold ${d.auto ? "" : "font-mono"}`}>
                          {d.code}
                        </p>
                        <p className="truncate text-[13px] text-muted">
                          {describe(d, s)}
                          {d.endsAt &&
                            ` · until ${new Date(d.endsAt).toLocaleDateString("en-ZA", { day: "numeric", month: "short" })}`}
                        </p>
                      </div>
                      <span className="hidden text-[13px] text-muted sm:block">
                        {d.used} used{d.limit ? ` of ${d.limit}` : ""}
                      </span>
                      <Pill tone={st.tone}>{st.label}</Pill>
                    </button>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        )}
      </Card>
      {edit && (
        <DiscountDialog
          key={edit.d.id}
          d={edit.d}
          isNew={edit.isNew}
          onClose={() => setEdit(null)}
        />
      )}
    </Page>
  );
}

function DiscountDialog({
  d: start,
  isNew,
  onClose,
}: {
  d: Discount;
  isNew: boolean;
  onClose: () => void;
}) {
  const s = useAdmin();
  const { discounts } = s;
  const [d, setD] = useState(start);
  const { plan, has } = usePlan();
  // Start allows one discount code switched on at a time
  const codesOn = discounts.filter((x) => x.id !== d.id && !x.auto && x.active).length;
  const overCodes = !d.auto && d.active && plan.codes !== undefined && codesOn >= plan.codes;
  const locked = (d.auto && !has("automaticDiscounts")) || (d.kind === "bxgy" && !has("buyXGetY"));
  const set = <K extends keyof Discount>(k: K, v: Discount[K]) =>
    setD((x) => ({ ...x, [k]: v }));
  const code = d.auto ? d.code.trim() : d.code.trim().toUpperCase();
  const taken = discounts.some((x) => x.id !== d.id && !x.auto && !d.auto && x.code === code);
  const ok =
    (d.auto ? code.length >= 3 : /^[A-Z0-9]{3,20}$/.test(code)) &&
    !taken &&
    (d.kind === "free_shipping" || d.value > 0) &&
    !((d.kind === "percent" || d.kind === "bxgy") && d.value > 100) &&
    (d.kind === "free_shipping" || !d.appliesTo || d.appliesTo === "all" || !!d.targets?.length) &&
    !overCodes &&
    !locked;

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? "Create discount" : `Edit ${d.auto ? "automatic discount" : start.code}`}
      footer={
        <>
          {!isNew && (
            <Btn
              variant="danger"
              className="mr-auto"
              onClick={() => (deleteDiscount(d.id), onClose())}
            >
              Delete
            </Btn>
          )}
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            disabled={!ok}
            onClick={() => (saveDiscount({ ...d, code }, isNew), onClose())}
          >
            Save
          </Btn>
        </>
      }
    >
      <div className="space-y-3">
        {overCodes && (
          <Locked title={`Start has ${plan.codes} discount code at a time`} need="grow">
            Switch another code off first, or move to Grow for unlimited codes, from R149 a month.
          </Locked>
        )}
        {locked && <Locked feature={d.auto ? "automaticDiscounts" : "buyXGetY"} />}
        <Tabs
          value={d.auto ? "auto" : "code"}
          onChange={(v) => setD((x) => ({ ...x, auto: v === "auto" || undefined, code: "" }))}
          items={[
            { v: "code", label: "Discount code" },
            { v: "auto", label: "Automatic" },
          ]}
        />
        {d.auto ? (
          <Field label="Title" hint="Shoppers see this in their cart and at checkout. It applies by itself when the order qualifies.">
            <input className={inputCls} value={d.code} onChange={(e) => set("code", e.target.value)} placeholder="e.g. Free delivery over R1 000" autoFocus={isNew} />
          </Field>
        ) : (
        <Field
          label="Code"
          hint={
            taken
              ? "That code already exists."
              : "Letters and numbers, 3–20 characters. Shoppers type this at checkout."
          }
        >
          <div className="flex gap-2">
            <input
              className={`${inputCls} font-mono uppercase`}
              value={d.code}
              onChange={(e) => set("code", e.target.value)}
              placeholder="e.g. WINTER15"
              autoFocus={isNew}
            />
            <Btn
              onClick={() =>
                set(
                  "code",
                  `T2B${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
                )
              }
            >
              Generate
            </Btn>
          </div>
        </Field>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Type">
            <select
              className={inputCls}
              value={d.kind}
              onChange={(e) => setD((x) => ({ ...x, kind: e.target.value as Discount["kind"], ...(e.target.value === "bxgy" && { value: 100, buyQty: 1, getQty: 1 }) }))}
            >
              <option value="percent">Percentage off</option>
              <option value="amount">Rand amount off</option>
              <option value="free_shipping">Free delivery</option>
              <option value="bxgy">Buy X get Y</option>
            </select>
          </Field>
          {d.kind === "bxgy" && (
            <>
              <Field label="Customer buys">
                <input className={inputCls} inputMode="numeric" value={d.buyQty ?? 1} onChange={(e) => set("buyQty", Math.max(1, Math.floor(Number(e.target.value) || 1)))} />
              </Field>
              <Field label="And gets">
                <input className={inputCls} inputMode="numeric" value={d.getQty ?? 1} onChange={(e) => set("getQty", Math.max(1, Math.floor(Number(e.target.value) || 1)))} />
              </Field>
              <Field label="At" hint="The cheapest items get the discount.">
                <select className={inputCls} value={d.value >= 100 ? 100 : d.value === 50 ? 50 : "other"} onChange={(e) => e.target.value !== "other" && set("value", Number(e.target.value))}>
                  <option value={100}>Free</option>
                  <option value={50}>50% off</option>
                  <option value="other">Another percentage</option>
                </select>
              </Field>
              {d.value !== 100 && d.value !== 50 && (
                <Field label="Percent off">
                  <NumberInput kind="percent" blankZero value={d.value} onChange={(v) => set("value", v ?? 0)} />
                </Field>
              )}
            </>
          )}
          {(d.kind === "percent" || d.kind === "amount") && (
            <Field label={d.kind === "percent" ? "Percent off" : "Rand off"}>
              <NumberInput kind={d.kind === "percent" ? "percent" : "money"} blankZero value={d.value} onChange={(v) => set("value", v ?? 0)} />
            </Field>
          )}
          <Field label="Minimum order (R)" hint="0 = any order">
            <NumberInput blankZero value={d.minSpend} onChange={(v) => set("minSpend", v ?? 0)} placeholder="0" />
          </Field>
          <Field label="Total uses allowed" hint="Empty = unlimited">
            <input
              className={inputCls}
              inputMode="numeric"
              value={d.limit ?? ""}
              onChange={(e) =>
                set(
                  "limit",
                  e.target.value
                    ? Math.max(1, Math.floor(Number(e.target.value) || 1))
                    : undefined,
                )
              }
            />
          </Field>
          <Field label="Starts">
            <input
              type="date"
              className={inputCls}
              value={d.startsAt.slice(0, 10)}
              onChange={(e) =>
                e.target.value &&
                set("startsAt", new Date(e.target.value).toISOString())
              }
            />
          </Field>
          <Field label="Ends" hint="Empty = no end date">
            <input
              type="date"
              className={inputCls}
              value={d.endsAt?.slice(0, 10) ?? ""}
              onChange={(e) =>
                set(
                  "endsAt",
                  e.target.value
                    ? new Date(e.target.value + "T23:59:59").toISOString()
                    : undefined,
                )
              }
            />
          </Field>
        </div>
        {d.kind !== "free_shipping" && <Scope d={d} s={s} set={set} />}
        <label className="flex items-center gap-2 text-[14px]">
          <input
            type="checkbox"
            checked={d.active}
            onChange={(e) => set("active", e.target.checked)}
          />{" "}
          Turned on
        </label>
        {code && (
          <p className="rounded-xl bg-surface px-3 py-2 text-[13px]">
            <span className={`font-semibold ${d.auto ? "" : "font-mono"}`}>{code}</span>:{" "}
            {describe(d, s)}.
          </p>
        )}
      </div>
    </Modal>
  );
}

/** Which items a discount covers: everything, chosen products, or whole categories. */
function Scope({ d, s, set }: { d: Discount; s: AdminState; set: <K extends keyof Discount>(k: K, v: Discount[K]) => void }) {
  const mode = d.appliesTo ?? "all";
  const options = mode === "categories" ? s.categories.map((c) => ({ id: c.id, label: c.name })) : s.products.filter((p) => p.status !== "archived").map((p) => ({ id: p.code, label: p.name }));
  const targets = d.targets ?? [];
  return (
    <Field label="Applies to">
      <select className={inputCls} value={mode} onChange={(e) => (set("appliesTo", e.target.value as Discount["appliesTo"]), set("targets", []))}>
        <option value="all">All products</option>
        <option value="products">Specific products</option>
        <option value="categories">Specific categories</option>
      </select>
      {mode !== "all" && (
        <ul className="a-scroll mt-2 max-h-[180px] overflow-y-auto rounded-xl bg-black/[0.03] p-1 dark:bg-white/[0.05]">
          {options.map((o) => (
            <li key={o.id}>
              <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]">
                <input type="checkbox" checked={targets.includes(o.id)} onChange={() => set("targets", targets.includes(o.id) ? targets.filter((x) => x !== o.id) : [...targets, o.id])} />
                {o.label}
              </label>
            </li>
          ))}
        </ul>
      )}
      {mode !== "all" && !targets.length && <p className="mt-1 text-[12.5px] text-muted">Tick at least one.</p>}
    </Field>
  );
}
