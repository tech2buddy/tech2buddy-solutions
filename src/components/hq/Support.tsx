"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Btn, Card, Empty, inputCls, Page, Tabs } from "@/components/admin/ui";
import { hasFeature, planOf } from "@/lib/admin/plans";
import { reply, setTicket, useHq } from "@/lib/hq/store";
import type { HqStore, Ticket } from "@/lib/hq/types";
import { ago, dateTime } from "@/lib/when";
import { areaCls, listCls, Row } from "./parts";

const views: { v: Ticket["state"]; label: string }[] = [
  { v: "new", label: "To answer" },
  { v: "waiting", label: "Answered" },
  { v: "done", label: "Closed" },
];

/** Answers to what sellers ask most. Picking one fills the box, so it can still be changed. */
const saved: [string, string][] = [
  ["Setting up PayFast", "To take payments you need your own PayFast account. They'll ask for your ID, proof of address and proof of your bank account. Once they've verified you, add your merchant ID under Settings, then Payments."],
  ["No alert for an order", "Please check that notifications are on for the Tech2Buddy app in your phone's settings, then open the app once. If it happens again, tell us the order number and we'll look into it."],
  ["When am I paid?", "Shoppers' money goes straight to your own PayFast account, less our percentage. You move it to your bank from PayFast."],
  ["Using your own web address", "You need the Grow plan or higher. Add the address under Settings and follow the steps shown there. It can take up to a day to start working."],
];

export default function Support() {
  const { tickets, stores } = useHq();
  const [view, setView] = useState<Ticket["state"]>("new");
  const id = useSearchParams().get("t");
  const open = tickets.find((t) => t.id === id);
  const storeOf = (t: Ticket) => stores.find((s) => s.id === t.storeId);
  if (open) return <Thread key={open.id} t={open} store={storeOf(open)} />;

  const last = (t: Ticket) => t.messages[t.messages.length - 1];
  // Pro sellers pay for priority support, so they come first; then whoever has waited longest
  const first = (t: Ticket) => (hasFeature(storeOf(t)?.plan ?? "start", "prioritySupport") ? 0 : 1);
  const list = tickets.filter((t) => t.state === view).sort((a, b) => (view === "new" ? first(a) - first(b) || last(a).at.localeCompare(last(b).at) : last(b).at.localeCompare(last(a).at)));

  return (
    <Page title="Support" sub="Messages from store owners.">
      <Card flush>
        <div className="border-b border-line p-3 md:p-4">
          <Tabs value={view} onChange={setView} items={views.map((v) => ({ ...v, n: tickets.filter((t) => t.state === v.v).length }))} />
        </div>
        {list.length ? (
          <ul className={listCls}>
            {list.map((t) => (
              <Row key={t.id} href={`/hq/support?t=${t.id}`} title={t.subject} sub={`${storeOf(t)?.name ?? "A store"} · ${last(t).text}`} end={<span className="text-[13px] text-muted">{ago(last(t).at)}</span>} />
            ))}
          </ul>
        ) : (
          <Empty>{view === "new" ? "Everyone has an answer." : "Nothing here."}</Empty>
        )}
      </Card>
    </Page>
  );
}

function Thread({ t, store }: { t: Ticket; store?: HqStore }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const closed = t.state === "done";
  const toggle = (
    <Btn
      onClick={() => {
        if (setTicket(t.id, closed ? "new" : "done") && !closed) router.push("/hq/support");
      }}
    >
      {closed ? "Open again" : "Close"}
    </Btn>
  );
  return (
    <Page
      title={t.subject}
      back={{ href: "/hq/support", label: "Support" }}
      sub={
        store && (
          <>
            <Link href={`/hq/stores/view?id=${store.id}`} className="font-medium text-blue">
              {store.name}
            </Link>{" "}
            · {store.owner.name} · {planOf(store.plan).name}
          </>
        )
      }
      actions={toggle}
      phoneAction={toggle}
    >
      <div className="max-w-[720px] space-y-3">
        {t.messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === "us" ? "justify-end" : ""}`}>
            <div className={`max-w-[85%] rounded-[20px] px-4 py-3 ${m.from === "us" ? "bg-ink text-white dark:bg-white dark:text-ink" : "a-card"}`}>
              <p className="whitespace-pre-wrap break-words text-[14.5px] leading-relaxed">{m.text}</p>
              <p className={`mt-1 text-[12px] ${m.from === "us" ? "opacity-60" : "text-muted"}`}>
                {m.who} · {dateTime(m.at)}
              </p>
            </div>
          </div>
        ))}
        {!closed && (
          <Card className="!mt-5">
            <select className={`${inputCls} mb-2`} aria-label="Use a saved answer" value="" onChange={(e) => setText(saved[Number(e.target.value)][1])}>
              <option value="" disabled>
                Use a saved answer
              </option>
              {saved.map(([name], i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
            <textarea className={areaCls} rows={4} maxLength={2000} placeholder={`Answer ${store?.owner.name.split(" ")[0] ?? "the owner"}`} aria-label="Answer" value={text} onChange={(e) => setText(e.target.value)} />
            <div className="mt-2 flex justify-end">
              <Btn
                variant="primary"
                disabled={!text.trim()}
                onClick={() => {
                  if (reply(t.id, text)) setText("");
                }}
              >
                Send
              </Btn>
            </div>
          </Card>
        )}
      </div>
    </Page>
  );
}
