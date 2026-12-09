"use client";

import { useState } from "react";
import { fillIn, rand, saveEmail, saveSettings, simulateOnlineOrder, useAdmin } from "@/lib/admin/store";
import { defaultEmails } from "@/lib/admin/extras";
import type { EmailKind, EmailTemplate } from "@/lib/admin/types";
import { Btn, Card, Chevron, Field, inputCls, Modal, Switch } from "./ui";

const kinds: { k: EmailKind; label: string; when: string }[] = [
  { k: "confirmation", label: "Order confirmation", when: "When an order is paid" },
  { k: "shipped", label: "Shipped", when: "When you ship with tracking" },
  { k: "ready", label: "Ready for collection", when: "When you mark it ready" },
  { k: "refund", label: "Refund", when: "When you refund" },
  { k: "abandoned", label: "Cart reminder", when: "When you remind an abandoned checkout" },
  { k: "staff", label: "New order (to staff)", when: "To the store email, for each order" },
];

/** Shopify's Notifications: the wording of each email, with a preview filled in with an example order. */
export function EmailsCard() {
  const { emails, settings } = useAdmin();
  const [open, setOpen] = useState<EmailKind | null>(null);
  return (
    <Card title="Customer emails">
      <span id="emails" className="block -translate-y-24" aria-hidden />
      <ul className="-mx-1 divide-y divide-[var(--line)]">
        {kinds.map((x) => (
          <li key={x.k}>
            <button type="button" onClick={() => setOpen(x.k)} className="flex w-full items-center gap-3 rounded-lg px-1 py-2.5 text-left hover:bg-black/[0.025]">
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium">{x.label}</span>
                <span className="block truncate text-[12.5px] text-muted">{x.when}</span>
              </span>
              <Chevron />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12.5px] text-muted">Emails start sending once an email service is connected. Order emails need no consent; marketing ones do.</p>
      {open && <EmailEditor kind={open} t={emails[open]} store={settings.store.name} collect={settings.delivery.collectAddress} onClose={() => setOpen(null)} />}
    </Card>
  );
}

function EmailEditor({ kind, t: start, store, collect, onClose }: { kind: EmailKind; t: EmailTemplate; store: string; collect: string; onClose: () => void }) {
  const [t, setT] = useState(start);
  const sample = { name: "Thabo", order: "1042", total: rand(649), amount: rand(299), carrier: "The Courier Guy", tracking: "TCG123456", collect: collect || "our pick-up point" };
  return (
    <Modal
      open
      onClose={onClose}
      title={kinds.find((x) => x.k === kind)!.label}
      footer={
        <>
          <Btn variant="ghost" className="mr-auto" onClick={() => setT(defaultEmails[kind])}>
            Reset wording
          </Btn>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn variant="primary" disabled={!t.subject.trim() || !t.body.trim()} onClick={() => (saveEmail(kind, t), onClose())}>
            Save
          </Btn>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Subject">
          <input className={inputCls} value={t.subject} onChange={(e) => setT({ ...t, subject: e.target.value })} />
        </Field>
        <Field label="Message" hint="Blanks fill in by themselves: {{name}}, {{order}}, {{total}}, {{amount}}, {{carrier}}, {{tracking}}, {{collect}}.">
          <textarea className={`${inputCls} h-28 py-2 leading-relaxed`} value={t.body} onChange={(e) => setT({ ...t, body: e.target.value })} />
        </Field>
        <div className="rounded-2xl bg-surface p-4">
          <p className="text-[12px] font-semibold text-muted">Preview</p>
          <p className="mt-2 text-[14px] font-semibold">{fillIn(t.subject, sample)}</p>
          <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed">{fillIn(t.body, sample)}</p>
          {kind !== "staff" && <p className="mt-3 border-t border-line pt-2 text-[12px] text-muted">{store} · The order summary is added below the message.</p>}
        </div>
      </div>
    </Modal>
  );
}

/** Sound and email when an order comes in, and a test order to try them. */
export function AlertsCard() {
  const { settings } = useAdmin();
  const alerts = settings.alerts ?? { sound: true, email: true };
  const set = (x: Partial<typeof alerts>) => saveSettings({ ...settings, alerts: { ...alerts, ...x } }, "new-order alerts");
  return (
    <Card title="New-order alerts" action={<Btn onClick={simulateOnlineOrder}>Send a test order</Btn>}>
      <Switch checked={alerts.sound} onChange={(sound) => set({ sound })} label="Play a sound" hint="While the admin is open in a tab. The tab's title also shows the count." />
      <div className="border-t border-line">
        <Switch checked={alerts.email} onChange={(email) => set({ email })} label="Email the store" hint={`To ${settings.store.email || "the store email"}, once email is connected.`} />
      </div>
    </Card>
  );
}
