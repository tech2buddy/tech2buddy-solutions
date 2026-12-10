"use client";

import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useAdmin, notify } from "@/lib/admin/store";
import {
  contrast,
  defaultKit,
  fonts,
  isHex,
  isLive,
  migrateKit,
  newKey,
  newSection,
  clock,
  palette,
  radius,
  sectionInfo,
  swatches,
  themes,
  type BrandKit,
  type Link,
  type Section,
  type SectionSettings,
  type SectionType,
} from "@/lib/admin/brand";
import Storefront, { type ShopData } from "@/components/storefront/Storefront";
import { applyStarter, clothing, starterOf, starters, type TradeId } from "@/lib/admin/starters";
import { demoClient } from "@/lib/admin/client";
import { isOurs, to } from "@/lib/admin/place";
import { Card, Modal, Page, SaveBar, Switch, Tabs, inputCls } from "./ui";
import { Locked, usePlan } from "./Plan";

/**
 * Design: a theme, your brand, and your home page built from sections you add, edit,
 * reorder, hide and schedule, with the shop updating live on a phone or a computer.
 * DEMO: saved in this browser; later it's saved per store and the real shop reads it.
 */

/** The shop only redraws when the design, the products or the selected section change. */
const ShopPreview = memo(function ShopPreview({ kit, shop, all, open, onSelect }: { kit: BrandKit; shop: ShopData; all: boolean; open: string | null; onSelect: (key: string) => void }) {
  const shown = kit.sections.filter((s) => s.on && (all || sectionInfo[s.type].basic));
  const dimmed = new Set(shown.filter((s) => !isLive(s, today())).map((s) => s.key));
  return <Storefront kit={kit} shop={shop} sections={shown} edit={{ selected: open ?? undefined, onSelect, dimmed }} />;
});

// our own shop and the demo client each keep their own design
const key = () => (isOurs() ? "t2b-brand-demo" : "t2b-client-brand-demo");
const firstKit = () => (isOurs() ? defaultKit : applyStarter(defaultKit, demoClient.trade, true));
const listeners = new Set<() => void>();
let cached: BrandKit | null = null;

function readKit(): BrandKit {
  if (cached) return cached;
  try {
    const raw = localStorage.getItem(key());
    cached = raw ? migrateKit(JSON.parse(raw)) : firstKit();
  } catch {
    cached = firstKit();
  }
  return cached;
}
function saveKit(k: BrandKit) {
  try {
    localStorage.setItem(key(), JSON.stringify(k));
    cached = k;
    listeners.forEach((f) => f());
    notify("Published. Your shop has the new look.");
    return true;
  } catch {
    notify("Couldn't save: your photos are too big for this demo. Try smaller ones.");
    return false;
  }
}
const useKit = () =>
  useSyncExternalStore(
    (f) => (listeners.add(f), () => listeners.delete(f)),
    readKit,
    () => defaultKit,
  );

/** Shrink an image to `max` px on its longest side, so it stays light on phones and data. */
function shrink(file: File, max: number, type: "image/png" | "image/jpeg"): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL(type, 0.82));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/** The strongest colour in a logo: skips white, black and greys. */
function logoColour(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 48;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 48, 48);
      const d = ctx.getImageData(0, 0, 48, 48).data;
      let best: number[] | null = null;
      let bestScore = 0;
      for (let i = 0; i < d.length; i += 4) {
        const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
        if (a < 200) continue;
        const max = Math.max(r, g, b);
        const sat = max === 0 ? 0 : (max - Math.min(r, g, b)) / max;
        const score = sat * (max / 255);
        if (sat > 0.35 && max > 60 && score > bestScore) {
          bestScore = score;
          best = [r, g, b];
        }
      }
      resolve(best ? "#" + best.map((v) => v.toString(16).padStart(2, "0")).join("") : null);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

const today = () => new Date().toISOString().slice(0, 10);

export default function Design() {
  const saved = useKit();
  const { products, categories, content, settings } = useAdmin();
  const { has } = usePlan();
  const all = has("themes");

  // the kit being edited, with undo/redo
  const [hist, setHist] = useState<{ past: BrandKit[]; now: BrandKit; next: BrandKit[] }>({ past: [], now: saved, next: [] });
  const k = hist.now;
  // the saved design arrives after the page loads: pick it up if nothing has been changed yet
  const [base, setBase] = useState(saved);
  if (saved !== base) {
    setBase(saved);
    if (!hist.past.length && hist.now === base) setHist({ past: [], now: saved, next: [] });
  }
  // typing a word or dragging a slider is one undo step, not one per letter
  const lastEdit = useRef(0);
  const set = (x: Partial<BrandKit>) => {
    const t = clock();
    const merge = t - lastEdit.current < 600;
    lastEdit.current = t;
    setHist((h) => (merge && h.past.length ? { ...h, now: { ...h.now, ...x }, next: [] } : { past: [...h.past.slice(-49), h.now], now: { ...h.now, ...x }, next: [] }));
  };
  const undo = () => setHist((h) => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], next: [h.now, ...h.next] } : h));
  const redo = () => setHist((h) => (h.next.length ? { past: [...h.past, h.now], now: h.next[0], next: h.next.slice(1) } : h));
  const dirty = k !== saved; // compared by reference: no re-reading big photos on every key press

  const [tab, setTab] = useState<"page" | "brand">("page");
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [device, setDevice] = useState<"phone" | "computer">("phone");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement)?.closest("input,textarea")) return;
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        setHist((h) =>
          e.shiftKey
            ? h.next.length
              ? { past: [...h.past, h.now], now: h.next[0], next: h.next.slice(1) }
              : h
            : h.past.length
              ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], next: [h.now, ...h.next] }
              : h,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ownBranding = has("removeBranding");
  // Until a seller adds products, the preview shows samples for what they sell.
  // DEMO: the demo catalogue is tech, so other kinds of shop use their samples. Once stores are
  // real, a seller's own products show whenever they have any.
  const trade = k.trade;
  const shop = useMemo(() => {
    const starter = starterOf(trade);
    const own = products.filter((p) => p.status === "active" && p.image);
    const samples = trade !== "tech" || own.length === 0;
    return {
      samples,
      name: settings.store.name || "Your shop",
      products: samples
        ? starter.samples
        : own.slice(0, 12).map((p) => ({ name: p.name, price: p.price, compareAt: p.compareAt, image: p.image, category: p.category })),
      categories: samples ? starter.categories : categories.map((c) => ({ id: c.id, name: c.name })),
      announcement: content.announcement.on ? content.announcement.text : undefined,
      poweredBy: content.poweredBy !== false || !ownBranding,
    };
  }, [trade, settings.store.name, products, categories, content.announcement, content.poweredBy, ownBranding]);


  // sections ----------------------------------------------------------------------------
  const locked = (s: Section) => !all && !sectionInfo[s.type].basic;

  const patch = (key: string, x: Partial<Section>) => set({ sections: k.sections.map((s) => (s.key === key ? ({ ...s, ...x } as Section) : s)) });
  const patchS: PatchS = (sec, x) => patch(sec.key, { s: { ...sec.s, ...x } } as Partial<Section>);
  const move = (i: number, by: number) => {
    const s = [...k.sections];
    const j = i + by;
    if (j < 0 || j >= s.length) return;
    [s[i], s[j]] = [s[j], s[i]];
    set({ sections: s });
  };
  const remove = (key: string) => {
    set({ sections: k.sections.filter((s) => s.key !== key) });
    setOpen(null);
    notify("Section removed. Press Undo to bring it back.");
  };
  const duplicate = (sec: Section) => {
    const copy = { ...structuredClone(sec), key: newKey(sec.type) };
    const i = k.sections.findIndex((s) => s.key === sec.key);
    set({ sections: [...k.sections.slice(0, i + 1), copy, ...k.sections.slice(i + 1)] });
    setOpen(copy.key);
  };
  const add = (type: SectionType) => {
    const sec = newSection(type);
    const at = open ? k.sections.findIndex((s) => s.key === open) + 1 : k.sections.length;
    set({ sections: [...k.sections.slice(0, at), sec, ...k.sections.slice(at)] });
    setAdding(false);
    setOpen(sec.key);
    setTab("page");
  };
  const select = (key: string) => {
    setTab("page");
    setOpen(key);
    setView("edit");
    requestAnimationFrame(() => document.getElementById("sec-" + key)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  const [clothesOpen, setClothesOpen] = useState(false);
  const showClothes = clothesOpen || !!starterOf(k.trade).group;
  const pickTrade = (id: TradeId) => {
    if (id === k.trade) return;
    lastEdit.current = 0; // its own undo step
    set(applyStarter(k, id, all));
    setOpen(null);
    notify(`Switched to ${starterOf(id).name.replace(/ and .*/, "")}. Undo goes back.`);
  };

  const onLogo = async (file?: File) => {
    if (!file) return;
    try {
      const logo = await shrink(file, 320, "image/png");
      const colour = await logoColour(logo);
      set(colour ? { logo, color: colour } : { logo });
      if (colour) notify("Picked your brand colour from the logo.");
    } catch {
      notify("That file isn't an image we can read. Try a PNG or JPG.");
    }
  };

  const choice = (on: boolean) => `a-press rounded-2xl p-3 text-left ring-1 transition ${on ? "ring-2 ring-ink dark:ring-white" : "ring-black/10 hover:ring-black/25 dark:ring-white/15"}`;

  // preview -----------------------------------------------------------------------------
  // the preview catches up a moment after typing, so the fields never lag on slower phones
  const dk = useDeferredValue(k);
  const selectRef = useRef(select);
  useEffect(() => {
    selectRef.current = select;
  });
  const [onSelect] = useState(() => (key: string) => selectRef.current(key));
  const store = <ShopPreview kit={dk} shop={shop} all={all} open={open} onSelect={onSelect} />;
  const preview = (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2 max-lg:hidden">
        <Tabs value={device} onChange={setDevice} items={[{ v: "phone", label: "Phone" }, { v: "computer", label: "Computer" }]} />
        <span className="flex gap-1">
          <IconBtn label="Undo" d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" onClick={undo} disabled={!hist.past.length} />
          <IconBtn label="Redo" d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" onClick={redo} disabled={!hist.next.length} />
        </span>
      </div>
      {shop.samples && <p className="mb-2 text-center text-[12.5px] text-muted">Showing sample products until you add your own.</p>}
      {device === "phone" ? (
        <div className="mx-auto max-w-full overflow-hidden rounded-2xl ring-1 ring-black/10 dark:ring-white/15 sm:w-[340px] sm:rounded-[46px] sm:bg-[#111] sm:p-[10px] sm:shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)] sm:ring-0">
          <div
            className="relative flex h-[calc(100svh-230px)] min-h-[420px] flex-col overflow-hidden sm:h-[min(680px,calc(100svh-150px))] sm:min-h-[520px] sm:rounded-[36px]"
            style={{ background: (themes.find((t) => t.id === dk.theme) ?? themes[0]).bg }}
          >
            {/* the status bar: its own strip, so the shop's top bar sticks below it */}
            <div className="relative hidden h-9 shrink-0 sm:block">
              <div className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-[#111]" />
            </div>
            <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
              {store}
            </div>
          </div>
        </div>
      ) : (
        <Scaled>{store}</Scaled>
      )}
      <p className="mt-3 text-center text-[12.5px] text-muted max-lg:hidden">Tap any part of the shop to edit it.</p>
    </div>
  );

  const current = k.sections.find((s) => s.key === open);

  return (
    <Page title="Design" sub="Make your shop look like your brand.">
      {/* phones: one switch for what you edit and the preview */}
      <div className="sticky top-12 z-20 -mx-4 mb-4 flex items-center justify-between gap-2 bg-surface px-4 pb-2 pt-1 md:top-0 lg:hidden">
        <Tabs
          value={view === "preview" ? "preview" : tab}
          onChange={(v) => {
            if (v === "preview") setView("preview");
            else {
              setTab(v);
              setView("edit");
            }
          }}
          items={[
            { v: "page", label: "Page" },
            { v: "brand", label: "Brand" },
            { v: "preview", label: "Preview" },
          ]}
        />
        <span className="flex">
          {view === "preview" && (
            <IconBtn
              label={device === "phone" ? "See it on a computer" : "See it on a phone"}
              d={device === "phone" ? "M4 6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v9H4V6ZM2 18h20" : "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm3 15h2"}
              onClick={() => setDevice(device === "phone" ? "computer" : "phone")}
            />
          )}
          <IconBtn label="Undo" d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" onClick={undo} disabled={!hist.past.length} />
          <IconBtn label="Redo" d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" onClick={redo} disabled={!hist.next.length} />
        </span>
      </div>

      <div className={`grid gap-6 lg:items-start ${device === "computer" ? "lg:grid-cols-[360px_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_360px]"}`}>
        <div className={`space-y-4 ${view === "preview" ? "max-lg:hidden" : ""}`}>
          <div className="max-lg:hidden">
            <Tabs value={tab} onChange={setTab} items={[{ v: "page", label: "Home page" }, { v: "brand", label: "Look and brand" }]} />
          </div>

          {tab === "page" && (
            <>
              <Card
                title="Sections"
                action={
                  <button type="button" onClick={() => setAdding(true)} className="a-press rounded-full bg-ink px-3.5 py-1.5 text-[13.5px] font-semibold text-white dark:bg-white dark:text-ink">
                    + Add section
                  </button>
                }
              >
                <ul className="-mx-1 space-y-1">
                  {k.sections.map((s, i) => {
                    const info = sectionInfo[s.type];
                    const lock = locked(s);
                    const isOpen = open === s.key;
                    const status = lock ? "On Grow and Pro" : !s.on ? "Hidden" : !isLive(s, today()) ? (s.from && today() < s.from ? `Starts ${s.from}` : "Schedule ended") : "";
                    return (
                      <li key={s.key} id={"sec-" + s.key} className={`rounded-2xl ${isOpen ? "bg-black/[0.035] ring-1 ring-black/10 dark:bg-white/[0.06] dark:ring-white/15" : ""}`}>
                        <div className="flex items-center gap-1 px-1 py-1">
                          <span className="flex max-md:flex-row md:flex-col">
                            <IconBtn small label={`Move ${info.name} up`} d="m6 15 6-6 6 6" onClick={() => move(i, -1)} disabled={i === 0} />
                            <IconBtn small label={`Move ${info.name} down`} d="m6 9 6 6 6-6" onClick={() => move(i, 1)} disabled={i === k.sections.length - 1} />
                          </span>
                          <button type="button" onClick={() => setOpen(isOpen ? null : s.key)} className={`min-w-0 flex-1 rounded-xl px-2 py-2 text-left ${!s.on || lock ? "opacity-50" : ""}`}>
                            <span className="block truncate text-[14px] font-medium">{label(s)}</span>
                            <span className="block truncate text-[12.5px] text-muted">{status || info.name}</span>
                          </button>
                          <IconBtn
                            label={s.on ? `Hide ${info.name}` : `Show ${info.name}`}
                            d={s.on ? "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" : "M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.3 2 12 2 12s3.6 7 10 7c1.9 0 3.5-.6 4.9-1.4M9.9 9.9a3 3 0 0 0 4.2 4.2"}
                            onClick={() => patch(s.key, { on: !s.on })}
                            disabled={lock}
                          />
                        </div>
                        {isOpen && current && (
                          <div className="space-y-4 border-t border-black/[0.06] px-3 pb-4 pt-4 dark:border-white/[0.08]">
                            {lock && <p className="text-[13.5px] text-muted">This section is on Grow and Pro. You can set it up now; it shows once you upgrade.</p>}
                            <SectionEditor sec={current} patchS={patchS} categories={shop.categories} products={shop.products} />
                            <Schedule key={current.key} sec={current} patch={patch} />
                            <div className="flex flex-wrap gap-2 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
                              {sectionInfo[current.type].many && <SmallBtn onClick={() => duplicate(current)}>Duplicate</SmallBtn>}
                              <SmallBtn onClick={() => remove(current.key)} danger>
                                Remove
                              </SmallBtn>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Card>
              {!all && <Locked feature="themes">Start stores get the Clean theme with banners, categories, products, image with text and text. Grow unlocks all 4 themes and every section, from R149 a month.</Locked>}
            </>
          )}

          {tab === "brand" && (
            <>
              <Card title="What you sell">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                  {starters.map((st) => {
                    if (st.group && st.id !== clothing[0].id) return null;
                    const isClothes = !!st.group;
                    const on = isClothes ? showClothes : k.trade === st.id && !showClothes;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => (isClothes ? setClothesOpen(true) : (setClothesOpen(false), pickTrade(st.id)))}
                        className={choice(on)}
                      >
                        <span className="block text-[14px] font-semibold leading-snug">
                          <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-[1px]" style={{ background: st.look.color }} />
                          {isClothes ? "Clothing and shoes" : st.name}
                        </span>
                        <span className="mt-1 block text-[12px] leading-snug text-muted">{isClothes ? "Streetwear, formal, boutique and more" : st.hint}</span>
                      </button>
                    );
                  })}
                </div>
                {showClothes && (
                  <div className="mt-4 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                    <p className="text-[13.5px] font-medium">What kind of clothes?</p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                      {clothing.map((st) => (
                        <button key={st.id} type="button" onClick={() => pickTrade(st.id)} className={choice(k.trade === st.id)}>
                          <span className="block text-[14px] font-semibold leading-snug">
                            <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-[1px]" style={{ background: st.look.color }} />
                            {st.name}
                          </span>
                          <span className="mt-1 block text-[12px] leading-snug text-muted">{st.hint}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <p className="mt-3 text-[12.5px] text-muted">This gives you a starting look, words and sections for your kind of shop. Change anything after.</p>
              </Card>

              <Card title="Theme">
                <div className="grid grid-cols-2 gap-2.5">
                  {themes.map((t) => {
                    const lock = !all && t.id !== "clean";
                    const p = palette(k.color, t);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={lock}
                        onClick={() => set({ theme: t.id, font: t.font, corners: t.corners })}
                        className={`${choice(k.theme === t.id)} disabled:cursor-not-allowed disabled:opacity-45`}
                      >
                        <span className="flex h-16 flex-col justify-end gap-1 overflow-hidden rounded-xl p-2" style={{ background: t.bg }}>
                          <span className="h-2 w-3/4 rounded-full" style={{ background: t.ink, opacity: 0.85 }} />
                          <span className="h-2 w-1/2 rounded-full" style={{ background: t.muted, opacity: 0.6 }} />
                          <span className="mt-1 h-3.5 w-10" style={{ background: p.brand, borderRadius: radius[t.corners].button }} />
                        </span>
                        <span className="mt-2 block text-[14px] font-semibold">{t.name}</span>
                        <span className="block text-[12px] leading-snug text-muted">{lock ? "On Grow and Pro" : t.feel}</span>
                      </button>
                    );
                  })}
                </div>
              </Card>

              <Card title="Logo and colour">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid h-16 w-28 place-items-center overflow-hidden rounded-xl bg-black/[0.04] dark:bg-white/[0.08]">
                    {k.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={k.logo} alt="Your logo" className="max-h-12 max-w-24 object-contain" />
                    ) : (
                      <span className="text-[12px] text-muted">No logo</span>
                    )}
                  </span>
                  <label className="a-press inline-flex h-10 cursor-pointer items-center rounded-full bg-black/[0.06] px-4 text-[14px] font-semibold dark:bg-white/[0.12] md:h-9">
                    {k.logo ? "Change logo" : "Upload logo"}
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} />
                  </label>
                  {k.logo && (
                    <button type="button" onClick={() => set({ logo: undefined })} className="text-[13.5px] font-medium text-muted hover:text-ink">
                      Remove
                    </button>
                  )}
                </div>
                <p className="mt-2 text-[12.5px] text-muted">A PNG with a see-through background looks best. We pick your brand colour from it.</p>

                <p className="mt-5 text-[13.5px] font-medium">Brand colour</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {swatches.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Use ${c}`}
                      onClick={() => set({ color: c })}
                      className={`h-9 w-9 rounded-full ring-offset-2 ${k.color.toLowerCase() === c ? "ring-2 ring-ink dark:ring-white" : ""}`}
                      style={{ background: c }}
                    />
                  ))}
                  <label className="relative flex h-9 items-center gap-2 rounded-full bg-black/[0.05] pl-1 pr-3 text-[13px] font-medium dark:bg-white/[0.1]">
                    <input type="color" value={isHex(k.color) ? k.color : defaultKit.color} onChange={(e) => set({ color: e.target.value })} className="h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0" />
                    Your own
                  </label>
                </div>
                <ColourCheck kit={k} />
              </Card>

              <Card title="Style">
                <p className="text-[13.5px] font-medium">Fonts</p>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3">
                  {fonts.map((f) => (
                    <button key={f.id} type="button" onClick={() => set({ font: f.id })} className={choice(k.font === f.id)}>
                      <span className="block text-[24px] font-semibold leading-none" style={{ fontFamily: f.heading }}>
                        Aa
                      </span>
                      <span className="mt-1.5 block text-[12.5px] text-muted">{f.name}</span>
                    </button>
                  ))}
                </div>

                <p className="mt-5 text-[13.5px] font-medium">Corners</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(Object.keys(radius) as (keyof typeof radius)[]).map((c) => (
                    <button key={c} type="button" onClick={() => set({ corners: c })} className={choice(k.corners === c)}>
                      <span className="block h-6 w-full bg-ink/80 dark:bg-white/80" style={{ borderRadius: radius[c].button }} />
                      <span className="mt-1.5 block text-[12.5px] text-muted">{radius[c].name}</span>
                    </button>
                  ))}
                </div>

                <p className="mt-5 text-[13.5px] font-medium">Logo position</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["left", "center"] as const).map((hd) => (
                    <button key={hd} type="button" onClick={() => set({ header: hd })} className={choice(k.header === hd)}>
                      <span className={`flex h-6 items-center ${hd === "center" ? "justify-center" : ""}`}>
                        <span className="h-2.5 w-10 rounded-full bg-ink/80 dark:bg-white/80" />
                      </span>
                      <span className="mt-1.5 block text-[12.5px] text-muted">{hd === "left" ? "Left, with menu links" : "Centre"}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-5">
                  <Switch checked={k.sticky} onChange={(v) => set({ sticky: v })} label="Keep the top bar in view" hint="Your logo and cart stay at the top while shoppers scroll." />
                </div>
              </Card>

              <p className="px-1 text-[12.5px] text-muted">
                The bar across the top comes from{" "}
                <a href={to("/content")} className="font-medium text-ink underline underline-offset-2 dark:text-white">
                  Content
                </a>
                . Demo: saved in this browser.
              </p>
            </>
          )}
        </div>

        <div className={`lg:sticky lg:top-6 ${view === "edit" ? "max-lg:hidden" : ""}`}>{preview}</div>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a section">
        <ul className="grid gap-2 px-5 pb-5 sm:grid-cols-2">
          {(Object.keys(sectionInfo) as SectionType[]).map((t) => {
            const info = sectionInfo[t];
            const taken = !info.many && k.sections.some((s) => s.type === t);
            const lock = !all && !info.basic;
            return (
              <li key={t}>
                <button
                  type="button"
                  disabled={taken}
                  onClick={() => add(t)}
                  className="a-press h-full w-full rounded-2xl p-3.5 text-left ring-1 ring-black/10 transition hover:ring-black/25 disabled:cursor-not-allowed disabled:opacity-40 dark:ring-white/15"
                >
                  <span className="block text-[14.5px] font-semibold">{info.name}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{taken ? "Already on your page" : lock ? "On Grow and Pro. " + info.hint : info.hint}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Modal>

      <SaveBar
        show={dirty}
        onDiscard={() => {
          setHist({ past: [], now: saved, next: [] });
          setOpen(null);
        }}
        onSave={() => {
          if (saveKit(k)) setHist((h) => ({ ...h, past: [], next: [] }));
        }}
        note="Publish to update your shop"
      />
    </Page>
  );
}

/** A section's name in the list: its own heading when it has one. */
function label(s: Section) {
  const t = "headline" in s.s ? s.s.headline : "title" in s.s ? s.s.title : "";
  return t || sectionInfo[s.type].name;
}

/* ---------- section settings ---------- */

type PatchS = <T extends SectionType>(sec: Section<T>, x: Partial<SectionSettings[T]>) => void;

function SectionEditor({ sec, patchS, categories, products }: { sec: Section; patchS: PatchS; categories: { id: string; name: string }[]; products: { name: string; image?: string; price: number }[] }) {
  switch (sec.type) {
    case "slides": {
      const s = sec.s;
      return (
        <>
          <List
            items={s.slides}
            onChange={(slides) => patchS(sec, { slides })}
            blank={{ focus: { x: 50, y: 50 }, eyebrow: "", headline: "New slide", button: { label: "Shop now", href: "/shop" } }}
            max={4}
            noun="slide"
            render={(sl, set) => (
              <>
                <ImagePick label="Photo" value={sl.image} focus={sl.focus} onChange={(image) => set({ image })} onFocus={(focus) => set({ focus })} />
                <Text label="Small line above" value={sl.eyebrow} onChange={(eyebrow) => set({ eyebrow })} max={30} />
                <Text label="Headline" value={sl.headline} onChange={(headline) => set({ headline })} max={50} />
                <LinkEdit label="Button" value={sl.button} onChange={(button) => set({ button })} categories={categories} />
              </>
            )}
          />
          <Seg
            label="Height"
            value={s.height}
            onChange={(height) => patchS(sec, { height })}
            items={[
              ["medium", "Medium"],
              ["tall", "Tall"],
            ]}
          />
          <p className="text-[12.5px] text-muted">Slides with no photo show your brand colour. They swipe on phones and move on by themselves.</p>
        </>
      );
    }
    case "collections": {
      const s = sec.s;
      return (
        <>
          <Text label="Heading (optional)" value={s.title} onChange={(title) => patchS(sec, { title })} max={50} />
          <List
            items={s.tiles}
            onChange={(tiles) => patchS(sec, { tiles })}
            blank={{ label: "New tile", focus: { x: 50, y: 50 }, href: "/shop" }}
            max={4}
            noun="tile"
            render={(t, set) => (
              <>
                <ImagePick small label="Photo" value={t.image} focus={t.focus} onChange={(image) => set({ image })} onFocus={(focus) => set({ focus })} />
                <div className="grid grid-cols-2 gap-2">
                  <Text label="Name" value={t.label} onChange={(label) => set({ label })} max={24} />
                  <label className="block">
                    <span className="text-[13px] font-medium">Opens</span>
                    <select value={t.href} onChange={(e) => set({ href: e.target.value })} className={`${inputCls} mt-1.5`}>
                      <option value="/shop">All products</option>
                      <option value="/shop?sale=1">Sale</option>
                      {categories.map((c) => (
                        <option key={c.id} value={`/shop?c=${c.id}`}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </>
            )}
          />
        </>
      );
    }
    case "lookbook": {
      const s = sec.s;
      return (
        <>
          <Text label="Heading (optional)" value={s.title} onChange={(title) => patchS(sec, { title })} max={50} />
          <List
            items={s.photos}
            onChange={(photos) => patchS(sec, { photos })}
            blank={{ focus: { x: 50, y: 50 }, caption: "" }}
            max={9}
            noun="photo"
            render={(ph, set) => (
              <>
                <ImagePick small label="Photo" value={ph.image} focus={ph.focus} onChange={(image) => set({ image })} onFocus={(focus) => set({ focus })} />
                <Text label="Caption (optional)" value={ph.caption} onChange={(caption) => set({ caption })} max={60} />
              </>
            )}
          />
          <p className="text-[12.5px] text-muted">Shoppers only see photos you&apos;ve added. 4, 6 or 9 photos fill the grid best.</p>
        </>
      );
    }
    case "hero": {
      const s = sec.s;
      const p = (x: Partial<SectionSettings["hero"]>) => patchS(sec, x);
      const photo = s.layout === "photo" || s.layout === "split";
      return (
        <>
          <Seg
            label="Layout"
            value={s.layout}
            onChange={(layout) => p({ layout })}
            items={[
              ["colour", "Colour"],
              ["photo", "Photo behind"],
              ["split", "Photo beside"],
              ["spotlight", "Product"],
            ]}
          />
          {photo && <ImagePick label="Photo" value={s.image} focus={s.focus} onChange={(image) => p({ image })} onFocus={(focus) => p({ focus })} />}
          {s.layout === "photo" && s.image && (
            <label className="block">
              <span className="flex justify-between text-[13px] font-medium">
                Darken the photo <span className="text-muted">{s.overlay}%</span>
              </span>
              <input type="range" min={0} max={70} step={5} value={s.overlay} onChange={(e) => p({ overlay: +e.target.value })} className="mt-2 w-full accent-[#2f5bff]" />
              {s.overlay < 25 && <span className="mt-1 block text-[12px] text-[#b45309]">Light photos can make white words hard to read. Darken it a little.</span>}
            </label>
          )}
          {s.layout === "photo" && !s.image && <p className="text-[12.5px] text-[#b45309]">Add a photo. Until then this banner shows your brand colour.</p>}
          <Text label="Small line above" value={s.eyebrow} onChange={(eyebrow) => p({ eyebrow })} max={40} />
          <Text label="Headline" value={s.headline} onChange={(headline) => p({ headline })} max={70} />
          <Area label="Text under it" value={s.sub} onChange={(sub) => p({ sub })} max={180} />
          <LinkEdit label="Main button" value={s.primary} onChange={(primary) => p({ primary })} />
          <LinkEdit label="Second button (optional)" value={s.secondary ?? { label: "", href: "" }} onChange={(secondary) => p({ secondary })} />
          <Seg
            label="Height"
            value={s.height}
            onChange={(height) => p({ height })}
            items={[
              ["short", "Short"],
              ["medium", "Medium"],
              ["tall", "Tall"],
            ]}
          />
          <Seg
            label="Words"
            value={s.align}
            onChange={(align) => p({ align })}
            items={[
              ["left", "Left"],
              ["center", "Centre"],
            ]}
          />
        </>
      );
    }
    case "categories": {
      const s = sec.s;
      return (
        <>
          <Text label="Heading" value={s.title} onChange={(title) => patchS(sec, { title })} max={50} />
          <div>
            <span className="text-[13px] font-medium">Which categories</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {categories.map((c) => {
                const on = s.ids.length === 0 || s.ids.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      const ids = s.ids.length === 0 ? categories.map((x) => x.id) : s.ids;
                      const nextIds = on ? ids.filter((x) => x !== c.id) : [...ids, c.id];
                      if (nextIds.length) patchS(sec, { ids: nextIds.length === categories.length ? [] : nextIds });
                    }}
                    className={`rounded-full px-3 py-1.5 text-[13px] font-medium ring-1 ${on ? "bg-ink text-white ring-ink dark:bg-white dark:text-ink" : "ring-black/15 dark:ring-white/20"}`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      );
    }
    case "featured": {
      const s = sec.s;
      return (
        <>
          <Text label="Heading" value={s.title} onChange={(title) => patchS(sec, { title })} max={50} />
          <label className="block">
            <span className="text-[13px] font-medium">Show</span>
            <select value={s.from} onChange={(e) => patchS(sec, { from: e.target.value })} className={`${inputCls} mt-1.5`}>
              <option value="picked">Ones I choose</option>
              <option value="all">Newest products</option>
              <option value="sale">What&apos;s on sale</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          {s.from === "picked" && (
            <div>
              <span className="flex justify-between text-[13px] font-medium">
                Choose products
                <span className="text-muted">
                  {(s.picks ?? []).length}/{s.count}
                </span>
              </span>
              <div className="mt-1.5 max-h-64 space-y-1 overflow-y-auto rounded-xl bg-black/[0.03] p-1.5 dark:bg-white/[0.05]" data-lenis-prevent>
                {products.map((pr) => {
                  const picks = s.picks ?? [];
                  const on = picks.includes(pr.name);
                  const full = !on && picks.length >= s.count;
                  return (
                    <button
                      key={pr.name}
                      type="button"
                      disabled={full}
                      onClick={() => patchS(sec, { picks: on ? picks.filter((n) => n !== pr.name) : [...picks, pr.name] })}
                      className={`flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition disabled:opacity-40 ${on ? "bg-white shadow-sm dark:bg-white/15" : "hover:bg-white/60 dark:hover:bg-white/10"}`}
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-md bg-black/[0.05]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {pr.image && <img src={pr.image} alt="" className="h-8 w-8 object-contain" />}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13.5px]">{pr.name}</span>
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${on ? "bg-[#2f5bff] text-white" : "ring-1 ring-black/20 dark:ring-white/25"}`}>
                        {on ? picks.indexOf(pr.name) + 1 : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="mt-1 block text-[12px] text-muted">They show in the order you tap them. None chosen shows your newest.</span>
            </div>
          )}
          <Seg
            label="How many"
            value={String(s.count) as "2" | "4" | "6" | "8"}
            onChange={(v) => patchS(sec, { count: +v as 2 | 4 | 6 | 8 })}
            items={[
              ["2", "2"],
              ["4", "4"],
              ["6", "6"],
              ["8", "8"],
            ]}
          />
        </>
      );
    }
    case "imageText": {
      const s = sec.s;
      const p = (x: Partial<SectionSettings["imageText"]>) => patchS(sec, x);
      return (
        <>
          <ImagePick label="Photo" value={s.image} focus={s.focus} onChange={(image) => p({ image })} onFocus={(focus) => p({ focus })} />
          <Seg
            label="Photo on a computer"
            value={s.side}
            onChange={(side) => p({ side })}
            items={[
              ["left", "Left"],
              ["right", "Right"],
            ]}
          />
          <Text label="Heading" value={s.title} onChange={(title) => p({ title })} max={60} />
          <Area label="Text" value={s.text} onChange={(text) => p({ text })} max={400} />
          <LinkEdit label="Button (optional)" value={s.button ?? { label: "", href: "" }} onChange={(button) => p({ button })} />
        </>
      );
    }
    case "text": {
      const s = sec.s;
      const p = (x: Partial<SectionSettings["text"]>) => patchS(sec, x);
      return (
        <>
          <Text label="Heading" value={s.title} onChange={(title) => p({ title })} max={60} />
          <Area label="Text" value={s.text} onChange={(text) => p({ text })} max={600} />
          <Seg
            label="Line up"
            value={s.align}
            onChange={(align) => p({ align })}
            items={[
              ["left", "Left"],
              ["center", "Centre"],
            ]}
          />
          <Switch checked={s.tint} onChange={(tint) => p({ tint })} label="Tinted box" hint="A soft panel in your brand colour behind it." />
        </>
      );
    }
    case "countdown": {
      const s = sec.s;
      const p = (x: Partial<SectionSettings["countdown"]>) => patchS(sec, x);
      return (
        <>
          <Text label="Heading" value={s.title} onChange={(title) => p({ title })} max={60} />
          <Text label="Text" value={s.text} onChange={(text) => p({ text })} max={120} />
          <label className="block">
            <span className="text-[13px] font-medium">Sale ends (end of this day)</span>
            <input type="date" value={s.ends} min={today()} onChange={(e) => p({ ends: e.target.value })} className={`${inputCls} mt-1.5`} />
          </label>
          <LinkEdit label="Button (optional)" value={s.button ?? { label: "", href: "" }} onChange={(button) => p({ button })} />
          <p className="text-[12.5px] text-muted">Tip: set this section&apos;s dates below to end on the same day, so it hides itself when the sale is over.</p>
        </>
      );
    }
    case "reviews": {
      const s = sec.s;
      return (
        <>
          <Text label="Heading" value={s.title} onChange={(title) => patchS(sec, { title })} max={50} />
          <List
            items={s.items}
            onChange={(items) => patchS(sec, { items })}
            blank={{ quote: "", who: "", stars: 5 }}
            max={6}
            noun="review"
            render={(r, set) => (
              <>
                <Area label="What they said" value={r.quote} onChange={(quote) => set({ quote })} max={220} />
                <div className="grid grid-cols-[1fr_auto] gap-3">
                  <Text label="Name and town" value={r.who} onChange={(who) => set({ who })} max={40} />
                  <label className="block">
                    <span className="text-[13px] font-medium">Stars</span>
                    <select value={r.stars} onChange={(e) => set({ stars: +e.target.value })} className={`${inputCls} mt-1.5`}>
                      {[5, 4, 3].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </>
            )}
          />
          <p className="text-[12.5px] text-muted">Only use real reviews from real customers.</p>
        </>
      );
    }
    case "delivery":
      return (
        <List
          items={sec.s.items}
          onChange={(items) => patchS(sec, { items })}
          blank={{ title: "", text: "" }}
          max={4}
          noun="point"
          render={(d, set) => (
            <>
              <Text label="Title" value={d.title} onChange={(title) => set({ title })} max={40} />
              <Text label="Detail" value={d.text} onChange={(text) => set({ text })} max={70} />
            </>
          )}
        />
      );
    case "faq":
      return (
        <>
          <Text label="Heading" value={sec.s.title} onChange={(title) => patchS(sec, { title })} max={50} />
          <List
            items={sec.s.items}
            onChange={(items) => patchS(sec, { items })}
            blank={{ q: "", a: "" }}
            max={10}
            noun="question"
            render={(f, set) => (
              <>
                <Text label="Question" value={f.q} onChange={(q) => set({ q })} max={90} />
                <Area label="Answer" value={f.a} onChange={(a) => set({ a })} max={400} />
              </>
            )}
          />
        </>
      );
    case "newsletter": {
      const s = sec.s;
      const p = (x: Partial<SectionSettings["newsletter"]>) => patchS(sec, x);
      return (
        <>
          <Text label="Heading" value={s.title} onChange={(title) => p({ title })} max={50} />
          <Text label="Text" value={s.text} onChange={(text) => p({ text })} max={120} />
          <Text label="Button" value={s.button} onChange={(button) => p({ button })} max={20} />
          <p className="text-[12.5px] text-muted">Sign-ups land in Customers, marked as happy to get emails.</p>
        </>
      );
    }
  }
}

/** Show a section only between two dates: set up a sale banner early and it hides itself after. */
function Schedule({ sec, patch }: { sec: Section; patch: (key: string, x: Partial<Section>) => void }) {
  const [on, setOn] = useState(!!(sec.from || sec.until));
  return (
    <div className="border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
      <Switch
        checked={on}
        onChange={(v) => {
          setOn(v);
          if (!v) patch(sec.key, { from: undefined, until: undefined });
        }}
        label="Show only on certain dates"
        hint="Set it up early. It appears and disappears by itself."
      />
      {on && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[13px] font-medium">From</span>
            <input type="date" value={sec.from ?? ""} onChange={(e) => patch(sec.key, { from: e.target.value || undefined })} className={`${inputCls} mt-1.5`} />
          </label>
          <label className="block">
            <span className="text-[13px] font-medium">Until</span>
            <input type="date" value={sec.until ?? ""} min={sec.from} onChange={(e) => patch(sec.key, { until: e.target.value || undefined })} className={`${inputCls} mt-1.5`} />
          </label>
        </div>
      )}
    </div>
  );
}

/** Says when the chosen colour is hard to read, and what we did about it. */
function ColourCheck({ kit }: { kit: BrandKit }) {
  const theme = themes.find((t) => t.id === kit.theme) ?? themes[0];
  const p = palette(kit.color, theme);
  if (contrast(p.brand, theme.bg) >= 3) return null;
  return (
    <p className="mt-3 rounded-xl bg-[#fff7e6] px-3 py-2 text-[12.5px] leading-snug text-[#7a4b00]">
      This colour is faint on a {theme.dark ? "dark" : "light"} page. Your buttons stay readable, and we use a {theme.dark ? "lighter" : "deeper"} shade for links and prices.
    </p>
  );
}

/* ---------- small inputs ---------- */

function Text({ label, value, onChange, max }: { label: string; value: string; onChange: (v: string) => void; max: number }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium">{label}</span>
      <input value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} className={`${inputCls} mt-1.5`} />
    </label>
  );
}

function Area({ label, value, onChange, max }: { label: string; value: string; onChange: (v: string) => void; max: number }) {
  return (
    <label className="block">
      <span className="flex justify-between text-[13px] font-medium">
        {label}
        {value.length > max * 0.8 && (
          <span className="text-muted">
            {value.length}/{max}
          </span>
        )}
      </span>
      <textarea value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} rows={3} className={`${inputCls} mt-1.5 h-auto resize-none py-2.5`} />
    </label>
  );
}

function Seg<T extends string>({ label, value, onChange, items }: { label: string; value: T; onChange: (v: T) => void; items: [T, string][] }) {
  return (
    <div>
      <span className="text-[13px] font-medium">{label}</span>
      <div className={`mt-1.5 gap-1 rounded-xl bg-black/[0.05] p-1 dark:bg-white/[0.08] ${items.length > 3 ? "grid grid-cols-2" : "flex"}`}>
        {items.map(([v, l]) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={`min-w-0 flex-1 truncate rounded-lg px-1.5 py-2 text-[13px] md:py-1.5 md:text-[12.5px] font-medium transition ${value === v ? "bg-white shadow-sm dark:bg-white/20" : "text-muted hover:text-ink"}`}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function LinkEdit({ label, value, onChange, categories = [] }: { label: string; value: Link; onChange: (v: Link) => void; categories?: { id: string; name: string }[] }) {
  return (
    <div>
      <span className="text-[13px] font-medium">{label}</span>
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        <input aria-label={`${label} words`} placeholder="Words" value={value.label} maxLength={24} onChange={(e) => onChange({ ...value, label: e.target.value })} className={inputCls} />
        <select aria-label={`${label} goes to`} value={value.href} onChange={(e) => onChange({ ...value, href: e.target.value })} className={inputCls}>
          <option value="">Goes to…</option>
          <option value="/shop">All products</option>
          <option value="/shop?sale=1">Sale</option>
          {categories.map((c) => (
            <option key={c.id} value={`/shop?c=${c.id}`}>
              {c.name}
            </option>
          ))}
          <option value="/about">About us</option>
          <option value="/contact">Contact</option>
        </select>
      </div>
    </div>
  );
}

/** Upload a photo and tap it to choose what must stay in view when phones crop it. */
function ImagePick({ label, value, focus, onChange, onFocus, small }: { label: string; value?: string; focus: { x: number; y: number }; onChange: (v?: string) => void; onFocus: (f: { x: number; y: number }) => void; small?: boolean }) {
  const pick = async (file?: File) => {
    if (!file) return;
    try {
      onChange(await shrink(file, small ? 1000 : 1600, "image/jpeg"));
    } catch {
      notify("That file isn't an image we can read. Try a JPG or PNG.");
    }
  };
  return (
    <div>
      <span className="text-[13px] font-medium">{label}</span>
      {value ? (
        <>
          <div
            className={`relative mt-1.5 cursor-crosshair overflow-hidden rounded-xl bg-black/[0.05] ${small ? "aspect-[4/3] max-w-[220px]" : "aspect-[16/10]"}`}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              onFocus({ x: Math.round(((e.clientX - r.left) / r.width) * 100), y: Math.round(((e.clientY - r.top) / r.height) * 100) });
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="h-full w-full object-cover" />
            <span className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,.4),0_2px_6px_rgba(0,0,0,.4)]" style={{ left: `${focus.x}%`, top: `${focus.y}%` }} />
          </div>
          <p className="mt-1.5 text-[12px] text-muted">Tap the most important part. It stays in view on every screen.</p>
          <div className="mt-2 flex gap-3">
            <label className="cursor-pointer text-[13px] font-semibold text-[#2f5bff]">
              Change
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
            <button type="button" onClick={() => onChange(undefined)} className="text-[13px] font-medium text-muted hover:text-ink">
              Remove
            </button>
          </div>
        </>
      ) : (
        <label className={`mt-1.5 grid cursor-pointer place-items-center rounded-xl border border-dashed border-black/20 text-[13.5px] font-medium text-muted hover:border-black/40 dark:border-white/25 ${small ? "h-20" : "aspect-[16/7]"}`}>
          Upload a photo
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      )}
    </div>
  );
}

function List<T>({ items, onChange, blank, max, noun, render }: { items: T[]; onChange: (v: T[]) => void; blank: T; max: number; noun: string; render: (item: T, set: (x: Partial<T>) => void) => React.ReactNode }) {
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="space-y-3 rounded-xl bg-white/70 p-3 ring-1 ring-black/[0.06] dark:bg-white/[0.04] dark:ring-white/10">
          {render(it, (x) => onChange(items.map((y, j) => (j === i ? { ...y, ...x } : y))))}
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="text-[12.5px] font-medium text-muted hover:text-[#d70015]">
            Remove this {noun}
          </button>
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, blank])} className="text-[13.5px] font-semibold text-[#2f5bff]">
          + Add a {noun}
        </button>
      )}
    </div>
  );
}

function SmallBtn({ children, onClick, danger }: { children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`a-press rounded-full px-3.5 py-1.5 text-[13px] font-semibold ring-1 ring-black/10 dark:ring-white/15 ${danger ? "text-[#d70015]" : ""}`}>
      {children}
    </button>
  );
}

function IconBtn({ label, d, onClick, disabled, small }: { label: string; d: string; onClick: () => void; disabled?: boolean; small?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`grid place-items-center rounded-lg text-muted transition hover:bg-black/[0.05] hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent dark:hover:bg-white/10 ${small ? "h-8 w-9 md:h-5 md:w-7" : "h-10 w-10 md:h-9 md:w-9"}`}
    >
      <svg viewBox="0 0 24 24" className={small ? "h-4 w-4" : "h-[18px] w-[18px]"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </button>
  );
}

/** The computer preview: the shop laid out 1280px wide, shrunk to fit the space. */
function Scaled({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [vh, setVh] = useState(900);
  useEffect(() => {
    const on = () => setVh(window.innerHeight);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const s = w ? w / 1280 : 0.5;
  // as tall as the screen allows (minus the page top), never shorter than a laptop screen
  const H = Math.round(Math.max(760, (vh - 210) / s));
  return (
    <div ref={box} className="overflow-hidden rounded-2xl bg-[#e9e9ee] ring-1 ring-black/10 dark:ring-white/15">
      <div className="flex h-7 items-center gap-1.5 px-3">
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
        ))}
      </div>
      <div style={{ height: H * s }} className="relative overflow-hidden">
        <div data-lenis-prevent style={{ width: 1280, height: H, transform: `scale(${s})`, transformOrigin: "0 0" }} className="absolute left-0 top-0 overflow-y-auto [scrollbar-width:thin]">
          {children}
        </div>
      </div>
    </div>
  );
}
