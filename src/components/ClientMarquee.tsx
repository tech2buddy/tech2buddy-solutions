import { clients } from "@/lib/work";

/**
 * Home page: the companies we've worked with, drifting past in two rows going opposite ways.
 * Logos show in grey and come into colour on hover; the rows pause while you hover.
 * Fill `clients` in src/lib/work.ts (logos go in /public/clients). While it's empty, nothing shows,
 * so the site never claims a client it doesn't have.
 */

type Client = (typeof clients)[number];

function Item({ c }: { c: Client }) {
  return (
    <li className="flex h-16 shrink-0 items-center rounded-2xl bg-surface px-6 md:h-20 md:px-8" title={c.name}>
      {c.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={c.logo}
          alt={c.name}
          className="h-7 w-auto max-w-[140px] object-contain opacity-60 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 md:h-9"
        />
      ) : (
        <span className="flex items-center gap-3 whitespace-nowrap">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-white text-[13px] font-semibold text-ink/60">
            {c.name
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase()}
          </span>
          <span className="text-[17px] font-semibold tracking-tight text-ink/60 md:text-lg">{c.name}</span>
        </span>
      )}
    </li>
  );
}

function Row({ list, reverse = false }: { list: Client[]; reverse?: boolean }) {
  // enough copies that one half is always wider than the screen, then the whole thing twice for a seamless loop
  const half: Client[] = [];
  while (half.length < 8) half.push(...list);
  return (
    <div className="marquee-mask overflow-hidden">
      <ul className={`marquee-row flex w-max gap-3 ${reverse ? "animate-marquee-rev" : "animate-marquee"}`}>
        {[...half, ...half].map((c, i) => (
          <Item key={i} c={c} />
        ))}
      </ul>
    </div>
  );
}

export default function ClientMarquee() {
  if (!clients.length) return null;
  // split into two rows once there are enough names; otherwise both rows show everyone, offset
  const top = clients.length >= 6 ? clients.filter((_, i) => i % 2 === 0) : clients;
  const bottom = clients.length >= 6 ? clients.filter((_, i) => i % 2 === 1) : [...clients].reverse();
  return (
    <section className="pt-20 md:pt-28" aria-labelledby="clients-heading">
      <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-2 px-5 md:flex-row md:items-end md:px-8">
        <h2 id="clients-heading" className="font-display text-2xl font-semibold tracking-[-0.03em] md:text-[28px]">
          Trusted by teams across South Africa
        </h2>
        <p className="text-[15px] text-muted">Companies and organisations we&apos;ve built for and supplied.</p>
      </div>
      <div className="mt-8 space-y-3 md:mt-10">
        <Row list={top} />
        <Row list={bottom} reverse />
      </div>
    </section>
  );
}
