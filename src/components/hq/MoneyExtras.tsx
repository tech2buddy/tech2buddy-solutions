"use client";

import { useState } from "react";
import { Btn, Card, inputCls, NumberInput } from "@/components/admin/ui";
import { vatLimit, yearIncome } from "@/lib/hq/figures";
import { addCost, removeCost, useHq } from "@/lib/hq/store";
import { rand, sum } from "@/lib/money";

/** What it costs to keep the platform running, and what's left. */
export function Costs({ earned }: { earned: number }) {
  const { costs } = useHq();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<number | undefined>();
  const total = sum(costs.map((c) => c.monthly));
  const left = sum([earned, -total]);
  return (
    <Card title="What it costs to run, a month">
      <ul className="space-y-2.5">
        {costs.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-3 text-[14px]">
            <span className="min-w-0 truncate">{c.name}</span>
            <span className="flex shrink-0 items-center gap-3 tabular-nums">
              {rand(c.monthly)}
              <button type="button" aria-label={`Remove ${c.name}`} onClick={() => removeCost(c)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-black/[0.05] hover:text-ink dark:hover:bg-white/[0.08]">
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden>
                  <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </span>
          </li>
        ))}
      </ul>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !amount) return;
          addCost(name, amount);
          setName("");
          setAmount(undefined);
        }}
      >
        <input className={inputCls} placeholder="Another cost" aria-label="Cost name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        <NumberInput className={`${inputCls} !w-24 shrink-0`} placeholder="R" aria-label="Rand a month" value={amount} onChange={setAmount} />
        <Btn type="submit" className="!h-11 shrink-0 md:!h-10" disabled={!name.trim() || !amount}>
          Add
        </Btn>
      </form>
      <p className="mt-4 flex justify-between border-t border-line pt-3 text-[14px] font-semibold tabular-nums">
        <span>{left < 0 ? "Short by" : "Left over"}</span>
        <span>{rand(Math.abs(left))}</span>
      </p>
    </Card>
  );
}

/** How close the whole company is to having to register for VAT. */
export function Vat() {
  const { income } = useHq();
  const total = yearIncome(income);
  const part = Math.min(100, (total / vatLimit) * 100);
  const by = (k: "platform" | "store" | "studio") => sum(income.slice(-12).map((m) => m[k]));
  return (
    <Card title="VAT limit">
      <p className="text-[24px] font-semibold tracking-tight tabular-nums">{rand(total)}</p>
      <p className="text-[13px] text-muted">in 12 months, of {rand(vatLimit)}</p>
      <div className="mt-3 h-2 rounded-full bg-black/[0.06] dark:bg-white/10">
        <div className={`h-full rounded-full ${part >= 80 ? "bg-[#f5a524]" : "bg-blue"}`} style={{ width: `${part}%` }} />
      </div>
      <dl className="mt-4 space-y-2 text-[14px] tabular-nums">
        {(
          [
            ["Platform", by("platform")],
            ["Our store", by("store")],
            ["Studio work", by("studio")],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="flex justify-between">
            <dt className="text-muted">{k}</dt>
            <dd>{rand(v)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[13px] leading-snug text-muted">{part >= 80 ? "Speak to an accountant now. " : ""}Over this, we must register within 21 business days.</p>
    </Card>
  );
}
