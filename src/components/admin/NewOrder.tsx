"use client";

import { lineTotal } from "@/lib/money";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { provinces } from "@/lib/order";
import { createOrder, orderTotals, rand, useAdmin } from "@/lib/admin/store";
import type { Order, OrderLine, PayMethod } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { Btn, Card, Field, inputCls, Modal, Page, Tabs, Thumb } from "./ui";

/**
 * Create an order by hand, like Shopify's "Create order": for sales that happen on WhatsApp,
 * over the phone or in person. Pick products, the customer and delivery or collection,
 * then mark it paid (cash, card machine, EFT received) or leave it waiting for an EFT.
 */

export type Pick = { code: string; name: string; price: number; image?: string; stock: number; track: boolean };
type Address = NonNullable<Order["address"]>;
const noAddress: Address = { street: "", suburb: "", city: "", province: "Gauteng", postal: "" };
const paidWith: PayMethod[] = ["Cash", "Card machine", "EFT (manual)", "SnapScan", "Capitec Pay"];

export default function NewOrder() {
  const s = useAdmin();
  const router = useRouter();
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [method, setMethod] = useState<Order["method"]>("collect");
  const [customer, setCustomer] = useState<Order["customer"] | null>(null);
  const [address, setAddress] = useState<Address>(noAddress);
  const [note, setNote] = useState("");
  const [paying, setPaying] = useState(false);
  const [code, setCode] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [gift, setGift] = useState("");
  const [giftOpen, setGiftOpen] = useState(false);
  const [usePoints, setUsePoints] = useState(false);

  const catalogue = useCatalogue();
  const stockOf = (code: string) => catalogue.find((c) => c.code === code);

  const price = orderTotals(s, { lines, method, code, customer: customer ?? { name: "", email: "", phone: "" }, giftCode: gift, points: usePoints ? Infinity : 0 });
  const { subtotal, total, due } = price;
  const canPoints = !!price.points && price.points.balance > 0;

  const add = (c: Pick) =>
    setLines((ls) => (ls.some((l) => l.code === c.code) ? ls.map((l) => (l.code === c.code ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { code: c.code, name: c.name, price: c.price, qty: 1, image: c.image }]));
  const setQty = (code: string, qty: number) => setLines((ls) => (qty <= 0 ? ls.filter((l) => l.code !== code) : ls.map((l) => (l.code === code ? { ...l, qty } : l))));

  const addressOk = method === "collect" || (address.street.trim() && address.city.trim() && address.postal.trim());
  const problems = [!lines.length && "Add at least one product", !customer && "Choose or add a customer", !addressOk && "Add the delivery address"].filter(Boolean) as string[];

  const place = (paid: boolean, payMethod: PayMethod) => {
    if (problems.length || !customer) return;
    const id = createOrder({ code: price.codeError ? undefined : code, lines, customer, method, address: method === "delivery" ? address : undefined, note, paid, payMethod, giftCode: price.card ? gift : undefined, points: usePoints ? Infinity : 0 });
    router.push(to(`/orders/view?id=${id}`));
  };

  const actions = (
    <>
      <Btn disabled={problems.length > 0} onClick={() => place(false, "EFT (manual)")}>
        Payment pending
      </Btn>
      <Btn variant="primary" disabled={problems.length > 0} onClick={() => (due <= 0 && price.card ? place(true, "Gift card") : setPaying(true))}>
        {due <= 0 && price.card ? "Place order" : "Mark as paid"}
      </Btn>
    </>
  );

  return (
    <Page
      back={{ href: to("/orders"), label: "Orders" }}
      title="Create order"
      sub="For sales on WhatsApp, over the phone or in person."
      phoneBar={actions}
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card title="Products">
            <ProductSearch catalogue={catalogue} onPick={add} />
            {lines.length > 0 && (
              <ul className="mt-3 divide-y divide-[var(--line)] border-t border-line">
                {lines.map((l) => {
                  const c = stockOf(l.code);
                  const short = c?.track && l.qty > c.stock;
                  return (
                    <li key={l.code} className="flex items-center gap-3 py-3">
                      <Thumb image={l.image} name={l.name} size={44} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium">{l.name}</p>
                        <p className="text-[12.5px] text-muted">
                          {rand(l.price)}
                          {short && <span className="text-[#b45309] dark:text-[#fcd34d]"> · only {Math.max(0, c.stock)} in stock</span>}
                        </p>
                      </div>
                      <Stepper value={l.qty} onChange={(q) => setQty(l.code, q)} label={l.name} />
                      <span className="hidden w-20 text-right text-[14px] font-medium tabular-nums sm:block">{rand(lineTotal(l.price, l.qty))}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card title="Payment">
            <dl className="space-y-1.5 text-[14px]">
              <Row k={`Subtotal (${lines.reduce((t, l) => t + l.qty, 0)} items)`} v={rand(subtotal)} />
              {price.discount > 0 && <Row k={price.discountTitle ?? "Discount"} v={`−${rand(price.discount)}`} />}
              <Row k={method === "collect" ? "Collection" : price.freeDelivery ? `Delivery (${price.freeDelivery.code})` : "Delivery"} v={price.shipping ? rand(price.shipping) : "Free"} />
              {price.pointsOff > 0 && <Row k={`${price.pointsUsed} loyalty points`} v={`−${rand(price.pointsOff)}`} />}
              <div className="!mt-3 border-t border-line pt-3">
                <Row k="Total" v={rand(total)} strong />
              </div>
              {price.gift > 0 && (
                <>
                  <Row k={`Gift card ${price.card?.code.slice(-4)}`} v={`−${rand(price.gift)}`} />
                  <Row k="Still to pay" v={rand(due)} strong />
                </>
              )}
            </dl>
            {canPoints && (
              <label className="mt-3 flex items-center gap-2 text-[14px]">
                <input type="checkbox" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} />
                Use {customer?.name.split(" ")[0]}&apos;s points ({price.points!.balance} points)
              </label>
            )}
            {codeOpen ? (
              <div className="mt-3">
                <div className="flex gap-2">
                  <input className={`${inputCls} font-mono uppercase`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code" aria-label="Discount code" autoFocus />
                  <Btn variant="ghost" onClick={() => (setCode(""), setCodeOpen(false))}>
                    Remove
                  </Btn>
                </div>
                {code.trim() && price.codeError && <p className="mt-1.5 text-[12.5px] text-[#b42318] dark:text-[#ffb4ab]">{price.codeError}</p>}
              </div>
            ) : (
              <button type="button" onClick={() => setCodeOpen(true)} className="mt-3 text-[14px] font-medium text-blue">
                Add a discount code
              </button>
            )}
            {giftOpen ? (
              <div className="mt-3">
                <div className="flex gap-2">
                  <input className={`${inputCls} font-mono uppercase`} value={gift} onChange={(e) => setGift(e.target.value)} placeholder="GIFT-XXXX-XXXX" aria-label="Gift card code" autoFocus />
                  <Btn variant="ghost" onClick={() => (setGift(""), setGiftOpen(false))}>
                    Remove
                  </Btn>
                </div>
                {gift.trim() && price.giftError && <p className="mt-1.5 text-[12.5px] text-[#b42318] dark:text-[#ffb4ab]">{price.giftError}</p>}
                {price.card && <p className="mt-1.5 text-[12.5px] text-muted">{rand(price.card.balance)} on this card.</p>}
              </div>
            ) : (
              <button type="button" onClick={() => setGiftOpen(true)} className="mt-2 block text-[14px] font-medium text-blue">
                Add a gift card
              </button>
            )}
            <p className="mt-2 text-[12.5px] text-muted">Automatic discounts apply by themselves. Prices include VAT.</p>
            <div className="mt-4 hidden justify-end gap-2 md:flex">{actions}</div>
            {problems.length > 0 && lines.length + (customer ? 1 : 0) > 0 && <p className="mt-3 text-[12.5px] text-muted md:text-right">{problems[0]}.</p>}
          </Card>
        </div>

        <div className="space-y-4">
          <CustomerCard customer={customer} onChange={(c, last) => (setCustomer(c), last && setAddress(last))} />

          <Card title="Delivery">
            <Tabs
              value={method}
              onChange={setMethod}
              items={[
                { v: "collect", label: "Collection" },
                { v: "delivery", label: "Delivery" },
              ]}
            />
            {method === "collect" ? (
              <p className="mt-3 text-[13px] text-muted">{s.settings.delivery.collectAddress ? `Collect from ${s.settings.delivery.collectAddress}.` : "The customer collects; mark it ready when it's packed."}</p>
            ) : (
              <div className="mt-3 space-y-3">
                <Field label="Street address">
                  <input className={inputCls} value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} autoComplete="off" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Suburb">
                    <input className={inputCls} value={address.suburb} onChange={(e) => setAddress({ ...address, suburb: e.target.value })} />
                  </Field>
                  <Field label="City">
                    <input className={inputCls} value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                  </Field>
                  <Field label="Province">
                    <select className={inputCls} value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })}>
                      {provinces.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Postal code">
                    <input className={inputCls} inputMode="numeric" value={address.postal} onChange={(e) => setAddress({ ...address, postal: e.target.value })} />
                  </Field>
                </div>
              </div>
            )}
          </Card>

          <Card title="Note">
            <textarea className={`${inputCls} h-20 py-2`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Paid on WhatsApp, collect Friday" />
          </Card>
        </div>
      </div>

      <Modal open={paying} onClose={() => setPaying(false)} title={`Mark ${rand(due)} as paid`}>
        <p className="mb-3 text-[14px] text-muted">How did the customer pay?</p>
        <div className="grid grid-cols-2 gap-2">
          {paidWith.map((m) => (
            <button key={m} type="button" onClick={() => (setPaying(false), place(true, m))} className="a-press h-14 rounded-2xl bg-black/[0.05] text-[15px] font-semibold hover:bg-black/[0.08] dark:bg-white/10">
              {m === "EFT (manual)" ? "EFT received" : m}
            </button>
          ))}
        </div>
      </Modal>
    </Page>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "text-[15px] font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{k}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  );
}

/** − 1 + */
export function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const btn = "grid h-9 w-9 place-items-center rounded-full text-[18px] leading-none text-ink active:bg-black/[0.08] md:h-8 md:w-8";
  return (
    <div className="flex items-center rounded-full bg-black/[0.05] dark:bg-white/10">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} aria-label={value === 1 ? `Remove ${label}` : `One less ${label}`}>
        {value === 1 ? (
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden>
            <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          "−"
        )}
      </button>
      <span className="w-6 text-center text-[14px] font-semibold tabular-nums">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} aria-label={`One more ${label}`}>
        +
      </button>
    </div>
  );
}

/** Search the shop's products; tap one to add it. */
export function ProductSearch({ catalogue, onPick }: { catalogue: Pick[]; onPick: (c: Pick) => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const hits = catalogue.filter((c) => `${c.name} ${c.code}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8);
  return (
    <div className="relative">
      <input
        className={inputCls}
        placeholder="Search products to add"
        value={q}
        onChange={(e) => (setQ(e.target.value), setOpen(true))}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-label="Search products to add"
      />
      {open && (
        <ul className="a-card admin-fade absolute inset-x-0 top-full z-20 mt-1.5 max-h-[320px] overflow-y-auto rounded-2xl p-1">
          {hits.length === 0 ? (
            <li className="px-3 py-3 text-[13.5px] text-muted">No active products match.</li>
          ) : (
            hits.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => (onPick(c), setQ(""), setOpen(false))}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-black/[0.04] active:bg-black/[0.07] dark:hover:bg-white/[0.06]"
                >
                  <Thumb image={c.image} name={c.name} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{c.name}</span>
                    <span className="block text-[12.5px] text-muted">{c.track ? (c.stock > 0 ? `${c.stock} in stock` : "Sold out") : "Stock not tracked"}</span>
                  </span>
                  <span className="text-[14px] font-medium tabular-nums">{rand(c.price)}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

/** Pick someone who has ordered before (their details and last address fill in), or add a new customer. */
function CustomerCard({ customer, onChange }: { customer: Order["customer"] | null; onChange: (c: Order["customer"] | null, lastAddress?: Address) => void }) {
  const { orders } = useAdmin();
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: "", email: "", phone: "" });

  const people = useMemo(() => {
    const m = new Map<string, { c: Order["customer"]; address?: Address; n: number }>();
    for (const o of orders) {
      const k = o.customer.email.toLowerCase();
      const had = m.get(k);
      if (had) had.n++;
      else m.set(k, { c: o.customer, address: o.address, n: 1 }); // orders are newest first, so the first is the latest
    }
    return [...m.values()];
  }, [orders]);
  const hits = q.trim() ? people.filter((p) => `${p.c.name} ${p.c.email} ${p.c.phone}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];

  if (customer)
    return (
      <Card title="Customer" action={<Btn variant="ghost" onClick={() => onChange(null)}>Change</Btn>}>
        <p className="text-[14px] font-semibold">{customer.name}</p>
        {customer.email && <p className="text-[13.5px] text-muted">{customer.email}</p>}
        {customer.phone && <p className="text-[13.5px] text-muted">{customer.phone}</p>}
      </Card>
    );

  const emailOk = !draft.email || /^\S+@\S+\.\S+$/.test(draft.email);
  return (
    <Card title="Customer">
      {adding ? (
        <div className="space-y-3">
          <Field label="Name">
            <input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} autoFocus />
          </Field>
          <Field label="Phone">
            <input className={inputCls} type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} placeholder="e.g. 082 123 4567" />
          </Field>
          <Field label="Email" hint={emailOk ? "For the order confirmation. Optional." : "Check the email address."}>
            <input className={inputCls} type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Btn>
            <Btn
              variant="primary"
              disabled={!draft.name.trim() || (!draft.phone.trim() && !draft.email.trim()) || !emailOk}
              onClick={() => onChange({ name: draft.name.trim(), email: draft.email.trim(), phone: draft.phone.trim() })}
            >
              Add customer
            </Btn>
          </div>
        </div>
      ) : (
        <>
          <input className={inputCls} placeholder="Search name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
          {hits.length > 0 && (
            <ul className="mt-2 -mx-1">
              {hits.map((p) => (
                <li key={p.c.email}>
                  <button
                    type="button"
                    onClick={() => onChange(p.c, p.address)}
                    className="flex w-full flex-col rounded-xl px-2 py-2 text-left hover:bg-black/[0.04] active:bg-black/[0.07] dark:hover:bg-white/[0.06]"
                  >
                    <span className="text-[14px] font-medium">{p.c.name}</span>
                    <span className="text-[12.5px] text-muted">
                      {p.c.email} · {p.n} order{p.n === 1 ? "" : "s"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {q.trim() && hits.length === 0 && <p className="mt-2 text-[13px] text-muted">No one by that name yet.</p>}
          <button type="button" onClick={() => (setAdding(true), setDraft({ name: q.includes("@") ? "" : q, email: q.includes("@") ? q : "", phone: "" }))} className="mt-3 flex items-center gap-2 text-[14px] font-semibold text-blue">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
            Add a new customer
          </button>
        </>
      )}
    </Card>
  );
}

/** Everything that can be sold: active products without variants, and each variant of the others. */
export function useCatalogue() {
  const { products } = useAdmin();
  return useMemo<Pick[]>(
    () =>
      products
        .filter((p) => p.status === "active")
        .flatMap((p) =>
          p.variants?.length
            ? p.variants.map((v) => ({ code: v.sku, name: `${p.name} – ${v.values.join(" / ")}`, price: v.price, image: v.image ?? p.image, stock: v.stock, track: p.trackStock !== false }))
            : [{ code: p.code, name: p.name, price: p.price, image: p.image, stock: p.stock, track: p.trackStock !== false }],
        ),
    [products],
  );
}
