"use client";

import { useState } from "react";
import { Btn, Card, Empty, Field, inputCls, Modal, NumberInput } from "@/components/admin/ui";
import { whyLeft } from "@/lib/hq/figures";
import { addOffer, setOffer, useHq } from "@/lib/hq/store";

/** Codes that give new sellers free plan months. */
export function Offers() {
  const { offers } = useHq();
  const [adding, setAdding] = useState(false);
  const [code, setCode] = useState("");
  const [months, setMonths] = useState<number | undefined>(1);
  const [limit, setLimit] = useState<number | undefined>();
  const taken = offers.some((o) => o.code === code);
  const ok = code.length >= 4 && !taken && !!months && months <= 12;
  return (
    <Card title="Sign-up offers" action={<Btn onClick={() => setAdding(true)}>New code</Btn>}>
      {offers.length ? (
        <ul className="space-y-4">
          {offers.map((o) => (
            <li key={o.code} className="flex items-center justify-between gap-3 text-[14px]">
              <span className={o.on ? "" : "text-muted"}>
                <span className="font-medium">{o.code}</span>
                <span className="block text-[13px] text-muted">
                  {o.months} free month{o.months === 1 ? "" : "s"} · used {o.used}
                  {o.limit ? ` of ${o.limit}` : " times"}
                </span>
              </span>
              <Btn onClick={() => setOffer(o.code, !o.on)}>{o.on ? "Turn off" : "Turn on"}</Btn>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No codes yet.</Empty>
      )}
      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="New code"
        footer={
          <>
            <Btn onClick={() => setAdding(false)}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={!ok}
              onClick={() => {
                if (addOffer({ code, months: months!, limit: limit || undefined })) setCode("");
                setAdding(false);
              }}
            >
              Add code
            </Btn>
          </>
        }
      >
        <div className="grid gap-4 pb-2 sm:grid-cols-2">
          <Field label="Code" hint={taken ? "You already have this code." : "At least 4 letters or numbers."} className="sm:col-span-2">
            <input className={inputCls} maxLength={20} value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} />
          </Field>
          <Field label="Free months" hint="Up to 12.">
            <NumberInput kind="whole" max={12} value={months} onChange={setMonths} />
          </Field>
          <Field label="How many can use it" hint="Leave empty for no limit.">
            <NumberInput kind="whole" value={limit} onChange={setLimit} />
          </Field>
        </div>
      </Modal>
    </Card>
  );
}

export function WhyLeft() {
  const { stores } = useHq();
  const list = whyLeft(stores);
  return (
    <Card title="Why stores left">
      {list.length ? (
        <ul className="space-y-3">
          {list.map(([why, n]) => (
            <li key={why} className="flex justify-between gap-3 text-[14px]">
              <span>{why}</span>
              <span className="tabular-nums text-muted">{n}</span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Nobody has left.</Empty>
      )}
    </Card>
  );
}
