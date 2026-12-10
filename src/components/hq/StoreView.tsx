"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ActionSheet, BarChart, Btn, Card, Empty, Field, inputCls, Menu, Modal, Page } from "@/components/admin/ui";
import { planOf, plans, type PlanId } from "@/lib/admin/plans";
import { starterOf } from "@/lib/admin/starters";
import { cutOf, mayTrustUs, ordersOf, salesOf, standing, stepNames, worries } from "@/lib/hq/figures";
import { addNote, askAccess, endAccess, planPaid, planReminder, reopen, sellerSaysYes, setPlan, setStatus, useHq, useHqRole } from "@/lib/hq/store";
import { rand } from "@/lib/money";
import { ago, dateTime } from "@/lib/when";
import type { LeftWhy } from "@/lib/hq/types";
import { planLine } from "./planLine";
import { areaCls, Figures, Line, StandingPill, useNow, useView, Views } from "./parts";
import { FreeMonths, StoreChecks, WriteTo } from "./StoreExtras";

type Ask = "" | "pause" | "close" | "plan" | "access" | "write" | "free";
const whys: LeftWhy[] = ["Too expensive", "Stopped selling", "Went to another platform", "Missing something they need", "We closed it"];

export default function StoreView() {
  const id = useSearchParams().get("id");
  const { stores, audit, tickets, cases } = useHq();
  const { allowed } = useHqRole();
  const opened = useNow();
  const [ask, setAsk] = useState<Ask>("");
  const [text, setText] = useState("");
  const [plan, pickPlan] = useState<PlanId>("start");
  const [view, setView] = useView(["shop", "messages", "history"]);
  const [note, setNote] = useState("");
  const [left, setLeft] = useState<LeftWhy>(whys[0]);
  const s = stores.find((x) => x.id === id);
  const back = { href: "/hq/stores", label: "Stores" };
  if (!s)
    return (
      <Page title="Store not found" back={back}>
        <Card>
          <Empty>This store isn&apos;t on the list any more.</Empty>
        </Card>
      </Page>
    );

  const p = planOf(s.plan);
  const sales = salesOf(s);
  const may = mayTrustUs(s, opened) && allowed("support");
  const show = (a: Ask) => {
    setText("");
    pickPlan(s.plan);
    setAsk(a);
  };
  const shut = () => setAsk("");
  const off = s.status === "paused" || s.status === "closed";
  const extra = [
    ...(allowed("support") ? [{ label: "Write to the owner", onClick: () => show("write") }] : []),
    ...(allowed("money") && p.monthly > 0 ? [{ label: "Give free months", onClick: () => show("free") }] : []),
  ];
  const actions: { label: string; onClick: () => void; danger?: boolean }[] = !allowed("manage")
    ? extra
    : [
        ...extra,
        { label: "Change plan", onClick: () => show("plan") },
        off ? { label: "Reopen store", onClick: () => void reopen(s) } : { label: "Pause store", onClick: () => show("pause"), danger: true },
        ...(s.status === "closed" ? [] : [{ label: "Close store", onClick: () => show("close"), danger: true }]),
      ];
  const mine = tickets.filter((t) => t.storeId === s.id);
  const about = cases.filter((c) => c.storeId === s.id);
  const worry = worries(s, cases);
  const log = audit.filter((a) => a.storeId === s.id).slice(0, 8);

  return (
    <Page
      title={s.name}
      back={back}
      sub={
        <>
          {starterOf(s.trade).name} · joined {ago(s.createdAt)}{" "}
          <span className="ml-1.5 md:hidden">
            <StandingPill is={standing(s, opened)} />
          </span>
        </>
      }
      actions={
        <>
          <StandingPill is={standing(s, opened)} />
          {actions.length > 0 && <Menu label="Manage" items={actions} />}
        </>
      }
      phoneAction={<ActionSheet items={actions} />}
    >
      {off && s.pausedWhy && <p className="mb-4 rounded-2xl bg-[#fdecec] px-4 py-3 text-[14px] text-[#b42318] dark:bg-[#ff8a80]/15 dark:text-[#ffb4ab]">Shoppers can&apos;t order. Reason: {s.pausedWhy}</p>}
      {worry.length > 0 && !off && <p className="mb-4 rounded-2xl bg-[#fff1d6] px-4 py-3 text-[14px] text-[#8a5300] dark:bg-[#fbbf72]/15 dark:text-[#fcd34d]">Keep an eye on this store: {worry.join(", ")}.</p>}
      <Figures
        items={[
          { label: "Sales, 30 days", value: rand(sales), sub: `${ordersOf(s)} orders` },
          ...(allowed("money") ? [{ label: "Our percentage", value: rand(cutOf(s)), sub: `${p.feePct}% of sales` }] : []),
          { label: "Plan", value: p.name, sub: s.freeMonths ? `free for ${s.freeMonths} more month${s.freeMonths === 1 ? "" : "s"}` : p.monthly ? `${rand(p.monthly)} a month` : "Free" },
          { label: "Products", value: s.products, sub: p.products ? `of ${p.products} on ${p.name}` : "No limit" },
        ]}
      />

      <Views
        value={view}
        onChange={setView}
        items={[
          { v: "shop", label: "Overview" },
          ...(allowed("support") || allowed("safety") ? [{ v: "messages" as const, label: "Messages", n: mine.filter((t) => t.state === "new").length + about.filter((c) => c.state !== "done").length }] : []),
          { v: "history", label: "History" },
        ]}
      >
        {view === "shop" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-[1.5fr_1fr]">
            <div className="min-w-0 space-y-3 md:space-y-4">
              {s.status === "setup" && (
                <Card title="Getting ready to sell">
                  <ul className="space-y-2.5">
                    {(Object.keys(stepNames) as (keyof typeof stepNames)[]).map((k) => (
                      <li key={k} className="flex items-center justify-between text-[14px]">
                        <span className={s.steps[k] ? "text-muted" : "font-medium"}>{stepNames[k]}</span>
                        <span className={s.steps[k] ? "text-[#0b6b3a] dark:text-[#6ee7b7]" : "text-muted"}>{s.steps[k] ? "Done" : "Not yet"}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
              {s.status === "setup" && allowed("safety") && <StoreChecks s={s} />}
              {sales > 0 && (
                <Card>
                  <BarChart
                    label="Last 30 days"
                    format={rand}
                    height={120}
                    data={s.sales.map((v, i) => ({
                      key: String(i),
                      value: v,
                      label: i === 29 ? "Today" : new Date(opened - (29 - i) * 86_400_000).toLocaleDateString("en-ZA", { day: "numeric", month: "short" }),
                      detail: `${s.orders[i]} orders`,
                    }))}
                  />
                </Card>
              )}
              {s.recent.length > 0 && (
                <Card title="Latest orders" flush>
                  <ul className="divide-y divide-[var(--line)]">
                    {s.recent.map((o) => (
                      <li key={o.id} className="flex items-center gap-3 px-4 py-3 text-[14px] md:px-5">
                        <span className="min-w-0 flex-1">
                          <span className="font-semibold">#{o.id}</span>
                          <span className="block truncate text-[13px] text-muted">{may ? `${o.shopper} · ${o.phone}` : dateTime(o.at)}</span>
                        </span>
                        <span className="text-muted">{o.state}</span>
                        <span className="w-20 text-right font-medium tabular-nums">{rand(o.total)}</span>
                      </li>
                    ))}
                  </ul>
                  {allowed("support") && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] md:px-5">
                      {may ? (
                        <>
                          <span className="text-muted">Shopper details are showing until {dateTime(s.access!.until!)}.</span>
                          <Btn onClick={() => endAccess(s)}>Stop now</Btn>
                        </>
                      ) : s.access?.state === "asked" ? (
                        <>
                          <span className="text-muted">Waiting for {s.owner.name} to say yes.</span>
                          <Btn onClick={() => sellerSaysYes(s)}>Demo: owner says yes</Btn>
                        </>
                      ) : (
                        <>
                          <span className="text-muted">Shopper details are hidden.</span>
                          <Btn onClick={() => show("access")}>Ask to see them</Btn>
                        </>
                      )}
                    </div>
                  )}
                </Card>
              )}
            </div>
            <div className="min-w-0 space-y-3 md:space-y-4">
              <Card title="Owner">
                <dl className="space-y-2.5">
                  <Line label="Name">{s.owner.name}</Line>
                  <Line label="Phone">
                    {s.owner.phone ? (
                      <a className="text-blue" href={`tel:${s.owner.phone.replace(/\s/g, "")}`}>
                        {s.owner.phone}
                      </a>
                    ) : (
                      "Not given"
                    )}
                  </Line>
                  <Line label="Email">
                    <a className="break-all text-blue" href={`mailto:${s.owner.email}`}>
                      {s.owner.email}
                    </a>
                  </Line>
                  <Line label="Last signed in">{ago(s.lastSeen)}</Line>
                  <Line label="Staff">
                    {s.staff}
                    {p.staff ? ` of ${p.staff}` : ""}
                  </Line>
                  <Line label="Address">{s.domain ?? s.address}</Line>
                </dl>
              </Card>
              {s.planPayment === "failed" && !off && allowed("money") && (
                <Card title="Plan payment failed">
                  <p className="text-[14px] text-muted">
                    {rand(p.monthly)} for {p.name}
                    {s.failedAt ? `, ${ago(s.failedAt)}` : ""}.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Btn onClick={() => planReminder(s)}>Send reminder</Btn>
                    <Btn onClick={() => planPaid(s)}>Mark as paid</Btn>
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}
        {view === "messages" && (
          <div className="space-y-3 md:space-y-4">
            {allowed("support") && mine.length > 0 && (
              <Card title="Support">
                <ul className="space-y-2.5">
                  {mine.map((t) => (
                    <li key={t.id}>
                      <Link href={`/hq/support?t=${t.id}`} className="flex justify-between gap-3 text-[14px] hover:text-blue">
                        <span className="truncate font-medium">{t.subject}</span>
                        <span className="shrink-0 text-muted">{t.state === "new" ? "To answer" : t.state === "waiting" ? "Answered" : "Closed"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            {allowed("safety") && about.length > 0 && (
              <Card title="Complaints">
                <ul className="space-y-2.5">
                  {about.map((c) => (
                    <li key={c.id}>
                      <Link href="/hq/safety?view=complaints" className="flex justify-between gap-3 text-[14px] hover:text-blue">
                        <span className="truncate font-medium">{c.about}</span>
                        <span className="shrink-0 text-muted">{c.state === "done" ? "Closed" : c.state === "asked" ? "Store to answer" : "New"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            {!mine.length && !about.length && (
              <Card>
                <Empty>No messages or complaints.</Empty>
              </Card>
            )}
            {allowed("support") && <Btn onClick={() => show("write")}>Write to the owner</Btn>}
          </div>
        )}
        {view === "history" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            {allowed("support") && (
              <Card title="Our notes">
                <textarea className={areaCls} rows={2} maxLength={500} placeholder="Only our team sees this" aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
                <Btn
                  className="mt-2"
                  disabled={!note.trim()}
                  onClick={() => {
                    if (addNote(s, note)) setNote("");
                  }}
                >
                  Add note
                </Btn>
                {s.notes.length > 0 && (
                  <ul className="mt-4 space-y-3">
                    {s.notes.map((n, i) => (
                      <li key={i} className="break-words text-[14px] leading-snug">
                        {n.text}
                        <span className="block text-[12.5px] text-muted">
                          {n.who} · {ago(n.at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )}
            {log.length > 0 && (
              <Card title="What we did">
                <ul className="space-y-2.5">
                  {log.map((a, i) => (
                    <li key={i} className="text-[13.5px] leading-snug">
                      {a.text}
                      <span className="block text-[12px] text-muted">
                        {a.who} · {ago(a.at)}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            {!allowed("support") && !log.length && (
              <Card>
                <Empty>Nothing yet.</Empty>
              </Card>
            )}
          </div>
        )}
      </Views>

      <Modal
        open={ask === "pause" || ask === "close"}
        onClose={shut}
        title={ask === "pause" ? `Pause ${s.name}?` : `Close ${s.name}?`}
        footer={
          <>
            <Btn onClick={shut}>Cancel</Btn>
            <Btn
              variant="danger"
              disabled={!text.trim()}
              onClick={() => {
                setStatus(s, ask === "pause" ? "paused" : "closed", text.trim(), left);
                shut();
              }}
            >
              {ask === "pause" ? "Pause store" : "Close store"}
            </Btn>
          </>
        }
      >
        <p className="mb-4 text-[14px] text-muted">
          {ask === "pause"
            ? "Shoppers will see that the store is closed for now. The owner can still sign in and send orders that are already paid for."
            : "The store comes off the internet. Nothing is deleted, and you can reopen it later."}
        </p>
        {ask === "close" && (
          <Field label="Why is it closing?" className="mb-4">
            <select className={inputCls} value={left} onChange={(e) => setLeft(e.target.value as LeftWhy)}>
              {whys.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </Field>
        )}
        <Field label={ask === "pause" ? "Reason" : "Message"} hint="The owner will see this.">
          <textarea className={areaCls} rows={3} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      </Modal>

      <Modal
        open={ask === "plan"}
        onClose={shut}
        title="Change plan"
        footer={
          <>
            <Btn onClick={shut}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={plan === s.plan}
              onClick={() => {
                setPlan(s, plan);
                shut();
              }}
            >
              Change plan
            </Btn>
          </>
        }
      >
        <Field label="Plan">
          <select className={inputCls} value={plan} onChange={(e) => pickPlan(e.target.value as PlanId)}>
            {plans.map((x) => (
              <option key={x.id} value={x.id}>
                {planLine(x)}
              </option>
            ))}
          </select>
        </Field>
        {(planOf(plan).products ?? Infinity) < s.products && (
          <p className="mt-3 text-[13.5px] text-[#b42318] dark:text-[#ffb4ab]">
            They have {s.products} products and {planOf(plan).name} allows {planOf(plan).products}. They&apos;ll keep them all but can&apos;t add more.
          </p>
        )}
      </Modal>

      <Modal
        open={ask === "access"}
        onClose={shut}
        title="Ask to see shopper details"
        footer={
          <>
            <Btn onClick={shut}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!text.trim()}
              onClick={() => {
                askAccess(s, text);
                shut();
              }}
            >
              Ask {s.owner.name.split(" ")[0]}
            </Btn>
          </>
        }
      >
        <p className="mb-4 text-[14px] text-muted">The owner must say yes first. You can look for 24 hours but not change anything, and they can see that you looked.</p>
        <Field label="Why you need it">
          <input className={inputCls} maxLength={160} placeholder="Helping with order #1259" value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      </Modal>
      {ask === "write" && <WriteTo s={s} onClose={shut} />}
      {ask === "free" && <FreeMonths s={s} onClose={shut} />}
    </Page>
  );
}
