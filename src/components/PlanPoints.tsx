import { added, everyPlan, feature, plans, type Plan } from "@/lib/admin/plans";

/** What's in a plan: its limits lined up, then what it adds, one dot each. On the website and the seller's Plan page. */
export default function PlanPoints({ p, soon }: { p: Plan; soon?: boolean }) {
  const before = plans[plans.indexOf(p) - 1];
  const extra = added(p);
  const name = (f: (typeof extra)[number]) => feature(f).name;
  const limits: [string, number | undefined][] = [
    ["Products", p.products],
    ["Staff logins", p.staff],
    ["Discount codes", p.codes],
  ];
  const coming = soon ? extra.filter((f) => feature(f).soon).map(name) : [];
  return (
    <>
      <dl className="space-y-2">
        {limits.map(([label, n]) => (
          <div key={label} className="flex items-baseline justify-between gap-3">
            <dt className="opacity-60">{label}</dt>
            <dd className="font-semibold tabular-nums">{n ?? "Unlimited"}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 border-t border-current/10 pt-5">
        <p className="font-semibold">{before ? `Everything in ${before.name}, plus` : "Everything you need to sell"}</p>
        <Dots items={before ? extra.filter((f) => !feature(f).soon).map(name) : everyPlan} />
      </div>
      {coming.length > 0 && (
        <div className="mt-5">
          <p className="font-semibold">Coming soon</p>
          <Dots items={coming} open />
        </div>
      )}
    </>
  );
}

/** `open`: hollow dots, for what isn't there yet. */
function Dots({ items, open }: { items: string[]; open?: boolean }) {
  return (
    <ul className="mt-3 space-y-2.5">
      {items.map((x) => (
        <li key={x} className="flex gap-3 leading-snug">
          <span aria-hidden className={`mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full ${open ? "border border-current opacity-50" : "bg-blue"}`} />
          <span className={open ? "opacity-60" : ""}>{x}</span>
        </li>
      ))}
    </ul>
  );
}
