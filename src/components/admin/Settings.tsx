"use client";

import Link from "next/link";
import { useState } from "react";
import { roleSummary } from "@/lib/admin/roles";
import { ago, saveSettings, setViewAs, useAdmin } from "@/lib/admin/store";
import type { Settings as S } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { AlertsCard, EmailsCard } from "./Emails";
import { LoyaltyCard, OfflinePaymentsCard } from "./Rewards";
import { Btn, Card, Chevron, Field, inputCls, NumberInput, Page, Pill, ScrollArea } from "./ui";

export default function Settings() {
  const { settings, staff, activity } = useAdmin();
  return (
    <Page title="Settings">
      <div className="space-y-4">
        <Payments s={settings} />
        <Delivery s={settings} />
        <OfflinePaymentsCard />
        <LoyaltyCard />
        <AlertsCard />
        <EmailsCard />
        <StoreDetails s={settings} />
        <Card
          title="Staff"
          action={
            <Btn disabled title="Comes with the database">
              Invite staff
            </Btn>
          }
        >
          <ul className="divide-y divide-[var(--line)]">
            {staff.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center gap-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium">{p.name}</p>
                  <p className="truncate text-[12.5px] text-muted">{p.email}</p>
                </div>
                <Pill>{p.role}</Pill>
                {p.twoFA ? (
                  <Pill tone="green">2-step on</Pill>
                ) : (
                  <Pill tone="amber">2-step off</Pill>
                )}
                <span className="w-24 text-right text-[12.5px] text-muted">
                  {ago(p.lastActive)}
                </span>
              </li>
            ))}
          </ul>
          <ul className="mt-3 space-y-1 rounded-xl bg-surface p-3 text-[12.5px] text-muted">
            {(["Owner", "Manager", "Packer"] as const).map((r) => (
              <li key={r}>
                <span className="font-semibold text-ink">{r}:</span> {roleSummary[r]}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[13px] text-muted">See the admin as a</span>
            <Btn onClick={() => setViewAs("Manager")}>Manager</Btn>
            <Btn onClick={() => setViewAs("Packer")}>Packer</Btn>
          </div>
          <p className="mt-2 text-[12.5px] text-muted">
            Logins with 2-step verification (an authenticator app) arrive with
            the database. Everyone will need it on.
          </p>
        </Card>
        <Card title="Activity log">
          <ScrollArea max={340} className="-mr-2 pr-2">
            <ul className="space-y-2.5">
              {activity.slice(0, 60).map((a, i) => (
                <li key={i} className="flex gap-3 text-[13.5px]">
                  <span className="w-20 shrink-0 text-[12.5px] text-muted">
                    {ago(a.at)}
                  </span>
                  <span>
                    {a.text} <span className="text-muted">· {a.who}</span>
                  </span>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </Card>
      </div>
    </Page>
  );
}

function Payments({ s }: { s: S }) {
  const pf = s.payfast;
  const [mode, setMode] = useState(pf.mode);
  const [merchantId, setMerchantId] = useState(pf.merchantId);
  const [key, setKey] = useState("");
  const [pass, setPass] = useState("");
  const [test, setTest] = useState<"" | "ok" | "missing">("");
  const connected = !!pf.merchantId && pf.keySet;

  const save = () => {
    saveSettings(
      {
        ...s,
        payfast: {
          ...pf,
          mode,
          merchantId: merchantId.trim(),
          keySet: pf.keySet || !!key.trim(),
          passphraseSet: pf.passphraseSet || !!pass.trim(),
        },
      },
      "PayFast settings",
    );
    setKey("");
    setPass("");
  };

  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          PayFast payments
          {mode === "test" ? (
            <Pill tone="amber">Test mode</Pill>
          ) : connected ? (
            <Pill tone="green">Live</Pill>
          ) : (
            <Pill tone="red">Not connected</Pill>
          )}
        </span>
      }
    >
      <p className="mb-4 text-[13.5px] text-muted">
        Card, Instant EFT, Apple Pay, Capitec Pay and SnapScan, all through
        PayFast. Find these details in your PayFast dashboard under Settings →
        Integration.
      </p>
      <div
        className="mb-4 inline-flex rounded-xl bg-surface p-1"
        role="radiogroup"
        aria-label="PayFast mode"
      >
        {(["test", "live"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            onClick={() => setMode(m)}
            className={`h-8 rounded-lg px-4 text-[13px] font-semibold ${mode === m ? "bg-white shadow-sm dark:!bg-[#3a3a3c]" : "text-ink/60"}`}
          >
            {m === "test" ? "Test (sandbox)" : "Live payments"}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Merchant ID">
          <input
            className={inputCls}
            value={merchantId}
            onChange={(e) => setMerchantId(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 10000100"
            inputMode="numeric"
          />
        </Field>
        <Field
          label="Merchant key"
          hint={
            pf.keySet
              ? "Saved. Type to replace it."
              : "Never shown again once saved."
          }
        >
          <input
            className={inputCls}
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder={pf.keySet ? "••••••••" : ""}
            autoComplete="off"
          />
        </Field>
        <Field
          label="Passphrase"
          hint={
            pf.passphraseSet
              ? "Saved. Type to replace it."
              : "The one you set in PayFast."
          }
        >
          <input
            className={inputCls}
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder={pf.passphraseSet ? "••••••••" : ""}
            autoComplete="off"
          />
        </Field>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Btn variant="primary" onClick={save}>
          Save
        </Btn>
        <Btn
          onClick={() =>
            setTest(merchantId && (pf.keySet || key) ? "ok" : "missing")
          }
        >
          Test connection
        </Btn>
        {test === "ok" && (
          <span className="text-[13px] text-[#0b6b3a] dark:text-[#6ee7b7]">
            Looks right. (Demo: the real check pings PayFast.)
          </span>
        )}
        {test === "missing" && (
          <span className="text-[13px] text-[#b42318] dark:text-[#ffb4ab]">
            Add the merchant ID and key first.
          </span>
        )}
      </div>
      <div className="mt-4 grid gap-2 rounded-xl bg-surface p-3 text-[13px] sm:grid-cols-2">
        <p>
          <span className="text-muted">Payment notifications:</span>{" "}
          {pf.lastNotification
            ? `last received ${ago(pf.lastNotification)}`
            : "none yet"}
        </p>
        <p>
          <span className="text-muted">Notify URL:</span>{" "}
          <span className="font-mono text-[12px]">/api/payfast/notify</span>
        </p>
      </div>
      <p className="mt-3 text-[12px] text-muted">
        Demo: nothing is sent anywhere. When it goes live, the key and
        passphrase are kept as server secrets in Vercel and never reach the
        browser. Orders are only marked paid after PayFast confirms the payment.
      </p>
    </Card>
  );
}

function Delivery({ s }: { s: S }) {
  const [d, setD] = useState(s.delivery);
  // free delivery over an amount is an automatic discount, managed on the Discounts page
  const freeRule = useAdmin().discounts.find((x) => x.auto && x.kind === "free_shipping" && x.active);
  const changed = JSON.stringify(d) !== JSON.stringify(s.delivery);
  return (
    <Card title="Delivery and collection">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Delivery fee (R)">
          <NumberInput value={d.fee} onChange={(v) => setD({ ...d, fee: v ?? 0 })} />
        </Field>
        <Field label="Free delivery">
          <Link href={to("/discounts")} className="flex h-11 items-center gap-1 text-[14px] font-medium text-blue md:h-10">
            {freeRule ? freeRule.code : "Not set up"}
            <Chevron className="!ml-1" />
          </Link>
        </Field>
        <Field label="Delivery time">
          <input
            className={inputCls}
            value={d.eta}
            onChange={(e) => setD({ ...d, eta: e.target.value })}
          />
        </Field>
        <Field
          label="Collection address"
          className="sm:col-span-3"
          hint="Sent to customers when their order is ready."
        >
          <input
            className={inputCls}
            value={d.collectAddress}
            onChange={(e) => setD({ ...d, collectAddress: e.target.value })}
            placeholder="e.g. Shop 4, Campus Square, Auckland Park"
          />
        </Field>
      </div>
      <div className="mt-4">
        <Btn
          variant="primary"
          disabled={!changed}
          onClick={() =>
            saveSettings({ ...s, delivery: d }, "delivery settings")
          }
        >
          Save
        </Btn>
      </div>
    </Card>
  );
}

function StoreDetails({ s }: { s: S }) {
  const [st, setSt] = useState(s.store);
  const changed = JSON.stringify(st) !== JSON.stringify(s.store);
  return (
    <Card title="Store details">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Store name">
          <input
            className={inputCls}
            value={st.name}
            onChange={(e) => setSt({ ...st, name: e.target.value })}
          />
        </Field>
        <Field label="Email for order notifications">
          <input
            className={inputCls}
            type="email"
            value={st.email}
            onChange={(e) => setSt({ ...st, email: e.target.value })}
          />
        </Field>
        <Field label="Phone">
          <input
            className={inputCls}
            value={st.phone}
            onChange={(e) => setSt({ ...st, phone: e.target.value })}
          />
        </Field>
        <Field
          label="VAT number"
          hint="Only once VAT-registered: invoices then become tax invoices."
        >
          <input
            className={inputCls}
            value={st.vatNumber}
            onChange={(e) => setSt({ ...st, vatNumber: e.target.value })}
          />
        </Field>
        <Field
          label="Business address"
          className="sm:col-span-2"
          hint="Shown on invoices. The ECT Act asks online shops to show it."
        >
          <input
            className={inputCls}
            value={st.address}
            onChange={(e) => setSt({ ...st, address: e.target.value })}
          />
        </Field>
      </div>
      <div className="mt-4">
        <Btn
          variant="primary"
          disabled={!changed}
          onClick={() => saveSettings({ ...s, store: st }, "store details")}
        >
          Save
        </Btn>
      </div>
    </Card>
  );
}
