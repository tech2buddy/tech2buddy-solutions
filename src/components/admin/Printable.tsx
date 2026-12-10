"use client";

import { lineTotal, sum, vatIncluded } from "@/lib/money";
import { getState } from "@/lib/admin/store";
import type { Order } from "@/lib/admin/types";
import { longDate } from "@/lib/when";
import { cash, Fact, Item, Lines, Sheet } from "./Paper";

export type Doc = "slip" | "invoice";
export const docName = (kind: Doc, o: Order) => `${kind === "slip" ? "packing slip" : o.payment === "pending" ? "pro-forma invoice" : "invoice"} ${o.id}`;

/** What gets printed for an order: a packing slip for the parcel, or an invoice for the customer. */
export const Printable = ({ o, kind }: { o: Order; kind: Doc }) => (kind === "slip" ? <Slip o={o} /> : <Invoice o={o} />);

const Person = ({ o }: { o: Order }) => (
  <>
    <p className="font-semibold">{o.customer.name}</p>
    {o.address && (
      <>
        <p>{[o.address.street, o.address.suburb].filter(Boolean).join(", ")}</p>
        <p>{[o.address.city, o.address.province, o.address.postal].filter(Boolean).join(", ")}</p>
      </>
    )}
  </>
);

function Invoice({ o }: { o: Order }) {
  const { store, offline } = getState().settings;
  const vat = store.vatNumber ? vatIncluded(o.total) : undefined;
  const gift = o.giftCard?.amount ?? 0;
  const off = o.status === "cancelled" || o.payment === "voided";
  const due = off ? 0 : o.payment === "pending" ? sum([o.total, -gift]) : Math.max(0, o.owing ?? 0);
  const paid = off ? "Cancelled" : due > 0 ? "Not paid yet" : o.refunded >= o.total && o.total > 0 ? "Refunded" : "Paid in full";
  const bank = due > 0 && offline?.eft ? offline.bank : undefined;
  const line = (label: string, value: string) => (
    <div className="flex justify-between gap-6 py-1">
      <span className="text-[#6b6b73]">{label}</span>
      <span>{value}</span>
    </div>
  );
  return (
    <Sheet title={o.payment === "pending" ? "Pro-forma invoice" : vat !== undefined ? "Tax invoice" : "Invoice"} number={`#${o.id}`}>
      <div className="mt-10 grid grid-cols-[1.5fr_1fr_1fr] gap-6">
        <Fact label="Billed to">
          <Person o={o} />
          <p className="text-[#6b6b73]">{o.customer.email}</p>
          <p className="text-[#6b6b73]">{o.customer.phone}</p>
        </Fact>
        <Fact label="Date">{longDate(o.createdAt)}</Fact>
        <Fact label="Payment">
          <p className="font-semibold">{paid}</p>
          {!off && <p className="text-[#6b6b73]">{o.payMethod === "EFT (manual)" ? "Bank transfer" : o.payMethod}</p>}
        </Fact>
      </div>

      <Lines
        cells={[{ label: "Item" }, { label: "Qty", right: true, width: "14mm" }, { label: "Price", right: true, width: "28mm" }, { label: "Amount", right: true, width: "32mm" }]}
        rows={o.lines.map((l) => ({ key: l.code, cells: [<Item key="i" name={l.name} code={l.code} />, l.qty, cash(l.price), <span key="a" className="font-semibold">{cash(lineTotal(l.price, l.qty))}</span>] }))}
      />

      <div className="mt-5 flex break-inside-avoid items-start justify-between gap-10">
        <div className="max-w-[75mm] pt-1 text-[11.5px] leading-relaxed">
          {bank && (
            <>
              <p className="font-semibold">Pay by bank transfer</p>
              <p className="text-[#6b6b73]">
                {bank.holder}
                <br />
                {bank.bank}, account {bank.account}
                <br />
                Branch code {bank.branch}
                <br />
                Use {o.id} as the reference
              </p>
            </>
          )}
        </div>
        <div className="w-[78mm] text-[12px] tabular-nums">
          {line("Subtotal", cash(o.subtotal))}
          {o.discount > 0 && line(o.discountCode ? `Discount (${o.discountCode})` : "Discount", `−${cash(o.discount)}`)}
          {line(o.method === "collect" ? "Collection" : "Delivery", o.shipping ? cash(o.shipping) : "Free")}
          {vat !== undefined && line("Total before VAT", cash(sum([o.total, -vat])))}
          {vat !== undefined && line("VAT (15%)", cash(vat))}
          <div className="my-2 flex items-baseline justify-between gap-6 rounded-[6px] bg-[var(--p-brand)] px-4 py-3 text-[var(--p-on)]">
            <span className="font-semibold">Total</span>
            <span className="text-[19px] font-bold tracking-[-0.02em]">{cash(o.total)}</span>
          </div>
          {gift > 0 && line("Paid with gift card", `−${cash(gift)}`)}
          {o.refunded > 0 && line("Refunded", `−${cash(o.refunded)}`)}
          {due > 0 && (
            <div className="flex justify-between gap-6 py-1 font-semibold">
              <span>Still to pay</span>
              <span>{cash(due)}</span>
            </div>
          )}
        </div>
      </div>
      <p className="mt-10 text-[12.5px] font-semibold">Thank you for shopping with {store.name}.</p>
    </Sheet>
  );
}

/** Goes in the parcel, so it has no prices: the order might be a gift. */
function Slip({ o }: { o: Order }) {
  const { store } = getState().settings;
  const items = o.lines.reduce((t, l) => t + l.qty, 0);
  return (
    <Sheet title="Packing slip" number={`Order #${o.id}`}>
      <div className="mt-10 grid grid-cols-[1.5fr_1fr_1fr] gap-6">
        <div className="rounded-[6px] bg-[var(--p-soft)] px-5 py-4">
          <p className="text-[10.5px] text-[#6b6b73]">{o.method === "collect" ? "Collected by" : "Deliver to"}</p>
          <div className="mt-1 text-[14px] leading-[1.5]">
            <Person o={o} />
            <p>{o.customer.phone}</p>
          </div>
        </div>
        <Fact label="Order date" className="pt-4">
          {longDate(o.createdAt)}
        </Fact>
        <Fact label={o.method === "collect" ? "Collection" : "Delivery"} className="pt-4">
          {o.tracking ? (
            <>
              <p>{o.tracking.carrier}</p>
              <p className="text-[#6b6b73]">{o.tracking.number}</p>
            </>
          ) : o.method === "collect" ? (
            "Collect from us"
          ) : (
            "By courier"
          )}
        </Fact>
      </div>

      <Lines
        cells={[{ label: "Packed", width: "16mm" }, { label: "Item" }, { label: "Qty", right: true, width: "18mm" }]}
        rows={o.lines.map((l) => ({
          key: l.code,
          cells: [
            <span key="t" className="block h-[5mm] w-[5mm] rounded-[3px] border-[1.5px] border-[#111114]" />,
            <span key="i" className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {l.image && <img src={l.image} alt="" className="h-[11mm] w-[11mm] shrink-0 rounded-[4px] bg-[#f4f4f6] object-contain" />}
              <span>
                <Item name={l.name} code={l.code} />
              </span>
            </span>,
            <span key="q" className="text-[16px] font-bold">
              {l.qty}
            </span>,
          ],
        }))}
        foot={["", `${items} item${items === 1 ? "" : "s"} in this parcel`, ""]}
      />
      <div className="mt-9 break-inside-avoid text-[12.5px] leading-relaxed">
        <p className="font-semibold">Thank you for your order, {o.customer.name.split(" ")[0]}.</p>
        <p className="text-[#6b6b73]">
          Something missing or not right? {store.email ? `Write to ${store.email}` : "Let us know"} with your order number, {o.id}.
        </p>
      </div>
    </Sheet>
  );
}
