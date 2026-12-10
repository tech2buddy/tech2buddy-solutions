"use client";

import { paymentLabel } from "@/lib/admin/store";
import type { Checkout, CustomerInfo, Order } from "@/lib/admin/types";
import { longDate } from "@/lib/when";
import { cash, Fact, Lines, Sheet } from "./Paper";

/** What the store keeps about one customer, in words they can read. POPIA gives them the right to ask for it. */
export default function CustomerSheet({ c, info, checkouts }: { c: { name: string; email: string; phone: string; orders: Order[] }; info: CustomerInfo; checkouts: Checkout[] }) {
  const addresses = [...new Set(c.orders.flatMap((o) => (o.address ? [[o.address.street, o.address.suburb, o.address.city, o.address.province, o.address.postal].filter(Boolean).join(", ")] : [])))];
  const items = (lines: Order["lines"]) => lines.map((l) => `${l.qty} × ${l.name}`).join(", ");
  return (
    <Sheet title="Your information" number={longDate(new Date())}>
      <p className="mt-10 max-w-[130mm] text-[12.5px] leading-relaxed">This is the information we keep about you. If something is wrong, or you want it deleted, contact us with the details at the bottom of this page.</p>
      <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5">
        <Fact label="Name">{c.name}</Fact>
        <Fact label="Email">{c.email || "None"}</Fact>
        <Fact label="Phone">{c.phone || "None"}</Fact>
        <Fact label="Marketing emails">{info.marketing ? "Yes, you said we can send them" : "No"}</Fact>
        <Fact label={addresses.length === 1 ? "Address" : "Addresses"} className="col-span-2">
          {addresses.length ? addresses.map((a) => <p key={a}>{a}</p>) : "None"}
        </Fact>
        {info.note && (
          <Fact label="Our note about you" className="col-span-2">
            {info.note}
          </Fact>
        )}
        {info.tags.length > 0 && (
          <Fact label="How we group you" className="col-span-2">
            {info.tags.join(", ")}
          </Fact>
        )}
      </div>
      <Lines
        cells={[{ label: "Order", width: "18mm" }, { label: "Date", width: "36mm" }, { label: "Items" }, { label: "Payment", width: "30mm" }, { label: "Total", right: true, width: "28mm" }]}
        rows={c.orders.map((o) => ({ key: o.id, cells: [`#${o.id}`, longDate(o.createdAt), o.note ? `${items(o.lines)}. Note: ${o.note}` : items(o.lines), paymentLabel[o.payment], cash(o.total)] }))}
      />
      {checkouts.length > 0 && (
        <Lines
          cells={[{ label: "Checkouts you started but didn't pay", width: "70mm" }, { label: "Items" }]}
          rows={checkouts.map((x) => ({ key: x.id, cells: [longDate(x.at), items(x.lines)] }))}
        />
      )}
    </Sheet>
  );
}
