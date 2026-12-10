"use client";

import Link from "next/link";
import { useState } from "react";
import { Btn, Card, Empty, Field, inputCls, Modal } from "@/components/admin/ui";
import { backupTested, domainWorks, setService, useHq } from "@/lib/hq/store";
import type { Service } from "@/lib/hq/types";
import { ago } from "@/lib/when";
import { listCls } from "./parts";

const words = { ok: "Working", slow: "Slow", down: "Down" } as const;
const colour = { ok: "text-[#0b6b3a] dark:text-[#6ee7b7]", slow: "text-[#8a5300] dark:text-[#fcd34d]", down: "text-[#b42318] dark:text-[#ffb4ab]" } as const;

/** Is everything working? Set by hand for now; a monitor sets it once the servers are live. */
export function Services() {
  const { services } = useHq();
  const [bad, setBad] = useState<Service | null>(null);
  const [state, setState] = useState<"slow" | "down">("slow");
  const [note, setNote] = useState("");
  return (
    <Card flush>
      <ul className={listCls}>
        {services.map((x) => (
          <li key={x.id} className="flex items-center gap-4 px-4 py-3 md:px-5">
            <span className="min-w-0 flex-1 text-[14.5px]">
              <span className="font-medium">{x.name}</span> <span className={`text-[13.5px] ${colour[x.state]}`}>{words[x.state]}</span>
              {x.note && (
                <span className="block text-[13px] text-muted">
                  {x.note}
                  {x.since ? ` · since ${ago(x.since)}` : ""}
                </span>
              )}
            </span>
            {x.state === "ok" ? (
              <Btn
                variant="ghost"
                onClick={() => {
                  setNote("");
                  setState("slow");
                  setBad(x);
                }}
              >
                Report a problem
              </Btn>
            ) : (
              <Btn onClick={() => setService(x, "ok")}>Fixed</Btn>
            )}
          </li>
        ))}
      </ul>
      <Modal
        open={!!bad}
        onClose={() => setBad(null)}
        title={bad?.name ?? ""}
        footer={
          <>
            <Btn onClick={() => setBad(null)}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!note.trim()}
              onClick={() => {
                if (bad) setService(bad, state, note);
                setBad(null);
              }}
            >
              Save
            </Btn>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="It is">
            <select className={inputCls} value={state} onChange={(e) => setState(e.target.value as "slow" | "down")}>
              <option value="slow">Slow</option>
              <option value="down">Down</option>
            </select>
          </Field>
          <Field label="What's wrong?">
            <input className={inputCls} maxLength={160} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
        <p className="py-3 text-[13px] text-muted">
          If sellers will notice, tell them from <Link href="/hq/messages" className="font-medium text-blue">Messages</Link>.
        </p>
      </Modal>
    </Card>
  );
}

export function Backups() {
  const { backups } = useHq();
  return (
    <Card title="Backups">
      <p className="text-[14px]">Last backup {ago(backups.last)}.</p>
      <p className="mt-1 text-[14px] text-muted">{backups.tested ? `We last restored one ${ago(backups.tested)}.` : "We've never tried restoring one. Do it before real sellers join."}</p>
      <Btn className="mt-3" onClick={backupTested}>
        I restored one
      </Btn>
    </Card>
  );
}

export function Domains() {
  const { stores } = useHq();
  const list = stores.filter((s) => s.domain && s.status !== "closed");
  return (
    <Card title="Sellers' own web addresses" flush>
      {list.length ? (
        <ul className={listCls}>
          {list.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3 text-[14px] md:px-5">
              <span className="min-w-0">
                <span className="block truncate font-medium">{s.domain}</span>
                <span className="block truncate text-[13px] text-muted">{s.domainWaiting ? "Waiting for the owner to point it at us" : s.name}</span>
              </span>
              {s.domainWaiting ? <Btn onClick={() => domainWorks(s)}>It works now</Btn> : <span className={`text-[13.5px] ${colour.ok}`}>Working</span>}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>None yet.</Empty>
      )}
    </Card>
  );
}
