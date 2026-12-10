"use client";

import { lineTotal, vatIncluded } from "@/lib/money";
import { rand } from "@/lib/admin/store";
import type { Order, Settings } from "@/lib/admin/types";

/** What gets printed: a packing slip for the parcel, or an invoice for the customer. */
export function Printable({
  o,
  kind,
  store,
}: {
  o: Order;
  kind: "slip" | "invoice";
  store: Settings["store"];
}) {
  const vat = store.vatNumber;
  return (
    <div className="hidden break-after-page bg-[#fff] p-10 text-[13px] text-black print:block">
      <div className="flex justify-between">
        <div>
          <p className="text-[22px] font-bold">{store.name}</p>
          <p>{store.email}</p>
          {vat && <p>VAT no. {vat}</p>}
        </div>
        <div className="text-right">
          <p className="text-[18px] font-semibold">
            {kind === "slip" ? "Packing slip" : vat ? "Tax invoice" : "Invoice"}
          </p>
          <p>Order #{o.id}</p>
          <p>{new Date(o.createdAt).toLocaleDateString("en-ZA")}</p>
        </div>
      </div>
      <div className="mt-8">
        <p className="font-semibold">
          {o.method === "collect" ? "Collection by" : "Ship to"}
        </p>
        <p>{o.customer.name}</p>
        {o.address && (
          <p>
            {o.address.street}, {o.address.city}, {o.address.province},{" "}
            {o.address.postal}
          </p>
        )}
        <p>{o.customer.phone}</p>
      </div>
      <table className="mt-8 w-full border-collapse">
        <thead>
          <tr className="border-b border-black text-left">
            <th className="py-2">Item</th>
            <th className="py-2">Code</th>
            <th className="py-2 text-right">Qty</th>
            {kind === "invoice" && <th className="py-2 text-right">Amount</th>}
          </tr>
        </thead>
        <tbody>
          {o.lines.map((l) => (
            <tr key={l.code} className="border-b border-black/20">
              <td className="py-2">{l.name}</td>
              <td className="py-2">{l.code}</td>
              <td className="py-2 text-right">{l.qty}</td>
              {kind === "invoice" && (
                <td className="py-2 text-right">{rand(lineTotal(l.price, l.qty))}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {kind === "invoice" && (
        <div className="ml-auto mt-4 w-64 space-y-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{rand(o.subtotal)}</span>
          </div>
          {o.discount > 0 && (
            <div className="flex justify-between">
              <span>Discount</span>
              <span>−{rand(o.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Delivery</span>
            <span>{rand(o.shipping)}</span>
          </div>
          <div className="flex justify-between border-t border-black pt-1 font-semibold">
            <span>Total</span>
            <span>{rand(o.total)}</span>
          </div>
          {vat && (
            <div className="flex justify-between text-black/70">
              <span>Includes VAT (15%)</span>
              <span>
                {rand(vatIncluded(o.total))}
              </span>
            </div>
          )}
        </div>
      )}
      <p className="mt-10 text-black/60">
        Thank you for shopping with {store.name}.
      </p>
    </div>
  );
}
