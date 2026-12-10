"use client";

import { useState } from "react";
import { saveContent, useAdmin } from "@/lib/admin/store";
import type { SiteContent } from "@/lib/admin/types";
import { Card, Field, inputCls, Page, SaveBar, Switch } from "./ui";
import { Locked, usePlan } from "./Plan";

/**
 * Shopify's Content: change the words on the shop without touching code.
 * DEMO: saved in this browser. Once the database is connected, the shop reads these and
 * updates as soon as you save.
 */
export default function Content() {
  const { content, settings } = useAdmin();
  const { has } = usePlan();
  const [c, setC] = useState<SiteContent>(content);
  const dirty = JSON.stringify(c) !== JSON.stringify(content);
  const a = c.announcement;
  const h = c.hero;
  const setA = (x: Partial<SiteContent["announcement"]>) => setC({ ...c, announcement: { ...a, ...x } });
  const setH = (x: Partial<SiteContent["hero"]>) => setC({ ...c, hero: { ...h, ...x } });

  return (
    <Page title="Content" sub="The words on the shop. They go live on the shop once the database is connected.">
      <div className="space-y-4">
        <Card title="Announcement bar">
          <Switch checked={a.on} onChange={(on) => setA({ on })} label="Show a bar at the top of the shop" hint="For a sale, a delivery cut-off or a holiday closure." />
          {a.on && (
            <div className="mt-4 space-y-3">
              <Field label="Message" hint={`${a.text.length}/80`}>
                <input className={inputCls} maxLength={80} value={a.text} onChange={(e) => setA({ text: e.target.value })} />
              </Field>
              <Field label="Link" hint="Optional. Where a tap on the bar goes, e.g. /store/shop.">
                <input className={inputCls} value={a.link} onChange={(e) => setA({ link: e.target.value })} />
              </Field>
              <div className="overflow-hidden rounded-xl bg-[#0b0d1a] px-4 py-2.5 text-center text-[13px] font-medium text-white">
                {a.text || "Your message"}
                {a.link && " →"}
              </div>
            </div>
          )}
        </Card>

        <Card title="Store banner">
          <div className="space-y-3">
            <Field label="Headline">
              <input className={inputCls} maxLength={60} value={h.headline} onChange={(e) => setH({ headline: e.target.value })} />
            </Field>
            <Field label="Text under it">
              <textarea className={`${inputCls} h-20 py-2`} maxLength={180} value={h.sub} onChange={(e) => setH({ sub: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Button">
                <input className={inputCls} maxLength={24} value={h.button} onChange={(e) => setH({ button: e.target.value })} />
              </Field>
              <Field label="Button goes to">
                <input className={inputCls} value={h.link} onChange={(e) => setH({ link: e.target.value })} />
              </Field>
            </div>
          </div>
          <div className="mt-4 rounded-2xl bg-[linear-gradient(90deg,#0b0d1a,#1a1f3a)] px-5 py-7 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">{settings.store.name}</p>
            <p className="mt-2 text-[26px] font-semibold leading-[1.05] tracking-[-0.03em]">{h.headline || "Headline"}</p>
            <p className="mt-2 max-w-[420px] text-[13.5px] leading-relaxed text-white/75">{h.sub}</p>
            {h.button && <span className="mt-4 inline-flex h-9 items-center rounded-full bg-white px-4 text-[13px] font-semibold text-[#0b0d1a]">{h.button} →</span>}
          </div>
          <p className="mt-2 text-[12.5px] text-muted">A preview. The real banner keeps the photo behind the words.</p>
        </Card>

        <Card title="Shop footer">
          {has("removeBranding") ? (
            <Switch
              checked={c.poweredBy !== false}
              onChange={(v) => setC({ ...c, poweredBy: v })}
              label="Show “Powered by Tech2Buddy”"
              hint="A small line at the bottom of every page of the shop."
            />
          ) : (
            <Locked feature="removeBranding">Start and Grow stores show a small “Powered by Tech2Buddy” line at the bottom of the shop. Pro can switch it off, from R299 a month.</Locked>
          )}
          <p className="mt-4 border-t border-line pt-3 text-center text-[12px] text-muted">
            {c.poweredBy !== false || !has("removeBranding") ? "Powered by Tech2Buddy" : "Nothing shown"}
          </p>
        </Card>
      </div>
      <SaveBar show={dirty} canSave={!!h.headline.trim() && (!a.on || !!a.text.trim())} onDiscard={() => setC(content)} onSave={() => saveContent(c)} />
    </Page>
  );
}
