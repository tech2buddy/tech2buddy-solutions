"use client";

import Link from "next/link";
import { useState } from "react";
import { saveCsv, saveExcel } from "@/lib/admin/files";
import type { Column } from "@/lib/admin/xlsx";
import { rand, useAdmin } from "@/lib/admin/store";
import { accountantCsv, accountantRows, profitReport } from "@/lib/admin/reports";
import { to } from "@/lib/admin/place";
import { usePrint } from "./Paper";
import ReportSheet from "./ReportSheet";
import { ActionSheet, Card, Empty, Menu, Page } from "./ui";
import { Figures, listCls } from "./views";
import { Locked, usePlan } from "./Plan";

/** The last 12 months, newest first, as [start, end) times. */
function months(now: number) {
  const d = new Date(now);
  return Array.from({ length: 12 }, (_, i) => {
    const start = new Date(d.getFullYear(), d.getMonth() - i, 1);
    const end = new Date(d.getFullYear(), d.getMonth() - i + 1, 1);
    return {
      key: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`,
      label: start.toLocaleDateString("en-ZA", { month: "long", year: "numeric" }),
      from: start.getTime(),
      to: end.getTime(),
    };
  });
}

function ReportsBody() {
  const { orders, products, settings } = useAdmin();
  const { print, paper } = usePrint();
  const [now] = useState(() => Date.now());
  const all = months(now);
  const [key, setKey] = useState(all[0].key);
  const m = all.find((x) => x.key === key) ?? all[0];
  const r = profitReport(orders, products, m.from, m.to);

  const vat = !!settings.store.vatNumber;
  const pdf = () => print(<ReportSheet r={r} month={m.label} />, `sales report ${m.label}`);
  const excel = () => {
    const x = accountantRows(orders, m.from, m.to, vat);
    const columns: Column[] = [
      { label: x.text[0], width: 14, type: "date" },
      ...x.text.slice(1).map((label) => ({ label, width: label === "Customer" ? 26 : label === "Order" ? 10 : 17 })),
      ...x.money.map((label): Column => ({ label, width: label.length > 14 ? 24 : 16, type: "money", total: true })),
    ];
    saveExcel(`sales-${m.key}`, `Sales, ${m.label}`, `${x.rows.length} order${x.rows.length === 1 ? "" : "s"}`, columns, x.rows.map((o) => [...o.text, ...o.money]));
  };
  const downloads = [
    { label: "Report (print or PDF)", onClick: pdf },
    { label: "Excel for your accountant", onClick: excel },
    { label: "CSV for accounting programs", onClick: () => saveCsv(`sales-${m.key}`, "\uFEFF" + accountantCsv(orders, m.from, m.to, vat)) },
  ];

  return (
    <Page
      title="Reports"
      sub="Profit on what you sold, and sales files for your accountant."
      phoneAction={<ActionSheet items={downloads} />}
      actions={<Menu label="Download" items={downloads} />}
    >
      {paper}
      <div className="mb-4 flex items-center gap-2">
        <select
          className="h-10 rounded-xl bg-black/[0.045] px-3 text-[15px] font-medium dark:bg-white/[0.08] md:h-9 md:text-[14px]"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          aria-label="Month"
        >
          {all.map((x) => (
            <option key={x.key} value={x.key}>
              {x.label}
            </option>
          ))}
        </select>
        <span className="text-[13px] text-muted">
          {r.orders} order{r.orders === 1 ? "" : "s"}
        </span>
      </div>

      <Figures
        className="mb-3 md:mb-4"
        items={[
          { label: "Sales (items)", value: rand(r.sales), sub: r.refunds ? `after ${rand(r.refunds)} refunds` : "after discounts" },
          { label: "Cost of items", value: rand(r.cost), sub: "today's cost prices" },
          { label: "Gross profit", value: rand(r.profit), sub: "before fees" },
          { label: "Margin", value: `${r.margin}%`, sub: "of sales" },
        ]}
      />

      {r.missingCost.length > 0 && (
        <p className="mb-4 rounded-2xl bg-[#fff1d6] p-3 text-[13.5px] text-[#8a5300] dark:bg-[#fbbf72]/15 dark:text-[#fcd34d]">
          No cost price on {r.missingCost.slice(0, 3).join(", ")}
          {r.missingCost.length > 3 ? ` and ${r.missingCost.length - 3} more` : ""}, so their profit shows too high.{" "}
          <Link href={to("/products")} className="font-semibold underline">
            Add cost prices
          </Link>
        </p>
      )}

      <Card title="By product" flush>
        {r.rows.length === 0 ? (
          <Empty>No sales this month.</Empty>
        ) : (
          <>
            <ul className={`${listCls} md:hidden`}>
              {r.rows.map((p) => (
                <li key={p.code} className="flex min-h-[60px] items-center gap-3 px-4 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{p.name}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {p.qty} sold for {rand(p.sales)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[15px] font-semibold tabular-nums">{rand(p.profit)}</span>
                    <span className="block text-[13px] text-muted">profit</span>
                  </span>
                </li>
              ))}
            </ul>
            <table className="hidden w-full text-[14px] md:table">
              <thead>
                <tr className="text-left text-[12.5px] text-muted">
                  <th className="px-4 py-2 font-medium md:px-5">Product</th>
                  <th className="px-2 py-2 text-right font-medium">Sold</th>
                  <th className="px-2 py-2 text-right font-medium">Sales</th>
                  <th className="px-2 py-2 text-right font-medium">Cost</th>
                  <th className="px-4 py-2 text-right font-medium md:px-5">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {r.rows.map((p) => (
                  <tr key={p.code}>
                    <td className="px-4 py-2.5 md:px-5">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-[12.5px] text-muted">{p.code}</p>
                    </td>
                    <td className="px-2 text-right tabular-nums">{p.qty}</td>
                    <td className="px-2 text-right tabular-nums">{rand(p.sales)}</td>
                    <td className="px-2 text-right tabular-nums">{p.costKnown ? rand(p.cost) : "–"}</td>
                    <td className="px-4 text-right font-semibold tabular-nums md:px-5">{rand(p.profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </Card>
      <p className="mt-3 px-1 text-[12.5px] text-muted">
        Delivery fees are left out: they pay the courier. Profit here is before PayFast fees and running costs; see Payouts for fees. Amounts include VAT
        {settings.store.vatNumber ? "; the accountant file shows the VAT in each order" : ""}.
      </p>
    </Page>
  );
}

export default function Reports() {
  const { has } = usePlan();
  if (has("profit")) return <ReportsBody />;
  return (
    <Page title="Reports">
      <Locked feature="profit">See your profit by product and month, and download a sales file for your accountant.</Locked>
    </Page>
  );
}
