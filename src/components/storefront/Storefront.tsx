import { cssVars, sectionInfo, themes, type BrandKit, type Link, type Section } from "@/lib/admin/brand";
import Countdown from "./Countdown";
import Slides from "./Slides";

/**
 * A client's shop, drawn from their brand kit. The same component will render the real
 * shop at their address, so the Design preview is exactly what shoppers get.
 * It sizes itself to the box it's in (container queries), so the same shop shows its phone
 * layout in a phone frame and its computer layout in a wide frame.
 */

export type ShopData = {
  name: string;
  products: { name: string; price: number; compareAt?: number; image?: string; category: string }[];
  categories: { id: string; name: string }[];
  announcement?: string;
  poweredBy: boolean;
};

type Edit = { selected?: string; onSelect?: (key: string) => void; dimmed?: Set<string> };

const rand = (n: number) => "R" + Math.round(n).toLocaleString("en-ZA").replace(/,/g, " ");
const pos = (f: { x: number; y: number }) => `${f.x}% ${f.y}%`;

function Btn({ link, ghost, invert }: { link: Link; ghost?: boolean; invert?: boolean }) {
  return (
    <span
      className={`inline-flex h-11 items-center justify-center px-5 text-[14px] font-semibold [border-radius:var(--s-button)] ${
        ghost
          ? invert
            ? "border border-white/70 text-white"
            : "border border-[var(--s-line)] text-[var(--s-ink)]"
          : invert
            ? "bg-white text-[#111114]"
            : "bg-[var(--s-brand)] text-[var(--s-on-brand)]"
      }`}
    >
      {link.label}
    </span>
  );
}

export default function Storefront({ kit, shop, sections, edit }: { kit: BrandKit; shop: ShopData; sections: Section[]; edit?: Edit }) {
  const theme = themes.find((t) => t.id === kit.theme) ?? themes[0];
  const h = `font-[family-name:var(--s-font-h)] ${theme.heavy ? "font-extrabold" : "font-semibold"} ${theme.upper ? (theme.heavy ? "uppercase tracking-[-0.02em]" : "uppercase tracking-[0.01em]") : "tracking-[-0.03em]"}`;
  const tight = theme.grid; // Street: edge to edge, hairline gaps
  const catOf = (href: string) => new URLSearchParams(href.split("?")[1] ?? "").get("c");
  const wrap = "mx-auto w-full max-w-[1120px] px-4 @3xl:px-8";

  const render = (sec: Section, first: boolean) => {
    switch (sec.type) {
      case "hero": {
        const s = sec.s;
        const center = s.align === "center";
        const tall = { short: "min-h-[300px] @3xl:min-h-[380px]", medium: "min-h-[420px] @3xl:min-h-[540px]", tall: "min-h-[560px] @3xl:min-h-[700px]" }[s.height];
        const words = (invert: boolean, onBrand = false) => (
          <div className={`relative ${center ? "mx-auto text-center" : ""} max-w-[620px]`}>
            {s.eyebrow && (
              <p className={`text-[12px] font-semibold uppercase tracking-[0.18em] ${invert ? "text-white/80" : onBrand ? "opacity-80" : "text-[var(--s-brand-text)]"}`}>{s.eyebrow}</p>
            )}
            <h1 className={`${h} mt-2 text-[clamp(30px,10cqw,64px)] leading-[0.98] [text-wrap:balance]`}>{s.headline}</h1>
            {s.sub && <p className={`mt-3 text-[15px] leading-snug @3xl:text-[18px] ${invert ? "text-white/85" : onBrand ? "opacity-85" : "text-[var(--s-muted)]"}`}>{s.sub}</p>}
            <div className={`mt-6 flex flex-wrap gap-2 ${center ? "justify-center" : ""}`}>
              {s.primary.label &&
                (onBrand ? (
                  <span className="inline-flex h-11 items-center bg-[var(--s-on-brand)] px-5 text-[14px] font-semibold text-[var(--s-brand)] [border-radius:var(--s-button)]">{s.primary.label}</span>
                ) : (
                  <Btn link={s.primary} invert={invert} />
                ))}
              {s.secondary?.label &&
                (onBrand ? (
                  <span className="inline-flex h-11 items-center border border-current px-5 text-[14px] font-semibold [border-radius:var(--s-button)]">{s.secondary.label}</span>
                ) : (
                  <Btn link={s.secondary} ghost invert={invert} />
                ))}
            </div>
          </div>
        );
        if (s.layout === "photo" && s.image)
          return (
            <section className={`relative flex items-end overflow-hidden text-white ${tall} @3xl:items-center`}>
              <Img eager={first} src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos(s.focus) }} />
              <div className="absolute inset-0 bg-black" style={{ opacity: s.overlay / 100 }} />
              <div className={`${wrap} relative py-10`}>{words(true)}</div>
            </section>
          );
        if (s.layout === "split")
          return (
            <section className="@3xl:grid @3xl:grid-cols-2">
              <div className={`relative h-[260px] overflow-hidden bg-[var(--s-tile)] @3xl:h-auto ${tall}`}>
                {s.image ? (
                  <Img eager={first} src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos(s.focus) }} />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-[13px] text-[#6b6b73]">Add a photo</span>
                )}
              </div>
              <div className="flex items-center px-4 py-10 @3xl:px-12">{words(false)}</div>
            </section>
          );
        if (s.layout === "spotlight") {
          const lead = shop.products.find((p) => p.image);
          return (
            <section className="bg-[var(--s-soft)]">
              <div className={`${wrap} grid items-center gap-4 py-10 @3xl:grid-cols-2 @3xl:py-16`}>
                {words(false)}
                {lead?.image && (
                  <Img eager={first} src={lead.image} alt="" className="mx-auto h-56 w-auto object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,.25)] @3xl:h-80" />
                )}
              </div>
            </section>
          );
        }
        return (
          <section className={`flex items-center bg-[var(--s-brand)] text-[var(--s-on-brand)] ${tall}`}>
            <div className={`${wrap} py-10`}>{words(false, true)}</div>
          </section>
        );
      }

      case "categories": {
        const list = sec.s.ids.length ? shop.categories.filter((c) => sec.s.ids.includes(c.id)) : shop.categories;
        if (!list.length) return edit ? <Empty wrap={wrap} text="Your categories show here once you add some." /> : null;
        return (
          <section className={`${wrap} pt-10`}>
            <h2 className={`${h} text-[22px] @3xl:text-[30px]`}>{sec.s.title}</h2>
            <div className="mt-4 grid grid-cols-2 gap-2 @3xl:grid-cols-4 @3xl:gap-3">
              {list.slice(0, 8).map((c) => {
                const img = shop.products.find((p) => p.category === c.id && p.image)?.image;
                return (
                  <div key={c.id} className="relative flex h-28 items-end overflow-hidden bg-[var(--s-tile)] p-3 text-[#111114] [border-radius:var(--s-card)] @3xl:h-44">
                    {img && (
                          <Img src={img} alt="" className="absolute -right-2 top-2 h-24 w-24 object-contain @3xl:h-36 @3xl:w-36" />
                    )}
                    <span className="relative text-[14px] font-semibold">{c.name}</span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "featured": {
        const f = sec.s.from;
        const picks = sec.s.picks ?? [];
        const list = (
          f === "picked" && picks.length
            ? picks.map((n) => shop.products.find((p) => p.name === n)).filter((p): p is ShopData["products"][number] => !!p)
            : shop.products.filter((p) => (f === "all" || f === "picked" ? true : f === "sale" ? !!p.compareAt && p.compareAt > p.price : p.category === f))
        ).slice(0, sec.s.count);
        // shoppers never see an empty row; the seller sees what to do
        if (!list.length) return edit ? <Empty wrap={wrap} text={f === "sale" ? "Products on special show here." : "Your products show here once you add some."} /> : null;
        return (
          <section className={`${wrap} pt-10`}>
            <div className="flex items-baseline justify-between">
              <h2 className={`${h} text-[22px] @3xl:text-[30px]`}>{sec.s.title}</h2>
              <span className="text-[13.5px] font-semibold text-[var(--s-brand-text)]">See all</span>
            </div>
            <div
              className={`mt-4 grid grid-cols-2 ${tight ? "-mx-4 gap-x-px gap-y-6 @3xl:mx-0" : "gap-x-2 gap-y-5 @3xl:gap-x-4"} ${sec.s.count === 6 ? "@3xl:grid-cols-3" : "@3xl:grid-cols-4"}`}
            >
              {list.map((p) => (
                <div key={p.name} className={tight ? "[&>p]:px-3 [&>p]:@3xl:px-0" : ""}>
                  <div className={`relative grid place-items-center bg-[var(--s-tile)] [border-radius:var(--s-card)] ${tight ? "aspect-[4/5]" : "aspect-square"}`}>
                    {p.image && (
                          <Img src={p.image} alt="" className="h-[78%] w-[78%] object-contain" />
                    )}
                    {p.compareAt && p.compareAt > p.price && (
                      <span className="absolute left-2 top-2 bg-[var(--s-brand)] px-2 py-0.5 text-[11px] font-bold text-[var(--s-on-brand)] [border-radius:var(--s-button)]">
                        -{Math.round((1 - p.price / p.compareAt) * 100)}%
                      </span>
                    )}
                  </div>
                  <p className={`mt-2 line-clamp-2 leading-snug ${tight ? "text-[12.5px] font-semibold uppercase tracking-[0.04em]" : "text-[14px] font-medium"}`}>{p.name}</p>
                  <p className="text-[14px]">
                    <span className="font-semibold">{rand(p.price)}</span>
                    {p.compareAt && p.compareAt > p.price && <span className="ml-1.5 text-[var(--s-muted)] line-through">{rand(p.compareAt)}</span>}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );
      }

      case "slides": {
        const s = sec.s;
        if (!s.slides.length) return edit ? <Empty wrap={wrap} text="Add a slide to start your slideshow." /> : null;
        const height = s.height === "tall" ? "h-[560px] @3xl:h-[680px]" : "h-[440px] @3xl:h-[540px]";
        return (
          <Slides count={s.slides.length}>
            {s.slides.map((sl, i) => (
              <div key={i} className={`relative flex w-full shrink-0 snap-start items-end overflow-hidden ${height} ${sl.image ? "text-white" : "bg-[var(--s-brand)] text-[var(--s-on-brand)]"}`}>
                {sl.image && (
                  <>
                    <Img eager={first && i === 0} src={sl.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos(sl.focus) }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" style={{ opacity: Math.min(1, 0.45 + s.overlay / 100) }} />
                  </>
                )}
                <div className={`${wrap} relative pb-14 @3xl:pb-16`}>
                  {sl.eyebrow && <p className="text-[12px] font-semibold uppercase tracking-[0.18em] opacity-85">{sl.eyebrow}</p>}
                  {i === 0 ? (
                    <h1 className={`${h} mt-2 max-w-[700px] text-[clamp(34px,12cqw,84px)] leading-[0.92] [text-wrap:balance]`}>{sl.headline}</h1>
                  ) : (
                    <h2 className={`${h} mt-2 max-w-[700px] text-[clamp(34px,12cqw,84px)] leading-[0.92] [text-wrap:balance]`}>{sl.headline}</h2>
                  )}
                  {sl.button.label && (
                    <span
                      className={`mt-5 inline-flex h-11 items-center px-6 text-[13.5px] font-bold [border-radius:var(--s-button)] ${theme.upper ? "uppercase tracking-[0.06em]" : ""} ${sl.image ? "bg-white text-[#0a0a0a]" : "bg-[var(--s-on-brand)] text-[var(--s-brand)]"}`}
                    >
                      {sl.button.label}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </Slides>
        );
      }

      case "collections": {
        const s = sec.s;
        if (!s.tiles.length) return edit ? <Empty wrap={wrap} text="Add a tile to show your collections." /> : null;
        const cols = s.tiles.length === 3 ? "@3xl:grid-cols-3" : s.tiles.length >= 4 ? "@3xl:grid-cols-4" : "";
        return (
          <section className={`${tight ? "@3xl:mx-auto @3xl:max-w-[1120px] @3xl:px-8" : wrap} pt-10`}>
            {s.title && <h2 className={`${h} ${tight ? "px-4 @3xl:px-0" : ""} text-[22px] @3xl:text-[30px]`}>{s.title}</h2>}
            <div className={`mt-4 grid grid-cols-2 ${tight ? "gap-px" : "gap-2 @3xl:gap-3"} ${cols} ${s.tiles.length === 3 ? "[&>*:first-child]:col-span-2 @3xl:[&>*:first-child]:col-span-1" : ""}`}>
              {s.tiles.map((t, i) => {
                const sample = !t.image ? shop.products.find((p) => p.category === catOf(t.href) && p.image)?.image : undefined;
                return (
                  <div key={i} className={`relative flex aspect-[3/4] items-end overflow-hidden bg-[var(--s-tile)] [border-radius:var(--s-card)] ${t.image ? "text-white" : "text-[#111114]"}`}>
                    {t.image ? (
                      <>
                        <Img src={t.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos(t.focus) }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                      </>
                    ) : (
                      sample && <Img src={sample} alt="" className="absolute inset-x-[18%] top-[12%] h-[58%] w-[64%] object-contain" />
                    )}
                    <span className="relative p-4">
                      <span className={`${h} block text-[20px] leading-none @3xl:text-[24px]`}>{t.label}</span>
                      <span className="mt-1.5 block text-[12.5px] font-semibold opacity-85">Shop now →</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "lookbook": {
        const s = sec.s;
        const photos = edit ? s.photos : s.photos.filter((p) => p.image);
        if (!photos.length) return edit ? <Empty wrap={wrap} text="Add photos to build your lookbook." /> : null;
        return (
          <section className={`${tight ? "@3xl:mx-auto @3xl:max-w-[1120px] @3xl:px-8" : wrap} pt-10`}>
            {s.title && <h2 className={`${h} ${tight ? "px-4 @3xl:px-0" : ""} text-[22px] @3xl:text-[30px]`}>{s.title}</h2>}
            <div className={`mt-4 grid grid-cols-2 ${tight ? "gap-px" : "gap-2 @3xl:gap-3"} ${photos.length % 3 === 0 ? "@3xl:grid-cols-3" : "@3xl:grid-cols-4"}`}>
              {photos.map((ph, i) => (
                <figure key={i}>
                  <div className="relative aspect-[4/5] overflow-hidden bg-[var(--s-tile)] [border-radius:var(--s-card)]">
                    {ph.image ? (
                      <Img src={ph.image} alt={ph.caption} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos(ph.focus) }} />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center font-sans text-[12.5px] normal-case text-[#6b6b73]">Add a photo</span>
                    )}
                  </div>
                  {ph.caption && <figcaption className={`mt-1.5 text-[12.5px] text-[var(--s-muted)] ${tight ? "px-3 @3xl:px-0" : ""}`}>{ph.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        );
      }

      case "imageText": {
        const s = sec.s;
        return (
          <section className={`${wrap} pt-10`}>
            <div className="grid items-center gap-5 @3xl:grid-cols-2 @3xl:gap-12">
              <div className={`relative aspect-[4/3] overflow-hidden bg-[var(--s-tile)] [border-radius:var(--s-card)] ${s.side === "right" ? "@3xl:order-2" : ""}`}>
                {s.image ? (
                  <Img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos(s.focus) }} />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-[13px] text-[#6b6b73]">Add a photo</span>
                )}
              </div>
              <div>
                <h2 className={`${h} text-[26px] leading-tight @3xl:text-[36px]`}>{s.title}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--s-muted)]">{s.text}</p>
                {s.button?.label && (
                  <div className="mt-5">
                    <Btn link={s.button} />
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      }

      case "text": {
        const s = sec.s;
        return (
          <section className={`${wrap} pt-10`}>
            <div className={`${s.tint ? "bg-[var(--s-soft)] p-6 @3xl:p-12" : ""} ${s.align === "center" ? "text-center" : ""} [border-radius:var(--s-card)]`}>
              <h2 className={`${h} text-[24px] @3xl:text-[34px]`}>{s.title}</h2>
              <p className={`mt-3 text-[15px] leading-relaxed opacity-80 @3xl:text-[17px] ${s.align === "center" ? "mx-auto max-w-[640px]" : "max-w-[720px]"}`}>{s.text}</p>
            </div>
          </section>
        );
      }

      case "countdown": {
        const s = sec.s;
        return (
          <section className={`${wrap} pt-10`}>
            <div className="flex flex-col gap-5 bg-[var(--s-brand)] p-6 text-[var(--s-on-brand)] [border-radius:var(--s-card)] @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:p-10">
              <div>
                <h2 className={`${h} text-[24px] @3xl:text-[32px]`}>{s.title}</h2>
                {s.text && <p className="mt-2 text-[15px] opacity-85">{s.text}</p>}
              </div>
              <div className="flex flex-col gap-4 @3xl:items-end">
                <Countdown ends={s.ends} />
                {s.button?.label && (
                  <span className="inline-flex h-11 w-fit items-center bg-[var(--s-on-brand)] px-5 text-[14px] font-semibold text-[var(--s-brand)] [border-radius:var(--s-button)]">{s.button.label}</span>
                )}
              </div>
            </div>
          </section>
        );
      }

      case "reviews":
        return (
          <section className={`${wrap} pt-10`}>
            <h2 className={`${h} text-[22px] @3xl:text-[30px]`}>{sec.s.title}</h2>
            <div className="-mx-4 mt-4 flex touch-pan-x touch-pan-y snap-x snap-mandatory gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 [scrollbar-width:none] @3xl:mx-0 @3xl:grid @3xl:grid-cols-3 @3xl:gap-4 @3xl:overflow-visible @3xl:px-0">
              {sec.s.items.map((r, i) => (
                <figure key={i} className="w-[82%] shrink-0 snap-start border border-[var(--s-line)] p-4 @3xl:w-auto [border-radius:var(--s-card)] @3xl:p-6">
                  <p className="text-[14px] tracking-[0.15em] text-[var(--s-brand-text)]" aria-label={`${r.stars} out of 5`}>
                    {"★".repeat(r.stars)}
                    <span className="opacity-25">{"★".repeat(5 - r.stars)}</span>
                  </p>
                  <blockquote className="mt-2 text-[14.5px] leading-snug">{r.quote}</blockquote>
                  <figcaption className="mt-2 text-[12.5px] text-[var(--s-muted)]">{r.who}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        );

      case "delivery":
        return (
          <section className={`${wrap} pt-10`}>
            <div className="grid divide-y divide-[var(--s-line)] border-y border-[var(--s-line)] @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-y-0">
              {sec.s.items.map((d, i) => (
                <div key={i} className="flex items-center gap-3 py-4 @3xl:px-6">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--s-soft)] text-[14px] font-bold text-[var(--s-brand-text)]">✓</span>
                  <span>
                    <span className="block text-[14px] font-semibold">{d.title}</span>
                    <span className="block text-[13px] text-[var(--s-muted)]">{d.text}</span>
                  </span>
                </div>
              ))}
            </div>
          </section>
        );

      case "faq":
        return (
          <section className={`${wrap} pt-10`}>
            <div className="@3xl:grid @3xl:grid-cols-[1fr_2fr] @3xl:gap-12">
              <h2 className={`${h} text-[22px] @3xl:text-[30px]`}>{sec.s.title}</h2>
              <div className="mt-2 divide-y divide-[var(--s-line)] @3xl:mt-0">
                {sec.s.items.map((f, i) => (
                  <details key={i} className="group py-3.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14.5px] font-medium">
                      {f.q}
                      <span className="text-[18px] text-[var(--s-muted)] transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--s-muted)]">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        );

      case "newsletter":
        return (
          <section className={`${wrap} pt-10`}>
            <div className="bg-[var(--s-surface)] p-6 text-center [border-radius:var(--s-card)] @3xl:p-12">
              <h2 className={`${h} text-[24px] @3xl:text-[32px]`}>{sec.s.title}</h2>
              <p className="mx-auto mt-2 max-w-[460px] text-[14.5px] text-[var(--s-muted)]">{sec.s.text}</p>
              <div className="mx-auto mt-5 flex max-w-[420px] gap-2">
                <span className="flex h-11 min-w-0 flex-1 items-center border border-[var(--s-line)] bg-[var(--s-bg)] px-4 text-[14px] text-[var(--s-muted)] [border-radius:var(--s-button)]">Your email</span>
                <span className="inline-flex h-11 items-center bg-[var(--s-brand)] px-5 text-[14px] font-semibold text-[var(--s-on-brand)] [border-radius:var(--s-button)]">{sec.s.button}</span>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div style={cssVars(kit) as React.CSSProperties} className="@container min-h-full bg-[var(--s-bg)] pb-8 font-[family-name:var(--s-font-b)] text-[var(--s-ink)]">
      <div className={kit.sticky ? "sticky top-0 z-20" : ""}>
        {shop.announcement &&
          (theme.marquee ? (
            <div className="overflow-hidden bg-[var(--s-ink)] py-2 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[var(--s-bg)]" aria-label={shop.announcement}>
              <style>{`@keyframes s-marquee{to{transform:translateX(-50%)}}`}</style>
              <div className="flex w-max animate-[s-marquee_22s_linear_infinite] motion-reduce:animate-none" aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                  <span key={i} className="px-6">
                    {shop.announcement}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="bg-[var(--s-brand)] px-4 py-2 text-center text-[12px] font-medium text-[var(--s-on-brand)]">{shop.announcement}</p>
          ))}
        <header className="border-b border-[var(--s-line)] bg-[var(--s-bg)]">
          <div className={`${wrap} flex h-14 items-center gap-3 @3xl:h-16 ${kit.header === "center" ? "justify-between" : ""}`}>
            {kit.header === "center" && <Icon d="M4 7h16M4 12h16M4 17h16" />}
            <span className={`flex min-w-0 items-center ${kit.header === "left" ? "flex-1" : ""}`}>
              {kit.logo ? (
                <Img src={kit.logo} alt={shop.name} className="h-8 max-w-[150px] object-contain @3xl:h-9" />
              ) : (
                <span className={`${h} truncate text-[19px]`}>{shop.name}</span>
              )}
            </span>
            {kit.header === "left" && (
              <nav className="hidden gap-6 text-[14px] font-medium @3xl:flex">
                {shop.categories.slice(0, 4).map((c) => (
                  <span key={c.id}>{c.name}</span>
                ))}
              </nav>
            )}
            <span className="flex items-center gap-3">
              <Icon d="m21 21-4.3-4.3M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" />
              <span className="relative">
                <Icon d="M5 7h14l-1 13H6L5 7Zm3 0V6a4 4 0 0 1 8 0v1" />
                <span className="absolute -right-1.5 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--s-brand)] px-1 text-[9.5px] font-bold text-[var(--s-on-brand)]">2</span>
              </span>
              {kit.header === "left" && <Icon d="M4 7h16M4 12h16M4 17h16" className="@3xl:hidden" />}
            </span>
          </div>
          {kit.header === "center" && (
            <nav className="hidden justify-center gap-7 pb-3 text-[14px] font-medium @3xl:flex">
              {shop.categories.slice(0, 5).map((c) => (
                <span key={c.id}>{c.name}</span>
              ))}
            </nav>
          )}
        </header>
      </div>

      {sections.map((sec, i) => {
        const lazy = i > 1 ? "[content-visibility:auto] [contain-intrinsic-size:auto_520px]" : "";
        return edit?.onSelect ? (
          <div
            key={sec.key}
            role="button"
            tabIndex={0}
            onClick={() => edit.onSelect?.(sec.key)}
            onKeyDown={(e) => e.key === "Enter" && edit.onSelect?.(sec.key)}
            className={`relative cursor-pointer outline-offset-[-3px] ${lazy} ${edit.selected === sec.key ? "outline outline-[3px] outline-[#2f5bff]" : "hover:outline hover:outline-2 hover:outline-[#2f5bff]/50"} ${edit.dimmed?.has(sec.key) ? "opacity-40" : ""}`}
          >
            {edit.selected === sec.key && (
              <span className="absolute left-2 top-2 z-10 rounded-md bg-[#2f5bff] px-2 py-0.5 font-sans text-[11px] font-semibold normal-case tracking-normal text-white">
                {sectionInfo[sec.type].name}
                {edit.dimmed?.has(sec.key) ? " · not showing now" : ""}
              </span>
            )}
            {render(sec, i === 0)}
          </div>
        ) : (
          <div key={sec.key} className={lazy}>
            {render(sec, i === 0)}
          </div>
        );
      })}

      <footer className="mt-12 border-t border-[var(--s-line)] pt-8 text-[13px] text-[var(--s-muted)]">
        <div className={`${wrap} @3xl:flex @3xl:items-start @3xl:justify-between`}>
          <p className={`${h} text-[17px] text-[var(--s-ink)]`}>{shop.name}</p>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 @3xl:mt-0">
            <span>Shop</span>
            <span>Delivery</span>
            <span>Returns</span>
            <span>Contact</span>
          </p>
        </div>
        <div className={`${wrap} mt-5`}>
          <p>Visa · Mastercard · Instant EFT</p>
          {shop.poweredBy && <p className="mt-2 text-[11.5px]">Powered by Tech2Buddy</p>}
        </div>
      </footer>
    </div>
  );
}

function Empty({ wrap, text }: { wrap: string; text: string }) {
  return (
    <section className={`${wrap} pt-10`}>
      <p className="border border-dashed border-[var(--s-line)] px-4 py-6 text-center font-sans text-[13.5px] text-[var(--s-muted)] [border-radius:var(--s-card)]">{text}</p>
    </section>
  );
}

/** Photos load as they scroll into view (saves data on phones); the top banner loads first. */
function Img({ eager, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img loading={eager ? "eager" : "lazy"} decoding="async" fetchPriority={eager ? "high" : "auto"} {...props} />;
}

function Icon({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-[22px] w-[22px] shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
