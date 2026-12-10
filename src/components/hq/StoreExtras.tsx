"use client";

import { useState } from "react";
import { Btn, Card, Field, inputCls, Modal, NumberInput } from "@/components/admin/ui";
import { checkNames, mayOpen, stepsLeft } from "@/lib/hq/figures";
import { giveFreeMonths, openStore, setCheck, useHqRole, writeTo } from "@/lib/hq/store";
import type { HqStore } from "@/lib/hq/types";
import { areaCls } from "./parts";

/** What we look at before a new shop may open. */
export function StoreChecks({ s }: { s: HqStore }) {
  const { allowed } = useHqRole();
  return (
    <Card title="Our checks before it opens">
      <ul className="space-y-1">
        {(Object.keys(checkNames) as (keyof typeof checkNames)[]).map((k) => (
          <li key={k}>
            <label className="-mx-2 flex cursor-pointer items-start gap-3 rounded-xl px-2 py-2 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
              <input type="checkbox" className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-[var(--blue)]" checked={s.checks[k]} onChange={(e) => setCheck(s, k, e.target.checked)} />
              <span className="text-[14px] leading-snug">
                <span className="font-medium">{checkNames[k][0]}</span>
                <span className="block text-[13px] text-muted">{checkNames[k][1]}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      {allowed("manage") && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Btn variant="primary" disabled={!mayOpen(s)} onClick={() => openStore(s.id)}>
            Open the shop
          </Btn>
          {stepsLeft(s).length > 0 && <span className="text-[13px] text-muted">The owner still has to finish setting up.</span>}
        </div>
      )}
    </Card>
  );
}

export function WriteTo({ s, onClose }: { s: HqStore; onClose: () => void }) {
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  return (
    <Modal
      open
      onClose={onClose}
      title={`Write to ${s.owner.name.split(" ")[0]}`}
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn
            variant="primary"
            disabled={!subject.trim() || !text.trim()}
            onClick={() => {
              writeTo(s, subject, text);
              onClose();
            }}
          >
            Send
          </Btn>
        </>
      }
    >
      <div className="space-y-4 pb-2">
        <Field label="About">
          <input className={inputCls} maxLength={80} value={subject} onChange={(e) => setSubject(e.target.value)} />
        </Field>
        <Field label="Message">
          <textarea className={areaCls} rows={5} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

export function FreeMonths({ s, onClose }: { s: HqStore; onClose: () => void }) {
  const [months, setMonths] = useState<number | undefined>(1);
  const [why, setWhy] = useState("");
  return (
    <Modal
      open
      onClose={onClose}
      title="Give free months"
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn
            variant="primary"
            disabled={!months || !why.trim()}
            onClick={() => {
              giveFreeMonths(s, months!, why);
              onClose();
            }}
          >
            Give
          </Btn>
        </>
      }
    >
      <div className="space-y-4 pb-2">
        <Field label="How many" hint="Up to 12. We still take our percentage of sales.">
          <NumberInput kind="whole" max={12} value={months} onChange={setMonths} />
        </Field>
        <Field label="Why">
          <input className={inputCls} maxLength={120} placeholder="Sorry for the missed alerts" value={why} onChange={(e) => setWhy(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}
