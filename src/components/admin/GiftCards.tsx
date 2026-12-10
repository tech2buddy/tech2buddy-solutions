"use client";

import Link from "next/link";
import { useState } from "react";
import { createGiftCard, dateTime, notify, rand, setGiftCardActive, useAdmin } from "@/lib/admin/store";
import type { GiftCard } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { BarIcon, Btn, Card, Empty, Field, inputCls, Modal, NumberInput, Page, plus, Switch } from "./ui";
import { useMore } from "./views";
import { Locked, usePlan } from "./Plan";

const status = (c: GiftCard) => (!c.active ? "Off" : c.expiresAt && new Date(c.expiresAt).getTime() < Date.now() ? "Expired" : c.balance <= 0 ? "Used up" : "Active");

/** `sell` is off after moving down from Pro: cards already sold still work, so they stay visible, but no new ones. */
function GiftCardsBody({ sell }: { sell: boolean }) {
  const { giftCards } = useAdmin();
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [made, setMade] = useState<GiftCard | null>(null);
  const card = giftCards.find((c) => c.id === open);
  const { shown, more } = useMore(giftCards, 12);
  const out = giftCards.filter((c) => status(c) === "Active").reduce((t, c) => t + c.balance, 0);

  return (
    <Page
      title="Gift cards"
      back={{ href: to("/discounts"), label: "Discounts" }}
      sub={giftCards.length ? `${rand(out)} still to be spent on active cards.` : "Sell or give a code with money on it. It pays for orders until it runs out."}
      phoneAction={sell && <BarIcon label="Create gift card" d={plus} onClick={() => setCreating(true)} />}
      actions={
        sell && (
          <Btn variant="primary" onClick={() => setCreating(true)}>
            Create gift card
          </Btn>
        )
      }
    >
      {!sell && (
        <div className="mb-3 md:mb-4">
          <Locked feature="giftCards">Cards you already sold still work until they run out. You need Pro to create new ones.</Locked>
        </div>
      )}
      <Card flush>
        {giftCards.length === 0 ? (
          <Empty>No gift cards yet.</Empty>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {shown.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setOpen(c.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-black/[0.03] md:px-5 dark:hover:bg-white/[0.04]">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[14px] font-semibold">{c.code}</p>
                    <p className="truncate text-[12.5px] text-muted">
                      {status(c)}
                      {c.to ? ` · for ${c.to}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[15px] font-semibold tabular-nums">{rand(c.balance)}</p>
                    <p className="text-[12.5px] text-muted tabular-nums">of {rand(c.initial)}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
        {more}
      </Card>
      <p className="mt-3 px-1 text-[12.5px] text-muted">
        Use a gift card on an order from{" "}
        <Link href={to("/orders/new")} className="font-medium text-blue">
          Create order
        </Link>
        . Gift cards on the online shop arrive with the database.
      </p>

      {creating && <CreateCard onClose={() => setCreating(false)} onMade={(c) => (setCreating(false), setMade(c))} />}

      <Modal
        open={!!made}
        onClose={() => setMade(null)}
        title="Gift card created"
        footer={
          <Btn variant="primary" onClick={() => setMade(null)}>
            Done
          </Btn>
        }
      >
        {made && (
          <div className="text-center">
            <p className="text-[13px] text-muted">Give this code to {made.to || "the customer"}</p>
            <p className="mt-2 select-all font-mono text-[26px] font-semibold tracking-wide">{made.code}</p>
            <p className="mt-1 text-[15px]">{rand(made.initial)}</p>
            <Btn className="mt-4" onClick={() => navigator.clipboard?.writeText(made.code).then(() => notify("Code copied"))}>
              Copy code
            </Btn>
          </div>
        )}
      </Modal>

      <Modal open={!!card} onClose={() => setOpen(null)} title={card?.code ?? ""}>
        {card && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-black/[0.04] p-3 dark:bg-white/[0.06]">
                <p className="text-[12.5px] text-muted">Left on the card</p>
                <p className="text-[24px] font-semibold tabular-nums">{rand(card.balance)}</p>
              </div>
              <div className="rounded-2xl bg-black/[0.04] p-3 dark:bg-white/[0.06]">
                <p className="text-[12.5px] text-muted">Started with</p>
                <p className="text-[24px] font-semibold tabular-nums">{rand(card.initial)}</p>
              </div>
            </div>
            <p className="text-[13.5px] text-muted">
              Created {dateTime(card.createdAt)}
              {card.to ? ` for ${card.to}` : ""}
              {card.expiresAt ? ` · expires ${new Date(card.expiresAt).toLocaleDateString("en-ZA")}` : " · never expires"}
              {card.note ? ` · ${card.note}` : ""}
            </p>
            <Switch checked={card.active} onChange={(v) => setGiftCardActive(card.id, v)} label="Card can be used" hint="Switch off a lost or stolen card. The money stays on it." />
            <div>
              <p className="mb-1.5 text-[13.5px] font-semibold">Used on</p>
              {card.uses.length === 0 ? (
                <p className="text-[13.5px] text-muted">Not used yet.</p>
              ) : (
                <ul className="divide-y divide-[var(--line)] text-[14px]">
                  {card.uses.map((u) => (
                    <li key={u.at + u.orderId} className="flex justify-between py-2">
                      <Link href={to(`/orders/view?id=${u.orderId}`)} className="font-medium text-blue">
                        #{u.orderId}
                      </Link>
                      <span className="tabular-nums">−{rand(u.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </Page>
  );
}

function CreateCard({ onClose, onMade }: { onClose: () => void; onMade: (c: GiftCard) => void }) {
  const [amount, setAmount] = useState<number | undefined>(250);
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [expires, setExpires] = useState("");
  // the Consumer Protection Act: gift cards must last at least 3 years
  const [minDate] = useState(() => new Date(Date.now() + 3 * 365 * 86_400_000).toISOString().slice(0, 10));
  const ok = !!amount && amount > 0 && amount <= 10_000 && (!expires || expires >= minDate);
  return (
    <Modal
      open
      onClose={onClose}
      title="Create gift card"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            disabled={!ok}
            onClick={() => onMade(createGiftCard({ amount: amount!, to: to.trim() || undefined, note: note.trim(), expiresAt: expires ? new Date(expires).toISOString() : undefined }))}
          >
            Create
          </Btn>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Amount (R)" hint="Up to R10 000.">
          <NumberInput value={amount} onChange={setAmount} autoFocus />
        </Field>
        <div className="flex flex-wrap gap-2">
          {[100, 250, 500, 1000].map((n) => (
            <Btn key={n} variant={amount === n ? "primary" : "secondary"} onClick={() => setAmount(n)}>
              {rand(n)}
            </Btn>
          ))}
        </div>
        <Field label="For (optional)">
          <input className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} placeholder="e.g. Lerato Sithole" />
        </Field>
        <Field label="Expires (optional)" hint="By law a gift card must last at least 3 years. Leave empty for no expiry.">
          <input type="date" className={inputCls} value={expires} min={minDate} onChange={(e) => setExpires(e.target.value)} />
        </Field>
        <Field label="Note (staff only)">
          <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Paid cash, birthday present" />
        </Field>
      </div>
    </Modal>
  );
}

export default function GiftCards() {
  const { has } = usePlan();
  const { giftCards } = useAdmin();
  if (has("giftCards") || giftCards.length) return <GiftCardsBody sell={has("giftCards")} />;
  return (
    <Page title="Gift cards" back={{ href: to("/discounts"), label: "Discounts" }}>
      <Locked feature="giftCards">Sell gift cards customers can spend in your store.</Locked>
    </Page>
  );
}
