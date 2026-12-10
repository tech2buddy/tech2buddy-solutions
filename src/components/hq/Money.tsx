"use client";

import Link from "next/link";
import { BarIcon, Btn, Card, download, Page } from "@/components/admin/ui";
import { planOf } from "@/lib/admin/plans";
import { byPlan, cutOf, planFailed, planIncome, salesOf, splitGap } from "@/lib/hq/figures";
import { fixSplit, planPaid, planReminder, useHq } from "@/lib/hq/store";
import type { HqStore } from "@/lib/hq/types";
import { rand, sum } from "@/lib/money";
import { ago } from "@/lib/when";
import { Costs, Vat } from "./MoneyExtras";
import { Figures, listCls, Row, useMore, useView, Views } from "./parts";

/** A cell a spreadsheet can't mistake for a formula (store names come from sellers). */
const cell = (v: string | number) =>
  `"${String(v)
    .replace(/^[=+\-@\t]/, "'$&")
    .replace(/"/g, '""')}"`;

function exportCsv(stores: HqStore[]) {
  const rows = [
    ["Store", "Plan", "Sales, 30 days", "Percentage", "Our percentage", "Plan a month", "Plan payment"],
    ...stores.map((s) => [s.name, planOf(s.plan).name, salesOf(s), planOf(s.plan).feePct, cutOf(s), planOf(s.plan).monthly, s.planPayment]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  a.download = `tech2buddy-earnings-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function Money() {
  const { stores, splits } = useHq();
  const cut = sum(stores.map((s) => cutOf(s)));
  const fees = planIncome(stores);
  const failed = planFailed(stores);
  const open = splits.filter((i) => i.state === "open");
  const name = (id: string) => stores.find((s) => s.id === id)?.name ?? "A store";
  const best = stores.filter((s) => cutOf(s) > 0).sort((a, b) => cutOf(b) - cutOf(a));
  const { shown, more } = useMore(best, 6);
  const [view, setView] = useView(["earned", "fix", "costs"]);
  const save = () => exportCsv(stores);

  return (
    <Page title="Money" sub="What Tech2Buddy earns." actions={<Btn onClick={save}>Export</Btn>} phoneAction={<BarIcon label="Export" d={download} onClick={save} />}>
      <Figures
        items={[
          { label: "Earned, 30 days", value: rand(sum([cut, fees])), sub: "before costs and tax" },
          { label: "Our percentage", value: rand(cut), sub: `of ${rand(sum(stores.map((s) => salesOf(s))))} sold` },
          { label: "Plans, a month", value: rand(fees) },
          { label: "Short from PayFast", value: rand(sum(open.map(splitGap))), sub: `${open.length} order${open.length === 1 ? "" : "s"}` },
        ]}
      />

      <Views
        value={view}
        onChange={setView}
        items={[
          { v: "earned", label: "Earned" },
          { v: "fix", label: "To sort out", n: failed.length + open.length },
          { v: "costs", label: "Costs and VAT" },
        ]}
      >
        {view === "earned" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            <Card title="By plan">
              <ul className="space-y-3.5">
                {byPlan(stores).map((b) => (
                  <li key={b.plan.id} className="flex items-baseline justify-between gap-3 text-[14px]">
                    <span>
                      <span className="font-medium">{b.plan.name}</span> <span className="text-muted">{b.n} stores</span>
                    </span>
                    <span className="text-right tabular-nums">
                      <span className="font-medium">{rand(sum([b.fees, b.cut]))}</span>
                      <span className="block text-[12.5px] text-muted">
                        {rand(b.fees)} plans + {rand(b.cut)} percentage
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="Our percentage by store" flush>
              <ul className={listCls}>
                {shown.map((s) => (
                  <Row key={s.id} href={`/hq/stores/view?id=${s.id}`} title={s.name} sub={`${planOf(s.plan).feePct}% of ${rand(salesOf(s))}`} end={rand(cutOf(s))} />
                ))}
              </ul>
              {more}
            </Card>
          </div>
        )}
        {view === "fix" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            <Card title="Plan payments that failed">
              {failed.length ? (
                <ul className="space-y-4">
                  {failed.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center justify-between gap-3">
                      <span className="min-w-0 text-[14px]">
                        <Link href={`/hq/stores/view?id=${s.id}`} className="font-medium hover:text-blue">
                          {s.name}
                        </Link>
                        <span className="block text-[13px] text-muted">
                          {rand(planOf(s.plan).monthly)}
                          {s.failedAt ? ` · ${ago(s.failedAt)}` : ""}
                        </span>
                      </span>
                      <span className="flex gap-2">
                        <Btn onClick={() => planReminder(s)}>Remind</Btn>
                        <Btn onClick={() => planPaid(s)}>Mark paid</Btn>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-[14px] text-muted">Everyone has paid.</p>
              )}
            </Card>
            <Card title="Percentages to check">
              {open.length ? (
                <ul className="space-y-4">
                  {open.map((i) => (
                    <li key={i.id} className="flex items-center justify-between gap-3">
                      <span className="min-w-0 text-[14px]">
                        <span className="font-medium">
                          {name(i.storeId)} #{i.orderId}
                        </span>
                        <span className="block text-[13px] text-muted">
                          Should be {rand(i.expected)}, got {rand(i.got)}
                        </span>
                      </span>
                      <Btn onClick={() => fixSplit(i.id, i.orderId, i.storeId)}>Sorted</Btn>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-[14px] text-muted">PayFast paid us the right amount on every order.</p>
              )}
            </Card>
          </div>
        )}
        {view === "costs" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            <Costs earned={sum([cut, fees])} />
            <Vat />
          </div>
        )}
      </Views>
    </Page>
  );
}
