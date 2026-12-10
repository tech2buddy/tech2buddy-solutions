"use client";

import { useState } from "react";
import { BarIcon, Btn, Card, Field, inputCls, Modal, Page, plus } from "@/components/admin/ui";
import { hqRoleSummary } from "@/lib/hq/access";
import { addStaff, removeStaff, setHqViewAs, setStaffRole, useHq } from "@/lib/hq/store";
import type { HqRole } from "@/lib/hq/types";
import { isEmail } from "@/lib/order";
import { ago } from "@/lib/when";
import { listCls, useMore, useView, Views } from "./parts";

const roles = Object.keys(hqRoleSummary) as HqRole[];
const blank = { name: "", email: "", role: "Support" as HqRole };

/** Tech2Buddy's own people, and a record of everything they did. */
export default function Team() {
  const { team, audit, stores } = useHq();
  const [view, setView] = useView(["people", "record"]);
  const { shown, more } = useMore(audit, 12);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(blank);
  const [going, setGoing] = useState("");
  const taken = team.some((p) => p.email === f.email.trim().toLowerCase());
  const ok = !!f.name.trim() && isEmail(f.email) && !taken;
  const store = (id?: string) => stores.find((s) => s.id === id)?.name;

  return (
    <Page
      title="Team"
      sub="Store owners can't get in here."
      actions={
        <Btn variant="primary" onClick={() => setAdding(true)}>
          Add someone
        </Btn>
      }
      phoneAction={<BarIcon label="Add someone" d={plus} onClick={() => setAdding(true)} />}
    >
      <Views
        value={view}
        onChange={setView}
        items={[
          { v: "people", label: "People" },
          { v: "record", label: "What we did" },
        ]}
      >
        {view === "people" ? (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            <Card title="People">
              <ul className="space-y-4">
                {team.map((p) => (
                  <li key={p.email} className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="min-w-0 flex-1 basis-[200px] text-[14px]">
                      <span className="block font-medium">{p.name}</span>
                      <span className="block truncate text-[13px] text-muted">{p.email}</span>
                      {!p.twoFA && <span className="block text-[13px] text-[#8a5300] dark:text-[#fcd34d]">2-step sign-in not set up yet</span>}
                    </span>
                    {p.name === "You" ? (
                      <span className="text-[14px] text-muted">{p.role}</span>
                    ) : (
                      <>
                        <select className={`${inputCls} !w-auto`} aria-label={`Role for ${p.name}`} value={p.role} onChange={(e) => setStaffRole(p.email, e.target.value as HqRole)}>
                          {roles.map((r) => (
                            <option key={r}>{r}</option>
                          ))}
                        </select>
                        <Btn variant="danger" onClick={() => setGoing(p.email)}>
                          Remove
                        </Btn>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="What each role can do">
              <ul className="space-y-3.5">
                {roles.map((r) => (
                  <li key={r} className="flex items-center gap-3 text-[14px]">
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">{r}</span>
                      <span className="block text-[13px] text-muted">{hqRoleSummary[r]}</span>
                    </span>
                    {r !== "Founder" && <Btn onClick={() => setHqViewAs(r)}>Preview</Btn>}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ) : (
          <Card flush>
            <ul className={listCls}>
              {shown.map((a, i) => (
                <li key={i} className="px-4 py-3 text-[14px] leading-snug md:px-5">
                  {a.text}
                  <span className="block text-[13px] text-muted">
                    {a.who} · {ago(a.at)}
                    {store(a.storeId) && !a.text.includes(store(a.storeId)!) ? ` · ${store(a.storeId)}` : ""}
                  </span>
                </li>
              ))}
            </ul>
            {more}
          </Card>
        )}
      </Views>

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Add someone"
        footer={
          <>
            <Btn onClick={() => setAdding(false)}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!ok}
              onClick={() => {
                if (addStaff(f)) setF(blank);
                setAdding(false);
              }}
            >
              Add
            </Btn>
          </>
        }
      >
        <div className="space-y-4 pb-2">
          <Field label="Name">
            <input className={inputCls} maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </Field>
          <Field label="Email" hint={taken ? "This person is already on the team." : undefined}>
            <input className={inputCls} type="email" maxLength={120} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </Field>
          <Field label="Role" hint={hqRoleSummary[f.role]}>
            <select className={inputCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as HqRole })}>
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Field>
        </div>
      </Modal>

      <Modal
        open={!!going}
        onClose={() => setGoing("")}
        title={`Remove ${team.find((p) => p.email === going)?.name ?? ""}?`}
        footer={
          <>
            <Btn onClick={() => setGoing("")}>Cancel</Btn>
            <Btn
              variant="danger"
              onClick={() => {
                removeStaff(going);
                setGoing("");
              }}
            >
              Remove
            </Btn>
          </>
        }
      >
        <p className="pb-2 text-[14px] text-muted">They won&apos;t be able to sign in to HQ any more. What they did stays in the record.</p>
      </Modal>
    </Page>
  );
}
