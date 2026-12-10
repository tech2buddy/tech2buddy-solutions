"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { BarIcon, Btn, Card, Chevron, Empty, Field, inputCls, Modal, NumberInput, Page, plus, Tabs } from "@/components/admin/ui";
import { addLead, saveLead, useHq } from "@/lib/hq/store";
import type { Lead, LeadStage, LeadWant } from "@/lib/hq/types";
import { rand, sum } from "@/lib/money";
import { ago } from "@/lib/when";
import { Figures, listCls } from "./parts";

const stages: LeadStage[] = ["New", "Talking", "Quote sent", "Won", "Lost"];
const wants: LeadWant[] = ["Online store", "Custom store", "Website or app", "Tech supply"];
type View = "open" | "Won" | "Lost";
const blank = { name: "", contact: "", want: "Online store" as LeadWant, from: "", value: 0, next: "" };

/** People who want to work with us: sellers to sign up, and studio jobs. */
export default function Leads() {
  const { leads } = useHq();
  const router = useRouter();
  const picked = useSearchParams().get("l");
  const [view, setView] = useState<View>("open");
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(blank);
  const isOpen = (l: Lead) => l.stage !== "Won" && l.stage !== "Lost";
  const open = leads.filter(isOpen);
  const list = [...(view === "open" ? open : leads.filter((l) => l.stage === view))].sort((a, b) => stages.indexOf(a.stage) - stages.indexOf(b.stage) || b.at.localeCompare(a.at));
  const lead = leads.find((l) => l.id === picked);

  return (
    <Page
      title="Leads"
      sub="People who want a store, a website or tech from us."
      actions={
        <Btn variant="primary" onClick={() => setAdding(true)}>
          Add a lead
        </Btn>
      }
      phoneAction={<BarIcon label="Add a lead" d={plus} onClick={() => setAdding(true)} />}
    >
      <Figures
        items={[
          { label: "Open", value: open.length },
          { label: "Worth", value: rand(sum(open.map((l) => l.value))), sub: "if we win them all" },
        ]}
      />
      <Card flush className="mt-3 md:mt-4">
        <div className="border-b border-line p-3 md:p-4">
          <Tabs<View> value={view} onChange={setView} items={[{ v: "open", label: "Open", n: open.length }, ...(["Won", "Lost"] as const).map((v) => ({ v, label: v, n: leads.filter((l) => l.stage === v).length }))]} />
        </div>
        {list.length ? (
          <ul className={listCls}>
            {list.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => router.push(`/hq/leads?l=${l.id}`, { scroll: false })} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04] md:px-5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-medium">{l.name}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {l.want}
                      {l.next ? ` · ${l.next}` : ""}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-[14px] tabular-nums">
                    {l.stage}
                    <span className="block text-[13px] text-muted">{l.value ? rand(l.value) : ago(l.at)}</span>
                  </span>
                  <Chevron className="!ml-0" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Nothing here.</Empty>
        )}
      </Card>

      {lead && <Edit key={lead.id} lead={lead} onClose={() => router.replace("/hq/leads", { scroll: false })} />}

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Add a lead"
        footer={
          <>
            <Btn onClick={() => setAdding(false)}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!f.name.trim() || !f.contact.trim()}
              onClick={() => {
                if (addLead(f)) setF(blank);
                setAdding(false);
              }}
            >
              Add
            </Btn>
          </>
        }
      >
        <div className="grid gap-4 pb-2 sm:grid-cols-2">
          <Field label="Name or business">
            <input className={inputCls} maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </Field>
          <Field label="Phone or email">
            <input className={inputCls} maxLength={120} value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} />
          </Field>
          <Field label="They want">
            <select className={inputCls} value={f.want} onChange={(e) => setF({ ...f, want: e.target.value as LeadWant })}>
              {wants.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </Field>
          <Field label="Where they found us">
            <input className={inputCls} maxLength={60} placeholder="Instagram" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} />
          </Field>
          <Field label="Next step" className="sm:col-span-2">
            <input className={inputCls} maxLength={120} placeholder="Phone on Monday" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </Page>
  );
}

function Edit({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const [l, setL] = useState(lead);
  return (
    <Modal
      open
      onClose={onClose}
      title={lead.name}
      footer={
        <>
          {lead.want === "Online store" && <Btn href="/hq/stores/new">Open a store for them</Btn>}
          <Btn
            variant="primary"
            onClick={() => {
              saveLead(l);
              onClose();
            }}
          >
            Save
          </Btn>
        </>
      }
    >
      <p className="mb-4 break-words text-[14px] text-muted">
        {lead.want} · {lead.contact} · {lead.from ? `${lead.from}, ` : ""}
        {ago(lead.at)}
      </p>
      <div className="grid gap-4 pb-2 sm:grid-cols-2">
        <Field label="Where it stands">
          <select className={inputCls} value={l.stage} onChange={(e) => setL({ ...l, stage: e.target.value as LeadStage })}>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Worth (R)">
          <NumberInput blankZero value={l.value} onChange={(v) => setL({ ...l, value: v ?? 0 })} />
        </Field>
        <Field label="Next step" className="sm:col-span-2">
          <input className={inputCls} maxLength={120} value={l.next} onChange={(e) => setL({ ...l, next: e.target.value })} />
        </Field>
      </div>
    </Modal>
  );
}
