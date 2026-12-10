"use client";

import { Card, Empty, Page } from "@/components/admin/ui";
import { starterOf } from "@/lib/admin/starters";
import { funnel, salesOf, standing, stepNames, stepsLeft } from "@/lib/hq/figures";
import { useHq } from "@/lib/hq/store";
import { rand, sum } from "@/lib/money";
import { ago } from "@/lib/when";
import { Offers, WhyLeft } from "./GrowthExtras";
import { Figures, listCls, Row, useNow, useView, Views } from "./parts";

const DAY = 86_400_000;

/** Who joins, how far they get, and who needs a push. */
export default function Growth() {
  const { stores } = useHq();
  const now = useNow();
  const [view, setView] = useView(["join", "push", "offers"]);
  const age = (iso: string) => (now - new Date(iso).getTime()) / DAY;
  const joined = stores.filter((s) => age(s.createdAt) <= 30).length;
  const before = stores.filter((s) => age(s.createdAt) > 30 && age(s.createdAt) <= 60).length;
  const steps = funnel(stores);
  const stuck = stores.filter((s) => s.status === "setup").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const quiet = stores.filter((s) => standing(s, now) === "quiet");
  const trades = [...new Set(stores.map((s) => s.trade))]
    .map((t) => {
      const on = stores.filter((s) => s.trade === t);
      return { name: starterOf(t).name, n: on.length, sold: sum(on.map((s) => salesOf(s))) };
    })
    .sort((a, b) => b.sold - a.sold);

  return (
    <Page title="Growth" sub="Who joins, and how far they get.">
      <Figures
        items={[
          { label: "Joined, 30 days", value: joined, sub: `${before} the month before` },
          { label: "Made a sale", value: `${Math.round((steps[4].n / Math.max(1, steps[0].n)) * 100)}%`, sub: "of every store that joined" },
          { label: "Still setting up", value: stuck.length },
          { label: "Gone quiet", value: quiet.length, sub: "no sale in two weeks" },
        ]}
      />
      <Views
        value={view}
        onChange={setView}
        items={[
          { v: "join", label: "New stores" },
          { v: "push", label: "Need a push", n: stuck.length + quiet.length },
          { v: "offers", label: "Offers" },
        ]}
      >
        {view === "join" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            <Card title="How far new stores get">
              <ul className="space-y-3.5">
                {steps.map((x) => (
                  <li key={x.label}>
                    <div className="flex justify-between text-[14px]">
                      <span className="font-medium">{x.label}</span>
                      <span className="tabular-nums text-muted">{x.n}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-black/[0.06] dark:bg-white/10">
                      <div className="h-full rounded-full bg-blue" style={{ width: `${(x.n / Math.max(1, steps[0].n)) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="What they sell, 30 days">
              <ul className="space-y-3">
                {trades.map((t) => (
                  <li key={t.name} className="flex justify-between gap-3 text-[14px]">
                    <span>
                      <span className="font-medium">{t.name}</span> <span className="text-muted">{t.n}</span>
                    </span>
                    <span className="tabular-nums">{rand(t.sold)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
        {view === "push" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            <Card title="Help them finish" flush>
              {stuck.length ? (
                <ul className={listCls}>
                  {stuck.map((s) => (
                    <Row key={s.id} href={`/hq/stores/view?id=${s.id}`} title={s.name} sub={`Next: ${stepNames[stepsLeft(s)[0] ?? "delivery"]}`} end={<span className="text-[13px] text-muted">{ago(s.createdAt)}</span>} />
                  ))}
                </ul>
              ) : (
                <Empty>Every store is open.</Empty>
              )}
            </Card>
            <Card title="Gone quiet" flush>
              {quiet.length ? (
                <ul className={listCls}>
                  {quiet.map((s) => (
                    <Row key={s.id} href={`/hq/stores/view?id=${s.id}`} title={s.name} sub={s.owner.name} end={<span className="text-[13px] text-muted">seen {ago(s.lastSeen)}</span>} />
                  ))}
                </ul>
              ) : (
                <Empty>Every open store sold something.</Empty>
              )}
            </Card>
          </div>
        )}
        {view === "offers" && (
          <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-2">
            <Offers />
            <WhyLeft />
          </div>
        )}
      </Views>
    </Page>
  );
}
