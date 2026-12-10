"use client";

import { Locked, usePlan } from "./Plan";
import { lineTotal } from "@/lib/money";
import Link from "next/link";
import { useState } from "react";
import { ago, checkoutTotal, deleteCheckout, fillIn, rand, remindCheckout, useAdmin } from "@/lib/admin/store";
import type { Checkout } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { Btn, Card, Empty, Modal, Page, Thumb } from "./ui";
import { useMore } from "./views";

/**
 * Shopify's "Abandoned checkouts": people who filled in their details at checkout but didn't pay.
 * A reminder email only goes to people who ticked "send me offers" (POPIA consent for marketing).
 */
function AbandonedBody() {
  const { checkouts, emails } = useAdmin();
  const [open, setOpen] = useState<Checkout | null>(null);
  const waiting = checkouts.filter((c) => !c.recovered);
  const value = waiting.reduce((t, c) => t + checkoutTotal(c), 0);
  const { shown, more } = useMore(checkouts, 12);
  const recovered = checkouts.filter((c) => c.recovered);

  return (
    <Page back={{ href: to("/orders"), label: "Orders" }} title="Abandoned checkouts" sub={`${waiting.length} not paid · ${rand(value)} left behind · ${recovered.length} came back and paid`}>
      <Card flush>
        {checkouts.length === 0 ? (
          <Empty>No abandoned checkouts. When someone fills in checkout but doesn&apos;t pay, they show here.</Empty>
        ) : (
          <>
            <ul className="divide-y divide-[var(--line)]">
              {shown.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setOpen(c)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-black/[0.025] md:px-5">
                    <span className="flex -space-x-3">
                      {c.lines.slice(0, 2).map((l) => (
                        <span key={l.code} className="rounded-[10px] ring-2 ring-white dark:ring-[#1c1c1e]">
                          <Thumb image={l.image} name={l.name} size={36} />
                        </span>
                      ))}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium">{c.customer.name}</span>
                      <span className="block truncate text-[12.5px] text-muted">
                        {ago(c.at)} · {c.lines.map((l) => l.name).join(", ")}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[12.5px] text-muted">
                      <span className="block text-[14px] font-medium text-ink">{rand(checkoutTotal(c))}</span>
                      {c.recovered ? `Paid · #${c.recovered}` : c.remindedAt ? "Reminded" : c.marketing ? "Can remind" : "No consent"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {more}
          </>
        )}
      </Card>

      {open && (
        <Modal
          open
          onClose={() => setOpen(null)}
          title={`${open.customer.name}'s checkout`}
          footer={
            <>
              <Btn variant="danger" className="mr-auto" onClick={() => (deleteCheckout(open.id), setOpen(null))}>
                Remove
              </Btn>
              {!open.recovered && (
                <Btn variant="primary" disabled={!open.marketing || !!open.remindedAt} onClick={() => (remindCheckout(open.id), setOpen(null))}>
                  {open.remindedAt ? "Reminder sent" : "Send reminder email"}
                </Btn>
              )}
            </>
          }
        >
          <ul className="divide-y divide-[var(--line)]">
            {open.lines.map((l) => (
              <li key={l.code} className="flex items-center gap-3 py-2.5">
                <Thumb image={l.image} name={l.name} size={40} />
                <span className="min-w-0 flex-1 truncate text-[14px] font-medium">
                  {l.qty} × {l.name}
                </span>
                <span className="text-[14px] tabular-nums">{rand(lineTotal(l.price, l.qty))}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13.5px]">
            {open.customer.email} · {open.customer.phone}
            <br />
            <span className="text-muted">Left {ago(open.at)}</span>
          </p>
          {open.recovered ? (
            <p className="mt-3 rounded-xl bg-surface px-3 py-2.5 text-[13.5px]">
              They came back and paid:{" "}
              <Link className="font-medium text-blue" href={to(`/orders/view?id=${open.recovered}`)}>
                order #{open.recovered}
              </Link>
            </p>
          ) : open.marketing ? (
            <div className="mt-3 rounded-xl bg-surface px-3 py-2.5 text-[13px]">
              <p className="font-semibold">{fillIn(emails.abandoned.subject, { name: open.customer.name.split(" ")[0] })}</p>
              <p className="mt-1 whitespace-pre-line text-muted">{fillIn(emails.abandoned.body, { name: open.customer.name.split(" ")[0] })}</p>
              <p className="mt-2 text-[12px] text-muted">Change the wording under Settings → Customer emails.</p>
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-surface px-3 py-2.5 text-[13px] text-muted">They didn&apos;t tick &ldquo;send me offers&rdquo;, so POPIA doesn&apos;t allow a reminder email.</p>
          )}
        </Modal>
      )}
    </Page>
  );
}

export default function Abandoned() {
  const { has } = usePlan();
  if (has("abandoned")) return <AbandonedBody />;
  return (
    <Page title="Abandoned checkouts" back={{ href: to("/orders"), label: "Orders" }}>
      <Locked feature="abandoned">See who filled in checkout but didn&apos;t pay, and send them a reminder. Part of Grow, from R149 a month.</Locked>
    </Page>
  );
}
