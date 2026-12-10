"use client";

import type { profitReport } from "@/lib/admin/reports";
import { longDate } from "@/lib/when";
import { cash, Item, Lines, Sheet } from "./Paper";

/** A month's sales and profit on the store's letterhead, for a partner, a bank or the accountant. */
export default function ReportSheet({ r, month }: { r: ReturnType<typeof profitReport>; month: string }) {
  const figures = [
    ["Sales", cash(r.sales), r.refunds ? `after ${cash(r.refunds)} refunds` : `${r.orders} order${r.orders === 1 ? "" : "s"}`],
    ["Cost of items", cash(r.cost), "at today's cost prices"],
    ["Gross profit", cash(r.profit), "before fees"],
    ["Margin", `${r.margin.toLocaleString("en-ZA")}%`, "of sales"],
  ];
  return (
    <Sheet title="Sales report" number={month}>
      <div className="mt-10 grid grid-cols-4 rounded-[6px] bg-[var(--p-soft)] py-5">
        {figures.map(([label, value, sub], i) => (
          <div key={label} className={`px-5 ${i ? "border-l border-black/10" : ""}`}>
            <p className="text-[10.5px] text-[#6b6b73]">{label}</p>
            <p className="mt-1.5 whitespace-nowrap text-[18px] font-bold leading-none tracking-[-0.03em] tabular-nums">{value}</p>
            <p className="mt-1.5 text-[10px] text-[#6b6b73]">{sub}</p>
          </div>
        ))}
      </div>
      {r.rows.length ? (
        <Lines
          cells={[{ label: "Product" }, { label: "Sold", right: true, width: "15mm" }, { label: "Sales", right: true, width: "30mm" }, { label: "Cost", right: true, width: "30mm" }, { label: "Profit", right: true, width: "30mm" }]}
          rows={r.rows.map((p) => ({
            key: p.code,
            cells: [<Item key="i" name={p.name} code={p.code} />, p.qty, cash(p.sales), p.costKnown ? cash(p.cost) : "–", <span key="p" className="font-semibold">{cash(p.profit)}</span>],
          }))}
          foot={[r.refunds ? `Total, after ${cash(r.refunds)} refunds` : "Total", r.rows.reduce((t, p) => t + p.qty, 0), cash(r.sales), cash(r.cost), cash(r.profit)]}
        />
      ) : (
        <p className="mt-9 text-[12.5px]">No sales this month.</p>
      )}
      <div className="mt-8 break-inside-avoid space-y-1 text-[10.5px] leading-relaxed text-[#6b6b73]">
        {r.missingCost.length > 0 && <p>No cost price on {r.missingCost.join(", ")}, so their profit shows too high.</p>}
        <p>Amounts include VAT where it applies. Delivery fees are left out. Profit is before payment fees and running costs.</p>
        <p>Made on {longDate(new Date())}.</p>
      </div>
    </Sheet>
  );
}
