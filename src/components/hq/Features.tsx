"use client";

import { useState } from "react";
import { Btn, Card, Modal, Page } from "@/components/admin/ui";
import { saveSwitch, useHq } from "@/lib/hq/store";
import type { Switch } from "@/lib/hq/types";
import { listCls } from "./parts";

const ways: { v: Switch["on"]; label: string }[] = [
  { v: "off", label: "Off" },
  { v: "some", label: "Some stores" },
  { v: "all", label: "Everyone" },
];

/** Try something new with a few stores before everyone gets it. */
export default function Features() {
  const { switches, stores } = useHq();
  const [edit, setEdit] = useState<Switch | null>(null);
  const name = (id: string) => stores.find((s) => s.id === id)?.name;
  const where = (x: Switch) => (x.on === "all" ? "Everyone" : x.on === "off" ? "Off" : x.stores.map(name).filter(Boolean).join(", "));
  const pick = (id: string) => setEdit((e) => e && { ...e, stores: e.stores.includes(id) ? e.stores.filter((x) => x !== id) : [...e.stores, id] });

  return (
    <Page title="Features" sub="Try something new with a few stores before everyone gets it.">
      <Card flush>
        <ul className={listCls}>
          {switches.map((x) => (
            <li key={x.id} className="flex items-center gap-4 px-4 py-3.5 md:px-5">
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-medium">{x.name}</span>
                <span className="block text-[13px] text-muted">{x.hint}</span>
                <span className="mt-0.5 block text-[13px]">{where(x)}</span>
              </span>
              <Btn onClick={() => setEdit(x)}>Change</Btn>
            </li>
          ))}
        </ul>
      </Card>
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.name ?? ""}
        footer={
          <>
            <Btn onClick={() => setEdit(null)}>Cancel</Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (edit) saveSwitch(edit);
                setEdit(null);
              }}
            >
              Save
            </Btn>
          </>
        }
      >
        {edit && (
          <>
            <div role="radiogroup" aria-label="Who gets it" className="mb-3 grid grid-cols-3 rounded-xl bg-surface p-1">
              {ways.map((w) => (
                <button
                  key={w.v}
                  type="button"
                  role="radio"
                  aria-checked={edit.on === w.v}
                  onClick={() => setEdit({ ...edit, on: w.v })}
                  className={`h-9 rounded-lg text-[13.5px] font-semibold ${edit.on === w.v ? "bg-white shadow-sm dark:!bg-[#3a3a3c]" : "text-ink/60"}`}
                >
                  {w.label}
                </button>
              ))}
            </div>
            {edit.on === "some" && (
              <ul className="pb-2">
                {stores
                  .filter((s) => s.status !== "closed")
                  .map((s) => (
                    <li key={s.id}>
                      <label className="flex h-11 cursor-pointer items-center justify-between rounded-xl px-2 text-[14.5px] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                        {s.name}
                        <input type="checkbox" className="h-[18px] w-[18px] accent-[var(--blue)]" checked={edit.stores.includes(s.id)} onChange={() => pick(s.id)} />
                      </label>
                    </li>
                  ))}
              </ul>
            )}
          </>
        )}
      </Modal>
    </Page>
  );
}
