"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Btn, Card, Empty, Field, inputCls, Modal, Page, Tabs } from "@/components/admin/ui";
import { checksLeft, checkNames, daysLeft, stepNames, stepsLeft, toCheck, waiting, worries } from "@/lib/hq/figures";
import { addCase, addLeak, addPrivacy, askStore, closeCase, leakStep, privacyDone, useHq } from "@/lib/hq/store";
import type { Case, CaseAbout, PrivacyAsk } from "@/lib/hq/types";
import { ago } from "@/lib/when";
import { areaCls, listCls, Row, useNow } from "./parts";

type View = "checks" | "complaints" | "watch" | "privacy";
const abouts: CaseAbout[] = ["Didn't arrive", "Wrong or broken", "No refund", "Fake or banned goods", "Takedown notice"];
const kinds: PrivacyAsk["kind"][] = ["See their details", "Delete their details", "Fix their details"];

/** Who may open, who complains, who to watch, and people's personal details. */
export default function Safety() {
  const s = useHq();
  const now = useNow();
  const wanted = useSearchParams().get("view") as View | null;
  const w = waiting(s, now);
  const watch = s.stores.map((x) => ({ x, why: worries(x, s.cases) })).filter((r) => r.why.length && r.x.status === "live");
  const tabs: { v: View; label: string; n: number }[] = [
    { v: "checks", label: "New stores", n: w.checks },
    { v: "complaints", label: "Complaints", n: w.cases },
    { v: "watch", label: "Keep an eye on", n: watch.length },
    { v: "privacy", label: "Privacy", n: w.privacy },
  ];
  const view = tabs.find((t) => t.v === wanted)?.v ?? "checks";

  return (
    <Page title="Safety" >
      <div className="mb-4">
        <Tabs value={view} onChange={(v) => window.history.replaceState(null, "", `/hq/safety?view=${v}`)} items={tabs} />
      </div>
      {view === "checks" && <NewStores />}
      {view === "complaints" && <Complaints />}
      {view === "watch" && (
        <Card flush>
          {watch.length ? (
            <ul className={listCls}>
              {watch.map(({ x, why }) => (
                <Row key={x.id} href={`/hq/stores/view?id=${x.id}`} title={x.name} sub={why.join(" · ")} />
              ))}
            </ul>
          ) : (
            <Empty>No store looks worrying.</Empty>
          )}
        </Card>
      )}
      {view === "privacy" && <Privacy now={now} />}
    </Page>
  );
}

function NewStores() {
  const { stores } = useHq();
  const ready = stores.filter(toCheck);
  const busy = stores.filter((x) => x.status === "setup" && !toCheck(x));
  return (
    <div className="space-y-4">
      <Card title="Ready for us to check" flush>
        {ready.length ? (
          <ul className={listCls}>
            {ready.map((x) => {
              const left = checksLeft(x);
              return <Row key={x.id} href={`/hq/stores/view?id=${x.id}`} title={x.name} sub={left.length ? `Still to check: ${left.map((k) => checkNames[k][0].toLowerCase().replace("payfast", "PayFast")).join(", ")}` : "All checked. Open the shop."} />;
            })}
          </ul>
        ) : (
          <Empty>No store is waiting for us.</Empty>
        )}
      </Card>
      {busy.length > 0 && (
        <Card title="Still busy" flush>
          <ul className={listCls}>
            {busy.map((x) => (
              <Row key={x.id} href={`/hq/stores/view?id=${x.id}`} title={x.name} sub={`Next: ${stepNames[stepsLeft(x)[0]]}`} />
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

const blankCase = { storeId: "", about: "Didn't arrive" as CaseAbout, from: "", orderId: "", text: "" };

function Complaints() {
  const { cases, stores } = useHq();
  const [closing, setClosing] = useState<Case | null>(null);
  const [outcome, setOutcome] = useState("");
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(blankCase);
  const name = (id: string) => stores.find((x) => x.id === id)?.name ?? "A store";
  const open = cases.filter((c) => c.state !== "done");
  const done = cases.filter((c) => c.state === "done");
  const ok = f.storeId && f.from.trim() && f.text.trim();

  return (
    <div className="space-y-4">
      <Card title="Open" flush action={<Btn onClick={() => setAdding(true)}>Add one</Btn>}>
        {open.length ? (
          <ul className={listCls}>
            {open.map((c) => (
              <li key={c.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-4 md:px-5">
                <div className="min-w-0 flex-1 basis-[260px] text-[14px]">
                  <p className="font-medium">
                    {c.about} ·{" "}
                    <Link href={`/hq/stores/view?id=${c.storeId}`} className="text-blue">
                      {name(c.storeId)}
                    </Link>
                  </p>
                  <p className="mt-1 break-words leading-snug">{c.text}</p>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {c.from}
                    {c.orderId ? ` · order #${c.orderId}` : ""} · {ago(c.at)}
                    {c.state === "asked" ? " · waiting for the store to answer" : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  {c.state === "new" && <Btn onClick={() => askStore(c)}>Ask the store</Btn>}
                  <Btn
                    onClick={() => {
                      setOutcome("");
                      setClosing(c);
                    }}
                  >
                    Close
                  </Btn>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No open complaints.</Empty>
        )}
      </Card>
      {done.length > 0 && (
        <Card title="Closed" flush>
          <ul className={listCls}>
            {done.map((c) => (
              <li key={c.id} className="px-4 py-3 text-[14px] md:px-5">
                <span className="font-medium">
                  {c.about} · {name(c.storeId)}
                </span>
                <span className="block text-[13px] text-muted">{c.outcome}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal
        open={!!closing}
        onClose={() => setClosing(null)}
        title="Close this complaint"
        footer={
          <>
            <Btn onClick={() => setClosing(null)}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!outcome.trim()}
              onClick={() => {
                if (closing) closeCase(closing, outcome);
                setClosing(null);
              }}
            >
              Close it
            </Btn>
          </>
        }
      >
        <Field label="What happened?">
          <input className={inputCls} maxLength={160} placeholder="The shop refunded them" value={outcome} onChange={(e) => setOutcome(e.target.value)} />
        </Field>
        <p className="mt-3 pb-2 text-[13px] text-muted">If the shop won&apos;t help, pause it from its page. The shopper can also go to the Consumer Goods and Services Ombud.</p>
      </Modal>

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Add a complaint"
        footer={
          <>
            <Btn onClick={() => setAdding(false)}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!ok}
              onClick={() => {
                if (addCase({ ...f, from: f.from.trim(), text: f.text.trim(), orderId: f.orderId.replace(/\D/g, "") || undefined })) setF(blankCase);
                setAdding(false);
              }}
            >
              Add
            </Btn>
          </>
        }
      >
        <div className="grid gap-4 pb-2 sm:grid-cols-2">
          <StorePick value={f.storeId} onChange={(storeId) => setF({ ...f, storeId })} />
          <Field label="About">
            <select className={inputCls} value={f.about} onChange={(e) => setF({ ...f, about: e.target.value as CaseAbout })}>
              {abouts.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field label="From">
            <input className={inputCls} maxLength={80} value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} />
          </Field>
          <Field label="Order number">
            <input className={inputCls} inputMode="numeric" maxLength={12} value={f.orderId} onChange={(e) => setF({ ...f, orderId: e.target.value })} />
          </Field>
          <Field label="What they said" className="sm:col-span-2">
            <textarea className={areaCls} rows={3} maxLength={600} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  );
}

function StorePick({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { stores } = useHq();
  return (
    <Field label="Store">
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose a store</option>
        {stores.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name}
          </option>
        ))}
      </select>
    </Field>
  );
}

function Privacy({ now }: { now: number }) {
  const { privacy, leaks, stores } = useHq();
  const [form, setForm] = useState<"" | "ask" | "leak">("");
  const [ask, setAsk] = useState({ kind: kinds[0], who: "", storeId: "" });
  const [what, setWhat] = useState("");
  const [hit, setHit] = useState<string[]>([]);
  const name = (id?: string) => stores.find((x) => x.id === id)?.name ?? "Tech2Buddy itself";
  const open = privacy.filter((p) => !p.done);

  return (
    <div className="space-y-4">
      <Card title="People asking about their details" flush action={<Btn onClick={() => setForm("ask")}>Add one</Btn>}>
        {open.length ? (
          <ul className={listCls}>
            {open.map((p) => {
              const left = daysLeft(p.at, now);
              return (
                <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3.5 md:px-5">
                  <span className="min-w-0 text-[14px]">
                    <span className="font-medium">{p.kind}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {p.who} · {name(p.storeId)}
                    </span>
                    <span className={`block text-[13px] ${left <= 7 ? "text-[#b42318] dark:text-[#ffb4ab]" : "text-muted"}`}>{left < 0 ? `${-left} days late` : `${left} days left to answer`}</span>
                  </span>
                  <Btn onClick={() => privacyDone(p)}>Done</Btn>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty>Nobody is waiting.</Empty>
        )}
      </Card>

      <Card title="Leaks" flush action={<Btn onClick={() => setForm("leak")}>Record a leak</Btn>}>
        {leaks.length ? (
          <ul className={listCls}>
            {leaks.map((l) => (
              <li key={l.id} className="px-4 py-4 text-[14px] md:px-5">
                <p className="break-words font-medium">{l.what}</p>
                <p className="mt-0.5 text-[13px] text-muted">
                  {ago(l.at)} · {l.stores.length ? l.stores.map(name).join(", ") : "Tech2Buddy itself"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {l.ownersTold ? <span className="text-[13px] text-muted">Owners told {ago(l.ownersTold)}.</span> : <Btn onClick={() => leakStep(l.id, "ownersTold")}>I told the owners</Btn>}
                  {l.regulatorTold ? <span className="text-[13px] text-muted">Regulator told {ago(l.regulatorTold)}.</span> : <Btn onClick={() => leakStep(l.id, "regulatorTold")}>The Regulator was told</Btn>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>None. If shoppers&apos; or sellers&apos; details ever get out, record it here at once.</Empty>
        )}
      </Card>

      <Modal
        open={form === "ask"}
        onClose={() => setForm("")}
        title="Add a privacy request"
        footer={
          <>
            <Btn onClick={() => setForm("")}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!ask.who.trim()}
              onClick={() => {
                addPrivacy({ ...ask, who: ask.who.trim(), storeId: ask.storeId || undefined });
                setAsk({ kind: kinds[0], who: "", storeId: "" });
                setForm("");
              }}
            >
              Add
            </Btn>
          </>
        }
      >
        <div className="space-y-4 pb-2">
          <Field label="They want to">
            <select className={inputCls} value={ask.kind} onChange={(e) => setAsk({ ...ask, kind: e.target.value as PrivacyAsk["kind"] })}>
              {kinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </Field>
          <Field label="Email or phone">
            <input className={inputCls} maxLength={120} value={ask.who} onChange={(e) => setAsk({ ...ask, who: e.target.value })} />
          </Field>
          <StorePick value={ask.storeId} onChange={(storeId) => setAsk({ ...ask, storeId })} />
        </div>
      </Modal>

      <Modal
        open={form === "leak"}
        onClose={() => setForm("")}
        title="Record a leak"
        footer={
          <>
            <Btn onClick={() => setForm("")}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!what.trim()}
              onClick={() => {
                addLeak(what, hit);
                setWhat("");
                setHit([]);
                setForm("");
              }}
            >
              Record
            </Btn>
          </>
        }
      >
        <Field label="What happened, and whose details?">
          <textarea className={areaCls} rows={3} maxLength={600} value={what} onChange={(e) => setWhat(e.target.value)} />
        </Field>
        <p className="mb-1 mt-4 text-[13px] font-medium">Stores it touches</p>
        <ul className="a-scroll max-h-[220px] overflow-y-auto overscroll-contain">
          {stores.map((x) => (
            <li key={x.id}>
              <label className="flex h-10 cursor-pointer items-center justify-between rounded-xl px-2 text-[14px] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                {x.name}
                <input type="checkbox" className="h-[18px] w-[18px] accent-[var(--blue)]" checked={hit.includes(x.id)} onChange={() => setHit(hit.includes(x.id) ? hit.filter((i) => i !== x.id) : [...hit, x.id])} />
              </label>
            </li>
          ))}
        </ul>
        <p className="py-3 text-[13px] text-muted">Tell the owners at once. The Information Regulator must be told on its eServices website as soon as reasonably possible.</p>
      </Modal>
    </div>
  );
}
