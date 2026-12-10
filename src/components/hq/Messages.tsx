"use client";

import { useState } from "react";
import { Btn, Card, Empty, Field, inputCls, Modal, Page } from "@/components/admin/ui";
import { planOf, plans } from "@/lib/admin/plans";
import { reach } from "@/lib/hq/figures";
import { sendNotice, useHq } from "@/lib/hq/store";
import type { Notice } from "@/lib/hq/types";
import { ago } from "@/lib/when";
import { areaCls } from "./parts";

const blank: Pick<Notice, "title" | "body" | "to"> = { title: "", body: "", to: "all" };
const toName = (to: Notice["to"]) => (to === "all" ? "Every store" : `${planOf(to).name} stores`);

/** One message to many sellers, shown at the top of their admin. */
export default function Messages() {
  const { stores, notices } = useHq();
  const [f, setF] = useState(blank);
  const [sure, setSure] = useState(false);
  const n = reach(stores, f.to);
  const ok = !!f.title.trim() && !!f.body.trim() && n > 0;
  return (
    <Page title="Messages" sub="Tell store owners something. It shows at the top of their admin.">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title="New message">
          <div className="space-y-4">
            <Field label="To">
              <select className={inputCls} value={f.to} onChange={(e) => setF({ ...f, to: e.target.value as Notice["to"] })}>
                <option value="all">Every store</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} stores
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Heading">
              <input className={inputCls} maxLength={80} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            </Field>
            <Field label="Message">
              <textarea className={areaCls} rows={5} maxLength={600} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
            </Field>
            <Btn variant="primary" disabled={!ok} onClick={() => setSure(true)}>
              Send
            </Btn>
          </div>
        </Card>
        <Card title="Sent">
          {notices.length ? (
            <ul className="space-y-5">
              {notices.map((x) => (
                <li key={x.id} className="text-[14px] leading-snug">
                  <p className="font-medium">{x.title}</p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-muted">{x.body}</p>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {toName(x.to)} · {ago(x.at)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Nothing sent yet.</Empty>
          )}
        </Card>
      </div>
      <Modal
        open={sure}
        onClose={() => setSure(false)}
        title={`Send to ${n} store${n === 1 ? "" : "s"}?`}
        footer={
          <>
            <Btn onClick={() => setSure(false)}>Cancel</Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (sendNotice(f)) setF(blank);
                setSure(false);
              }}
            >
              Send
            </Btn>
          </>
        }
      >
        <p className="text-[15px] font-semibold">{f.title}</p>
        <p className="mt-1 whitespace-pre-wrap break-words pb-3 text-[14px] text-muted">{f.body}</p>
      </Modal>
    </Page>
  );
}
