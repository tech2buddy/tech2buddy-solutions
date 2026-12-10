"use client";

import { Printable } from "./Printable";
import { clampMoney, lineTotal, linesTotal, parseRand, share, sum } from "@/lib/money";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  dateTime,
  notify,
  orderActions,
  rand,
  refundable,
  useRole,
  useAdmin,
} from "@/lib/admin/store";
import type { Order } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { editable, EditItems, OwingBanner, ReturnsCard, returnable, StartReturn } from "./OrderExtras";
import Link from "next/link";
import {
  ActionSheet,
  Btn,
  Card,
  Field,
  FulfilPill,
  inputCls,
  Menu,
  Modal,
  Page,
  PaymentPill,
  Thumb,
} from "./ui";

const carriers = [
  "The Courier Guy",
  "Pargo",
  "PostNet",
  "Aramex",
  "Own delivery",
];

export default function OrderView() {
  const { orders, settings } = useAdmin();
  const id = useSearchParams().get("id");
  const o = orders.find((x) => x.id === id);
  const [dialog, setDialog] = useState<"" | "ship" | "refund" | "refund-return" | "cancel" | "edit" | "return">("");
  const [print, setPrint] = useState<"" | "slip" | "invoice">("");
  const { can: may } = useRole(); // packers can pack and print, not refund or change orders

  if (!o)
    return (
      <Page
        title="Order not found"
        back={{ href: to("/orders"), label: "Orders" }}
      >
        <Card>That order doesn&apos;t exist in the demo data.</Card>
      </Page>
    );

  const at = orders.indexOf(o);
  const newer = orders[at - 1]?.id;
  const older = orders[at + 1]?.id;
  const items = o.lines.reduce((s, l) => s + l.qty, 0);
  const canRefund = may("refunds") ? refundable(o) : 0;
  const open = o.status === "open";
  const doPrint = (kind: "slip" | "invoice") => {
    setPrint(kind);
    setTimeout(() => window.print(), 50);
  };

  // the next step for the parcel, depending on delivery or collection
  let next: React.ReactNode = null;
  if (open && o.payment === "paid") {
    if (o.method === "delivery" && o.fulfilment === "unfulfilled")
      next = (
        <Btn variant="primary" onClick={() => setDialog("ship")}>
          Ship items
        </Btn>
      );
    if (o.method === "delivery" && o.fulfilment === "shipped")
      next = (
        <Btn variant="primary" onClick={() => orderActions.delivered(o.id)}>
          Mark as delivered
        </Btn>
      );
    if (o.method === "collect" && o.fulfilment === "unfulfilled")
      next = (
        <Btn variant="primary" onClick={() => orderActions.ready(o.id)}>
          Ready for collection
        </Btn>
      );
    if (o.method === "collect" && o.fulfilment === "ready")
      next = (
        <Btn variant="primary" onClick={() => orderActions.collected(o.id)}>
          Mark as collected
        </Btn>
      );
  }

  return (
    <>
      <div className="print:hidden">
        <Page
          back={{ href: to("/orders"), label: "Orders" }}
          title={
            <span className="flex flex-wrap items-center gap-2">
              #{o.id}
              <PaymentPill o={o} />
              <FulfilPill o={o} />
              {o.status === "archived" && (
                <span className="text-[13px] font-medium text-muted">
                  Archived
                </span>
              )}
            </span>
          }
          short={`Order #${o.id}`}
          phoneAction={
            <ActionSheet
              items={[
                ...(canRefund > 0 &&
                o.payment !== "pending" &&
                o.payment !== "voided"
                  ? [{ label: "Refund", onClick: () => setDialog("refund") }]
                  : []),
                ...(may("editOrders") && editable(o) ? [{ label: "Edit items", onClick: () => setDialog("edit") }] : []),
                ...(may("editOrders") && returnable(o) ? [{ label: "Start a return", onClick: () => setDialog("return") }] : []),
                { label: "Print packing slip", onClick: () => doPrint("slip") },
                {
                  label:
                    o.payment === "pending"
                      ? "Print pro-forma invoice"
                      : "Print invoice",
                  onClick: () => doPrint("invoice"),
                },
                ...(open
                  ? [
                      {
                        label: "Archive",
                        onClick: () => orderActions.archive(o.id, true),
                      },
                    ]
                  : []),
                ...(o.status === "archived"
                  ? [
                      {
                        label: "Unarchive",
                        onClick: () => orderActions.archive(o.id, false),
                      },
                    ]
                  : []),
                ...(open && o.fulfilment === "unfulfilled" && may("refunds")
                  ? [
                      {
                        label: "Cancel order",
                        onClick: () => setDialog("cancel"),
                        danger: true,
                      },
                    ]
                  : []),
              ]}
            />
          }
          phoneBar={
            next ??
            (open && o.payment === "pending" && may("refunds") ? (
              <Btn
                variant="primary"
                onClick={() => orderActions.markPaid(o.id)}
              >
                Mark as paid
              </Btn>
            ) : undefined)
          }
          sub={`${dateTime(o.createdAt)} · ${o.method === "collect" ? "Collection" : "Delivery"} · ${o.payMethod}`}
          actions={
            <>
              {may("editOrders") && returnable(o) && <Btn onClick={() => setDialog("return")}>Return</Btn>}
              {canRefund > 0 &&
                o.payment !== "pending" &&
                o.payment !== "voided" && (
                  <Btn onClick={() => setDialog("refund")}>Refund</Btn>
                )}
              <Menu
                label="Print"
                items={[
                  { label: "Packing slip", onClick: () => doPrint("slip") },
                  {
                    label:
                      o.payment === "pending" ? "Pro-forma invoice" : "Invoice",
                    onClick: () => doPrint("invoice"),
                  },
                ]}
              />
              <span className="flex">
                <StepLink
                  id={newer}
                  label="Newer order"
                  d="m10 3.5-4.5 4.5 4.5 4.5"
                  first
                />
                <StepLink
                  id={older}
                  label="Older order"
                  d="m6 3.5 4.5 4.5L6 12.5"
                />
              </span>
            </>
          }
        >
          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              <Card
                title={
                  <span className="flex items-center gap-2">
                    <FulfilPill o={o} /> {items} item{items === 1 ? "" : "s"}
                  </span>
                }
                action={
                  may("editOrders") && editable(o) && (
                    <Btn variant="ghost" onClick={() => setDialog("edit")}>
                      Edit
                    </Btn>
                  )
                }
              >
                <ul className="divide-y divide-[var(--line)]">
                  {o.lines.map((l) => (
                    <li key={l.code} className="flex items-center gap-3 py-2.5">
                      <Thumb image={l.image} name={l.name} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium">
                          {l.name}
                        </p>
                        <p className="text-[12.5px] text-muted">
                          {l.code}
                          <span className="md:hidden">
                            {" "}
                            · {rand(l.price)} × {l.qty}
                          </span>
                        </p>
                      </div>
                      <span className="hidden text-[13.5px] text-muted md:inline">
                        {rand(l.price)} × {l.qty}
                      </span>
                      <span className="w-20 text-right text-[14px] font-medium">
                        {rand(lineTotal(l.price, l.qty))}
                      </span>
                    </li>
                  ))}
                </ul>
                {o.tracking && (
                  <p className="mt-3 rounded-xl bg-surface px-3 py-2 text-[13px]">
                    {o.tracking.carrier}
                    {o.tracking.number && (
                      <>
                        {" "}
                        · tracking{" "}
                        <span className="font-mono">{o.tracking.number}</span>
                      </>
                    )}
                  </p>
                )}
                {next && (
                  <div className="mt-4 hidden justify-end md:flex">{next}</div>
                )}
                {open && o.payment === "pending" && (
                  <p className="mt-3 text-[13px] text-muted">
                    Pack this order once the payment is in.
                  </p>
                )}
              </Card>

              <ReturnsCard o={o} onRefund={may("refunds") ? () => setDialog("refund-return") : undefined} />

              <Card
                title={
                  <span className="flex items-center gap-2">
                    <PaymentPill o={o} /> Payment
                  </span>
                }
              >
                <dl className="space-y-1.5 text-[14px]">
                  <Row
                    k={`Subtotal (${items} item${items === 1 ? "" : "s"})`}
                    v={rand(o.subtotal)}
                  />
                  {sum([o.discount, -(o.points?.value ?? 0)]) > 0 && (
                    <Row
                      k={`Discount${o.discountCode ? ` (${o.discountCode})` : ""}`}
                      v={`−${rand(sum([o.discount, -(o.points?.value ?? 0)]))}`}
                    />
                  )}
                  {o.points && <Row k={`${o.points.used} loyalty points`} v={`−${rand(o.points.value)}`} />}
                  <Row
                    k={o.method === "collect" ? "Collection" : "Delivery"}
                    v={o.shipping ? rand(o.shipping) : "Free"}
                  />
                  <Row k="Total" v={rand(o.total)} strong />
                  {o.giftCard && <Row k={`Gift card ${o.giftCard.code}`} v={`−${rand(o.giftCard.amount)}`} />}
                  {o.refunded > 0 && (
                    <Row k="Refunded" v={`−${rand(o.refunded)}`} />
                  )}
                  <div className="!mt-3 border-t border-line pt-3">
                    <Row
                      k={
                        o.payment === "pending"
                          ? "Still to be paid"
                          : "Paid by customer"
                      }
                      v={rand(
                        o.payment === "pending"
                          ? sum([o.total, -(o.giftCard?.amount ?? 0)])
                          : sum([o.total, -o.refunded, -(o.owing ?? 0), -(o.giftCard?.amount ?? 0)]),
                      )}
                      strong
                    />
                  </div>
                </dl>
                <p className="mt-3 text-[12.5px] text-muted">
                  {o.payMethod}
                  {o.pfPaymentId && <> · PayFast payment {o.pfPaymentId}</>}
                </p>
                {open && o.payment === "pending" && may("refunds") && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fff1d6] p-3 text-[13px] text-[#8a5300] dark:bg-[#fbbf72]/15 dark:text-[#fcd34d]">
                    Check your bank for an EFT of {rand(o.total)} with reference
                    #{o.id}.
                    <Btn
                      variant="primary"
                      onClick={() => orderActions.markPaid(o.id)}
                    >
                      Mark as paid
                    </Btn>
                  </div>
                )}
                {may("refunds") && <OwingBanner o={o} />}
              </Card>

              <Timeline o={o} />
            </div>

            <div className="space-y-4">
              <Card title="Customer">
                <p className="text-[14px] font-medium">{o.customer.name}</p>
                <a
                  href={`mailto:${o.customer.email}`}
                  className="mt-1 block truncate text-[13.5px] text-blue"
                >
                  {o.customer.email}
                </a>
                <p className="mt-0.5 text-[13.5px]">{o.customer.phone}</p>
                <a
                  href={`https://wa.me/27${o.customer.phone.replace(/\D/g, "").replace(/^0/, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-[13px] font-medium text-ink/70 hover:text-ink"
                >
                  Message on WhatsApp ↗
                </a>
              </Card>
              <Card
                title={
                  o.method === "collect" ? "Collection" : "Delivery address"
                }
              >
                {o.address ? (
                  <p className="text-[14px] leading-relaxed">
                    {o.customer.name}
                    <br />
                    {o.address.street}
                    <br />
                    {o.address.city}, {o.address.postal}
                    <br />
                    {o.address.province}
                  </p>
                ) : (
                  <p className="text-[14px] text-muted">
                    Customer collects
                    {settings.delivery.collectAddress
                      ? ` at ${settings.delivery.collectAddress}`
                      : ""}
                    .
                  </p>
                )}
              </Card>
              <NoteCard o={o} />
              <TagsCard o={o} />
              {open && (
                <div className="hidden flex-wrap gap-2 md:flex">
                  <Btn onClick={() => orderActions.archive(o.id, true)}>
                    Archive
                  </Btn>
                  {o.fulfilment === "unfulfilled" && may("refunds") && (
                    <Btn variant="danger" onClick={() => setDialog("cancel")}>
                      Cancel order
                    </Btn>
                  )}
                </div>
              )}
              {o.status === "archived" && (
                <Btn
                  className="hidden md:inline-flex"
                  onClick={() => orderActions.archive(o.id, false)}
                >
                  Unarchive
                </Btn>
              )}
            </div>
          </div>
        </Page>
      </div>

      <ShipDialog
        o={o}
        open={dialog === "ship"}
        onClose={() => setDialog("")}
      />
      {dialog === "edit" && <EditItems o={o} onClose={() => setDialog("")} />}
      {dialog === "return" && <StartReturn o={o} onClose={() => setDialog("")} />}
      <RefundDialog
        key={dialog === "refund-return" ? "after-return" : "refund"}
        restockDefault={dialog !== "refund-return"}
        prefill={dialog === "refund-return" ? Object.fromEntries((o.returns?.find((r) => r.status === "received")?.lines ?? []).map((l) => [l.code, l.qty])) : undefined}
        o={o}
        open={dialog === "refund" || dialog === "refund-return"}
        onClose={() => setDialog("")}
        max={canRefund}
      />
      <CancelDialog
        o={o}
        open={dialog === "cancel"}
        onClose={() => setDialog("")}
      />
      {print && <Printable o={o} kind={print} store={settings.store} />}
    </>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div
      className={`flex justify-between gap-4 ${strong ? "font-semibold" : ""}`}
    >
      <dt className={strong ? "" : "text-muted"}>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function Timeline({ o }: { o: Order }) {
  const [text, setText] = useState("");
  return (
    <Card title="Timeline">
      <form
        className="mb-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          orderActions.comment(o.id, text.trim());
          setText("");
          notify("Comment posted");
        }}
      >
        <input
          className={inputCls}
          placeholder="Leave a comment for the team…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Comment"
        />
        <Btn type="submit" variant="primary" disabled={!text.trim()}>
          Post
        </Btn>
      </form>
      <ol className="relative space-y-3 border-l border-line pl-4">
        {o.timeline.map((t, i) => (
          <li key={i} className="relative">
            <span
              className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ${t.comment ? "bg-blue" : "bg-black/25 dark:bg-white/40"}`}
            />
            <p
              className={`text-[14px] ${t.comment ? "rounded-xl bg-surface px-3 py-2" : ""}`}
            >
              {t.text}
            </p>
            <p className="mt-0.5 text-[12px] text-muted">
              {dateTime(t.at)}
              {t.by && ` · ${t.by}`}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function NoteCard({ o }: { o: Order }) {
  const [edit, setEdit] = useState(false);
  const [note, setNote] = useState(o.note);
  return (
    <Card
      title="Notes"
      action={
        !edit && (
          <button
            type="button"
            className="text-[13px] font-medium text-blue"
            onClick={() => (setNote(o.note), setEdit(true))}
          >
            Edit
          </button>
        )
      }
    >
      {edit ? (
        <>
          <textarea
            className={`${inputCls} h-24 py-2`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label="Order note"
          />
          <div className="mt-2 flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setEdit(false)}>
              Cancel
            </Btn>
            <Btn
              variant="primary"
              onClick={() => (
                orderActions.setNote(o.id, note.trim()),
                setEdit(false),
                notify("Note saved")
              )}
            >
              Save
            </Btn>
          </div>
        </>
      ) : (
        <p className="text-[14px] text-muted">{o.note || "No notes."}</p>
      )}
    </Card>
  );
}

function TagsCard({ o }: { o: Order }) {
  const [tag, setTag] = useState("");
  return (
    <Card title="Tags">
      <div className="flex flex-wrap gap-1.5">
        {o.tags.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() =>
              orderActions.setTags(
                o.id,
                o.tags.filter((x) => x !== t),
              )
            }
            className="inline-flex h-7 items-center gap-1 rounded-lg bg-surface px-2.5 text-[13px]"
            aria-label={`Remove tag ${t}`}
          >
            {t} <span className="text-muted">✕</span>
          </button>
        ))}
      </div>
      <form
        className="mt-2"
        onSubmit={(e) => {
          e.preventDefault();
          const t = tag.trim().toLowerCase();
          if (t && !o.tags.includes(t))
            orderActions.setTags(o.id, [...o.tags, t]);
          setTag("");
        }}
      >
        <input
          className={inputCls}
          placeholder="Add a tag, press Enter"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          aria-label="Add tag"
        />
      </form>
    </Card>
  );
}

function ShipDialog({
  o,
  open,
  onClose,
}: {
  o: Order;
  open: boolean;
  onClose: () => void;
}) {
  const [carrier, setCarrier] = useState(carriers[0]);
  const [number, setNumber] = useState("");
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Ship order #${o.id}`}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            onClick={() => (
              orderActions.ship(o.id, carrier, number.trim()),
              onClose()
            )}
          >
            Ship and email customer
          </Btn>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Courier">
          <select
            className={inputCls}
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
          >
            {carriers.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field
          label="Tracking number"
          hint="The customer gets an email with this number."
        >
          <input
            className={inputCls}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="e.g. TCG123456"
          />
        </Field>
      </div>
    </Modal>
  );
}

function RefundDialog({
  o,
  open,
  onClose,
  max,
  restockDefault = true,
  prefill,
}: {
  o: Order;
  open: boolean;
  onClose: () => void;
  max: number;
  restockDefault?: boolean;
  prefill?: Record<string, number>;
}) {
  const [qty, setQty] = useState<Record<string, number>>(prefill ?? {});
  const [ship, setShip] = useState(false);
  const [restock, setRestock] = useState(restockDefault); // off after a return: the items were already restocked when they arrived
  const [reason, setReason] = useState("");
  const [custom, setCustom] = useState<string | null>(null);

  const items = linesTotal(o.lines.map((l) => ({ price: l.price, qty: Math.min(qty[l.code] || 0, l.qty) })));
  // the items' share of any discount comes off too: R100 of a R1 000 order with R100 off refunds R90
  const afterDiscount = o.subtotal ? share(items, o.subtotal - o.discount, o.subtotal) : items;
  const suggested = clampMoney(sum([afterDiscount, ship ? o.shipping : 0]), max);
  const typed = custom !== null ? parseRand(custom) : suggested;
  const amount = typed ?? 0;
  const ok = typed !== undefined && amount > 0 && amount <= max;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Refund order #${o.id}`}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            disabled={!ok}
            onClick={() => {
              orderActions.refund(
                o.id,
                amount,
                reason.trim(),
                restock
                  ? Object.fromEntries(
                      Object.entries(qty).filter(([, n]) => n > 0),
                    )
                  : {},
              );
              setQty({});
              setCustom(null);
              onClose();
            }}
          >
            Refund {rand(amount)}
          </Btn>
        </>
      }
    >
      <ul className="space-y-2">
        {o.lines.map((l) => (
          <li key={l.code} className="flex items-center gap-3">
            <Thumb image={l.image} name={l.name} size={36} />
            <span className="min-w-0 flex-1 truncate text-[14px]">
              {l.name}
            </span>
            <select
              className={`${inputCls} w-20`}
              value={qty[l.code] || 0}
              onChange={(e) => (
                setQty((q) => ({ ...q, [l.code]: Number(e.target.value) })),
                setCustom(null)
              )}
              aria-label={`How many ${l.name} to refund`}
            >
              {Array.from({ length: l.qty + 1 }, (_, n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-2 text-[14px]">
        {o.shipping > 0 && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={ship}
              onChange={(e) => (setShip(e.target.checked), setCustom(null))}
            />{" "}
            Refund delivery ({rand(o.shipping)})
          </label>
        )}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={restock}
            onChange={(e) => setRestock(e.target.checked)}
          />{" "}
          Put returned items back in stock
        </label>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Amount" hint={`Up to ${rand(max)} can be refunded`}>
          <input
            className={inputCls}
            inputMode="decimal"
            value={custom ?? (suggested % 1 ? suggested.toFixed(2) : String(suggested))}
            aria-invalid={custom !== null && !ok ? true : undefined}
            onChange={(e) => setCustom(e.target.value)}
          />
        </Field>
        <Field label="Reason (staff only)">
          <input
            className={inputCls}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Faulty item"
          />
        </Field>
      </div>
      <p className="mt-3 text-[12.5px] text-muted">
        Goes back to the customer&apos;s {o.payMethod} through PayFast and
        can&apos;t be undone.
        {o.payMethod === "Instant EFT" &&
          " Instant EFT refunds need the customer's bank details."}{" "}
        Demo: no money moves.
      </p>
    </Modal>
  );
}

function CancelDialog({
  o,
  open,
  onClose,
}: {
  o: Order;
  open: boolean;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("Customer changed their mind");
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Cancel order #${o.id}?`}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Keep order
          </Btn>
          <Btn
            variant="danger"
            onClick={() => (orderActions.cancel(o.id, reason), onClose())}
          >
            Cancel order
          </Btn>
        </>
      }
    >
      <Field label="Reason">
        <select
          className={inputCls}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        >
          {[
            "Customer changed their mind",
            "Payment never arrived",
            "Out of stock",
            "Suspected fraud",
            "Other",
          ].map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </Field>
      {o.payment === "paid" && (
        <p className="mt-3 text-[13px] text-muted">
          This order is paid: refund it as well so the customer gets their money
          back.
        </p>
      )}
    </Modal>
  );
}

/** Step to the order before or after this one without going back to the list. */
function StepLink({
  id,
  label,
  d,
  first,
}: {
  id?: string;
  label: string;
  d: string;
  first?: boolean;
}) {
  const cls = `grid h-10 w-10 place-items-center bg-white text-ink shadow-[0_0_0_1px_var(--line)] transition md:h-9 md:w-9 ${first ? "rounded-l-xl" : "-ml-px rounded-r-xl"}`;
  const icon = (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
  return id ? (
    <Link
      href={to(`/orders/view?id=${id}`)}
      aria-label={`${label} #${id}`}
      title={`${label} #${id}`}
      className={`${cls} hover:bg-surface`}
    >
      {icon}
    </Link>
  ) : (
    <span className={`${cls} opacity-35`} aria-hidden>
      {icon}
    </span>
  );
}
