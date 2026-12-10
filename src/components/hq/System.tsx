"use client";

import Link from "next/link";
import { Btn, Card, Empty, Page } from "@/components/admin/ui";
import { retryJob, useHq } from "@/lib/hq/store";
import type { Job } from "@/lib/hq/types";
import { ago } from "@/lib/when";
import { listCls, useView, Views } from "./parts";
import { Backups, Domains, Services } from "./SystemExtras";

/** Alerts, emails and payment messages that didn't get through. */
export default function System() {
  const { jobs, stores } = useHq();
  const [view, setView] = useView(["working", "failed", "more"]);
  const failed = jobs.filter((j) => j.state === "failed");
  const done = jobs.filter((j) => j.state === "done");
  const item = (j: Job) => (
    <li key={j.id} className="flex items-center gap-4 px-4 py-3.5 md:px-5">
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-medium">{j.kind}</span>
        <span className="block text-[13px] text-muted">{j.error}</span>
        <span className="mt-0.5 block text-[13px] text-muted">
          <Link href={`/hq/stores/view?id=${j.storeId}`} className="text-blue">
            {stores.find((s) => s.id === j.storeId)?.name ?? "A store"}
          </Link>{" "}
          · {ago(j.at)} · tried {j.tries === 1 ? "once" : `${j.tries} times`}
        </span>
      </span>
      {j.state === "failed" && <Btn onClick={() => retryJob(j.id)}>Try again</Btn>}
    </li>
  );
  return (
    <Page title="System" sub="What's working, and what didn't get through.">
      <Views
        value={view}
        onChange={setView}
        items={[
          { v: "working", label: "Working" },
          { v: "failed", label: "Failed", n: failed.length },
          { v: "more", label: "Addresses and backups" },
        ]}
      >
        {view === "working" && <Services />}
        {view === "failed" && (
          <div className="space-y-3 md:space-y-4">
            <Card title="Alerts, emails and payments" flush>
              {failed.length ? <ul className={listCls}>{failed.map(item)}</ul> : <Empty>Everything got through.</Empty>}
            </Card>
            {done.length > 0 && (
              <Card title="Fixed" flush>
                <ul className={listCls}>{done.map(item)}</ul>
              </Card>
            )}
          </div>
        )}
        {view === "more" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            <Domains />
            <Backups />
          </div>
        )}
      </Views>
    </Page>
  );
}
