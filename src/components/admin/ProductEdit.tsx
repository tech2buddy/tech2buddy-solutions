"use client";

import { Locked, usePlan } from "./Plan";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { deleteProduct, fileName, getState, onSale, rand, saveProduct, useAdmin } from "@/lib/admin/store";
import { AdjustStock, StockHistory } from "./StockHistory";
import type { AdminProduct, ProductOption, Variant } from "@/lib/admin/types";
import { isOurs, to } from "@/lib/admin/place";
import { Btn, Card, Field, inputCls, Modal, NumberInput, Page, Pill, SaveBar, Switch, Tabs, Thumb } from "./ui";
import { useView } from "./views";

/**
 * Add or edit a product, laid out like Shopify's product page:
 * title and description, media, price, inventory, shipping, variants and search listing on the left;
 * status and organisation on the right.
 */

const storePhotos = ["/store/t2b-a01.webp", "/store/t2b-c01.webp", "/store/t2b-s01.webp", "/store/t2b-s02.webp", "/store/t2b-x01.webp"];
const optionNames = ["Colour", "Size", "Length", "Capacity", "Model"];

const blank = (category: string): AdminProduct => ({
  code: "",
  name: "",
  spec: "",
  category,
  price: 0,
  stock: 0,
  lowStockAt: 5,
  status: "draft",
  about: "",
  images: [],
  trackStock: true,
  physical: true,
  chargeVat: true,
  tags: [],
  updatedAt: new Date().toISOString(),
});

/** Older demo products only have one `image`; show it as the first photo. */
const withPhotos = (p: AdminProduct): AdminProduct => ({ ...p, images: p.images ?? (p.image ? [p.image] : []) });

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/["'”]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Every combination of the option values: Colour × Size → "Black / 1m", "Black / 2m", … */
function combos(options: ProductOption[]): string[][] {
  const used = options.map((o) => o.values.filter((v) => v.trim())).filter((v) => v.length);
  if (!used.length) return [];
  return used.reduce<string[][]>((acc, vals) => acc.flatMap((a) => vals.map((v) => [...a, v.trim()])), [[]]);
}

/** Shrink a photo in the browser before keeping it (the demo stores photos in this browser). */
function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const max = 1000;
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/webp", 0.82));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/** A fresh form for each product (the page stays mounted when you move between products). */
export default function ProductEdit() {
  const code = useSearchParams().get("code");
  return <Editor key={code ?? "new"} />;
}

function Editor() {
  const { products, categories } = useAdmin();
  const router = useRouter();
  const code = useSearchParams().get("code");
  const isNew = !code;
  const existing = products.find((x) => x.code === code);
  const start = existing ? withPhotos(existing) : blank(categories[0]?.id ?? "");
  const [p, setP] = useState<AdminProduct>(start);
  const [base, setBase] = useState(() => JSON.stringify(start));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const dirty = JSON.stringify(p) !== base;
  const { plan, has } = usePlan();
  const [tab, setTab] = useView(["details", "price", "variants", "more"] as const);

  if (isNew && plan.products !== undefined && products.length >= plan.products)
    return (
      <Page title="Add product" back={{ href: to("/products"), label: "Products" }}>
        <Locked title={`You've reached ${plan.products} products`} need={plan.id === "start" ? "grow" : "pro"}>
          {plan.id === "start" ? "Grow takes up to 250 products, from R149 a month." : "Pro has no limit on products, from R299 a month."}
        </Locked>
      </Page>
    );

  if (!isNew && !existing)
    return (
      <Page title="Product not found" back={{ href: to("/products"), label: "Products" }}>
        <Card>That product doesn&apos;t exist in the demo data.</Card>
      </Page>
    );

  const set = <K extends keyof AdminProduct>(k: K, v: AdminProduct[K]) => setP((x) => ({ ...x, [k]: v }));
  const variants = p.variants ?? [];
  const hasVariants = variants.length > 0;
  const codeTaken = isNew && products.some((x) => x.code.toLowerCase() === p.code.trim().toLowerCase());
  const problems = [
    !p.name.trim() && { text: "Add a title", tab: "details" },
    !p.code.trim() && { text: "Add a SKU (product code)", tab: "price" },
    codeTaken && { text: "That SKU is already used", tab: "price" },
    !hasVariants && p.price <= 0 && { text: "Set a price", tab: "price" },
    hasVariants && variants.some((v) => v.price <= 0) && { text: "Every variant needs a price", tab: "variants" },
    p.compareAt !== undefined && p.compareAt > 0 && p.compareAt <= p.price && { text: "The compare-at price must be higher than the price", tab: "price" },
  ].filter(Boolean) as { text: string; tab: typeof tab }[];

  const save = () => {
    if (problems.length) return;
    const sku = p.code.trim().toUpperCase();
    const clean: AdminProduct = {
      ...p,
      code: sku,
      name: p.name.trim(),
      image: p.images?.[0],
      alt: p.alt && Object.keys(p.alt).some((k) => p.images?.includes(k)) ? Object.fromEntries(Object.entries(p.alt).filter(([k, v]) => v && p.images?.includes(k))) : undefined,
      compareAt: p.compareAt && p.compareAt > p.price ? p.compareAt : undefined,
      saleStart: p.compareAt && p.compareAt > p.price ? p.saleStart : undefined,
      saleEnd: p.compareAt && p.compareAt > p.price ? p.saleEnd : undefined,
      handle: p.handle?.trim() || slug(p.name),
      options: p.options?.filter((o) => o.name.trim() && o.values.some((v) => v.trim())).map((o) => ({ name: o.name.trim(), values: o.values.map((v) => v.trim()).filter(Boolean) })),
      // with variants, the product's stock is the total and its price is the lowest ("from R…")
      ...(hasVariants && {
        stock: variants.reduce((s, v) => s + v.stock, 0),
        price: Math.min(...variants.map((v) => v.price)),
        variants: variants.map((v, i) => ({ ...v, sku: v.sku || `${sku}-${i + 1}` })),
      }),
    };
    saveProduct(clean, isNew);
    setBase(JSON.stringify(clean));
    setP(clean);
    if (isNew) router.replace(to(`/products/edit?code=${encodeURIComponent(clean.code)}`));
  };

  const margin = p.cost && p.price ? Math.round(((p.price - p.cost) / p.price) * 100) : null;
  const special = !!p.compareAt && p.compareAt > p.price;

  const problemsCard = problems.length > 0 && (dirty || !isNew) && (
    <Card title="Before you can save" flush>
      <ul className="pb-2">
        {problems.map((x) => (
          <li key={x.text}>
            <button type="button" onClick={() => setTab(x.tab)} className="flex min-h-11 w-full items-center px-4 py-2 text-left text-[14px] font-medium text-blue md:px-5">
              {x.text}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );

  return (
    <Page
      back={{ href: to("/products"), label: "Products" }}
      title={isNew ? "Add product" : p.name || "Untitled product"}
      short={isNew ? "Add product" : p.name || "Product"}
      phoneAction={
        <button type="button" onClick={save} disabled={problems.length > 0 || (!dirty && !isNew)} className="h-10 rounded-full px-3 text-[16px] font-semibold text-blue disabled:text-ink/30">
          Save
        </button>
      }
      actions={
        <Btn variant="primary" onClick={save} disabled={problems.length > 0 || (!dirty && !isNew)}>
          Save
        </Btn>
      }
    >
      <div className="mb-4">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { v: "details", label: "Details" },
            { v: "price", label: "Price and stock" },
            { v: "variants", label: "Variants", n: variants.length || undefined },
            { v: "more", label: "More" },
          ]}
        />
      </div>
      <div className="grid items-start gap-3 md:gap-4 lg:grid-cols-[1fr_300px]">
        <div key={tab} className="a-view min-w-0 space-y-3 md:space-y-4">
          {tab === "details" && (
            <>
              {/* title and description */}
              <Card>
                <div className="space-y-3">
                  <Field label="Title">
                    <input className={inputCls} value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. GaN Brick 65W" />
                  </Field>
                  <Field label="Short line" hint="One line under the title on the product card.">
                    <input className={inputCls} value={p.spec} onChange={(e) => set("spec", e.target.value)} placeholder="e.g. 2× USB-C · 1× USB-A · Foldable" />
                  </Field>
                  <Field label="Description">
                    <textarea className={`${inputCls} h-36 py-2.5 leading-relaxed`} value={p.about} onChange={(e) => set("about", e.target.value)} />
                  </Field>
                </div>
              </Card>

              <Media images={p.images ?? []} alt={p.alt ?? {}} onChange={(images) => set("images", images)} onAlt={(src, text) => set("alt", { ...p.alt, [src]: text })} />
            </>
          )}

          {tab === "price" && (
            <>
              {/* price */}
              <Card title="Price">
                <div className="grid grid-cols-2 gap-3">
                  <Field label={hasVariants ? "Price (new variants start here)" : "Price"}>
                    <Money value={p.price} onChange={(v) => set("price", v ?? 0)} />
                  </Field>
                  <Field label="Compare-at price" hint="The “was” price, shown crossed out.">
                    <Money value={p.compareAt} onChange={(v) => set("compareAt", v)} />
                  </Field>
                </div>
                {special && (
                  <div className="mt-3 rounded-xl bg-surface p-3">
                    <p className="text-[13px]">
                      On special: shoppers see <span className="font-semibold">{rand(p.price)}</span> <span className="text-muted line-through">{rand(p.compareAt!)}</span>, saving{" "}
                      {Math.round((1 - p.price / p.compareAt!) * 100)}%. {onSale(p) ? <Pill tone="green">Running now</Pill> : <Pill tone="blue">Scheduled</Pill>}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <Field label="Special starts" hint="Empty: now">
                        <input type="date" className={inputCls} value={p.saleStart?.slice(0, 10) ?? ""} onChange={(e) => set("saleStart", e.target.value || undefined)} />
                      </Field>
                      <Field label="Special ends" hint="Empty: until you stop it">
                        <input type="date" className={inputCls} value={p.saleEnd?.slice(0, 10) ?? ""} onChange={(e) => set("saleEnd", e.target.value || undefined)} />
                      </Field>
                    </div>
                  </div>
                )}
                <div className="mt-4 border-t border-line pt-4">
                  <Switch checked={p.chargeVat ?? true} onChange={(v) => set("chargeVat", v)} label="Charge VAT on this product" hint="Prices include 15% VAT." />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
                  <Field label="Cost per item" hint="Only you see this.">
                    <Money value={p.cost} onChange={(v) => set("cost", v)} />
                  </Field>
                  <Field label="Profit">
                    <p className="flex h-11 items-center text-[15px] tabular-nums md:h-10">{margin !== null ? rand(p.price - (p.cost ?? 0)) : "–"}</p>
                  </Field>
                  <Field label="Margin">
                    <p className="flex h-11 items-center text-[15px] tabular-nums md:h-10">{margin !== null ? `${margin}%` : "–"}</p>
                  </Field>
                </div>
              </Card>

              {/* inventory */}
              <Card title="Inventory">
                <Switch checked={p.trackStock ?? true} onChange={(v) => set("trackStock", v)} label="Track quantity" />
                {(p.trackStock ?? true) && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {hasVariants ? (
                      <div className="col-span-2 rounded-xl bg-surface px-3 py-2.5 text-[13px] text-muted">
                        Quantity is set per variant below. Total: <span className="font-semibold text-ink">{variants.reduce((s, v) => s + v.stock, 0)}</span>
                      </div>
                    ) : (
                      <Field label="Quantity">
                        <NumberInput kind="whole" value={p.stock} onChange={(v) => set("stock", v ?? 0)} />
                      </Field>
                    )}
                    <Field label="Warn me below">
                      <NumberInput kind="whole" value={p.lowStockAt} onChange={(v) => set("lowStockAt", v ?? 0)} />
                    </Field>
                  </div>
                )}
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Field label="SKU (product code)">
                    <input className={`${inputCls} uppercase`} value={p.code} onChange={(e) => set("code", e.target.value)} disabled={!isNew} placeholder="e.g. T2B-C02" />
                  </Field>
                  <Field label="Barcode (ISBN, UPC, GTIN…)">
                    <input className={inputCls} value={p.barcode ?? ""} onChange={(e) => set("barcode", e.target.value || undefined)} inputMode="numeric" />
                  </Field>
                </div>
                {(p.trackStock ?? true) && (
                  <div className="mt-4 border-t border-line pt-4">
                    <Switch
                      checked={!!p.sellWhenOut}
                      onChange={(v) => set("sellWhenOut", v)}
                      label="Continue selling when out of stock"
                      hint={p.sellWhenOut ? "Shoppers can still order at 0; you'll fill it later." : "Shows as sold out at 0."}
                    />
                  </div>
                )}
              </Card>

              {!isNew && (p.trackStock ?? true) && has("stockHistory") && (
                <Card
                  title="Stock history"
                  action={
                    <Btn variant="ghost" disabled={dirty} onClick={() => setAdjusting(true)}>
                      Adjust stock
                    </Btn>
                  }
                >
                  <StockHistory code={p.code} />
                  {dirty && <p className="mt-2 text-[12.5px] text-muted">Save your changes first to adjust stock.</p>}
                </Card>
              )}
              {adjusting && (
                <AdjustStock
                  p={p}
                  onClose={() => {
                    setAdjusting(false);
                    // pick up the new quantity so saving the page later doesn't undo it
                    const fresh = getState().products.find((x) => x.code === p.code);
                    if (fresh) {
                      setP(withPhotos(fresh));
                      setBase(JSON.stringify(withPhotos(fresh)));
                    }
                  }}
                />
              )}
            </>
          )}

          {tab === "more" && (
            <>
              {/* shipping */}
              <Card title="Shipping">
                <Switch checked={p.physical ?? true} onChange={(v) => set("physical", v)} label="This is a physical product" />
                {(p.physical ?? true) && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Field label="Weight (kg)" hint="With the box. Used for courier rates.">
                      <NumberInput value={p.weight} onChange={(v) => set("weight", v)} placeholder="0.0" />
                    </Field>
                  </div>
                )}
              </Card>

              <SeoCard p={p} set={set} />
            </>
          )}

          {tab === "variants" &&
            (has("variants") || hasVariants ? (
              <Variants p={p} onChange={(options, variants) => setP((x) => ({ ...x, options, variants }))} />
            ) : (
              <Locked feature="variants">Sell one product in different sizes or colours, each with its own price and stock. Part of Grow, from R149 a month.</Locked>
            ))}
        </div>

        {/* sidebar */}
        <div className="space-y-3 md:space-y-4">
          {problemsCard}
          <Card title="Status" className={tab === "details" ? "" : "hidden lg:block"}>
            <select className={inputCls} value={p.status} onChange={(e) => set("status", e.target.value as AdminProduct["status"])}>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
            <p className="mt-2 text-[12.5px] text-muted">
              {p.status === "active"
                ? "In the shop for everyone to buy."
                : p.status === "draft"
                  ? "Hidden from the shop until you make it active."
                  : "Hidden and out of your way. Past orders keep it."}
            </p>
          </Card>

          <Card title="Product organisation" className={tab === "more" ? "" : "hidden lg:block"}>
            <div className="space-y-3">
              <Field label="Category">
                <select className={inputCls} value={p.category} onChange={(e) => set("category", e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Type">
                <input className={inputCls} value={p.type ?? ""} onChange={(e) => set("type", e.target.value || undefined)} placeholder="e.g. Charger" list="t2b-types" />
                <datalist id="t2b-types">
                  {[...new Set(products.map((x) => x.type).filter(Boolean))].map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </Field>
              <Field label="Vendor">
                <input className={inputCls} value={p.vendor ?? ""} onChange={(e) => set("vendor", e.target.value || undefined)} placeholder="e.g. Samsung" />
              </Field>
              <Field label="Tags">
                <Tags tags={p.tags ?? []} onChange={(tags) => set("tags", tags)} />
              </Field>
              <Field label="Label on the card">
                <select className={inputCls} value={p.badge ?? ""} onChange={(e) => set("badge", (e.target.value || undefined) as AdminProduct["badge"])}>
                  <option value="">None</option>
                  <option>New</option>
                  <option>Best seller</option>
                  <option>Low stock</option>
                </select>
              </Field>
            </div>
          </Card>

          {!isNew && (
            <Btn variant="danger" className={`w-full ${tab === "more" ? "" : "max-lg:hidden"}`} onClick={() => setConfirmDelete(true)}>
              Delete product
            </Btn>
          )}
        </div>
      </div>

      <SaveBar
        show={dirty}
        canSave={problems.length === 0}
        note={problems.length ? problems[0].text : isNew ? "New product, not saved yet" : "Unsaved changes"}
        onSave={save}
        onDiscard={() => setP(JSON.parse(base) as AdminProduct)}
      />

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete ${p.name}?`}
        footer={
          <>
            <Btn variant="ghost" onClick={() => setConfirmDelete(false)}>
              Keep it
            </Btn>
            <Btn variant="danger" onClick={() => (deleteProduct(p.code), router.push(to("/products")))}>
              Delete
            </Btn>
          </>
        }
      >
        <p className="text-[14px]">This can&apos;t be undone. To just hide it from the shop, set it to Draft or Archived instead. Past orders keep their details.</p>
      </Modal>
    </Page>
  );
}

/** A Rand amount field. Empty stays empty (undefined). */
function Money({ value, onChange }: { value?: number; onChange: (v: number | undefined) => void }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[15px] text-muted md:text-[14px]">R</span>
      <NumberInput className={`${inputCls} pl-7 tabular-nums`} blankZero value={value} placeholder="0.00" onChange={onChange} />
    </div>
  );
}

/** Photos: upload (or drop) new ones, pick the store's own, reorder, remove. The first is the main photo. */
function Media({ images, alt, onChange, onAlt }: { images: string[]; alt: Record<string, string>; onChange: (images: string[]) => void; onAlt: (src: string, text: string) => void }) {
  const [info, setInfo] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);

  const add = async (files: FileList | null) => {
    const list = [...(files ?? [])].filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setBusy(true);
    try {
      const shrunk = await Promise.all(list.map(shrink));
      onChange([...images, ...shrunk]);
    } finally {
      setBusy(false);
    }
  };
  const move = (from: number, to: number) => {
    const next = [...images];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };

  return (
    <Card
      title="Media"
      action={
        images.length > 0 && (
          <span className="flex gap-1">
            <Btn variant="ghost" onClick={() => setPicking(true)}>
              Select existing
            </Btn>
            <Btn variant="ghost" onClick={() => input.current?.click()}>
              Upload
            </Btn>
          </span>
        )
      }
    >
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => (add(e.target.files), (e.target.value = ""))} />
      <div
        onDragOver={(e) => (e.preventDefault(), drag === null && setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (drag === null) add(e.dataTransfer.files);
        }}
        className={`rounded-2xl transition ${over ? "bg-blue/[0.06] shadow-[0_0_0_2px_var(--blue)]" : ""}`}
      >
        {images.length === 0 ? (
          <div className="grid place-items-center rounded-2xl border border-dashed border-[var(--line)] px-4 py-9 text-center dark:border-white/20">
            <div className="flex flex-wrap justify-center gap-2">
              <Btn onClick={() => input.current?.click()}>{busy ? "Adding…" : "Upload new"}</Btn>
              <Btn variant="ghost" onClick={() => setPicking(true)}>
                Select existing
              </Btn>
            </div>
            <p className="mt-3 text-[12.5px] text-muted">Or drop photos here. JPG, PNG or WEBP.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {images.map((src, i) => (
              <li
                key={`${i}-${src.slice(-24)}`}
                draggable
                onDragStart={() => setDrag(i)}
                onDragEnd={() => setDrag(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => drag !== null && drag !== i && move(drag, i)}
                className={`group relative aspect-square overflow-hidden rounded-xl bg-[#f5f5f7] shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] ${i === 0 ? "col-span-2 row-span-2" : ""} ${drag === i ? "opacity-40" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- uploaded photos are data URLs */}
                <img src={src} alt={alt[src] ?? ""} onClick={() => setInfo(i)} className="h-full w-full cursor-pointer object-contain p-2" />
                {i === 0 ? (
                  <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">Main photo</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => move(i, 0)}
                    className="absolute inset-x-1.5 bottom-1.5 rounded-full bg-black/60 py-0.5 text-[11px] font-semibold text-white opacity-100 backdrop-blur transition md:opacity-0 md:group-hover:opacity-100"
                  >
                    Make main
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => onChange(images.filter((_, j) => j !== i))}
                  className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition md:opacity-0 md:group-hover:opacity-100"
                >
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden>
                    <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => input.current?.click()}
                aria-label="Add photos"
                className="a-press grid aspect-square w-full place-items-center rounded-xl border border-dashed border-[var(--line)] text-muted hover:text-ink dark:border-white/20"
              >
                {busy ? (
                  <span className="text-[12px]">Adding…</span>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                )}
              </button>
            </li>
          </ul>
        )}
      </div>
      {images.length > 0 && (
        <p className="mt-2 text-[12.5px] text-muted">
          {images.length > 1 ? "Drag photos to change the order. " : ""}Tap a photo to describe it (alt text).
          {images.some((x) => !alt[x]) ? ` ${images.filter((x) => !alt[x]).length} without a description.` : ""}
        </p>
      )}

      {info !== null && images[info] && (
        <Modal
          open
          onClose={() => setInfo(null)}
          title={info === 0 ? "Main photo" : `Photo ${info + 1}`}
          footer={
            <>
              <Btn variant="danger" className="mr-auto" onClick={() => (onChange(images.filter((_, j) => j !== info)), setInfo(null))}>
                Remove
              </Btn>
              {info > 0 && <Btn onClick={() => (move(info, 0), setInfo(null))}>Make main</Btn>}
              <Btn variant="primary" onClick={() => setInfo(null)}>
                Done
              </Btn>
            </>
          }
        >
          <div className="grid h-56 place-items-center rounded-2xl bg-[#f5f5f7]">
            {/* eslint-disable-next-line @next/next/no-img-element -- uploaded photos are data URLs */}
            <img src={images[info]} alt={alt[images[info]] ?? ""} className="max-h-full max-w-full object-contain p-3" />
          </div>
          <Field label="Alt text" hint="Describe the photo for people using screen readers, and for Google. E.g. “Black braided USB-C cable, coiled”." className="mt-4">
            <textarea className={`${inputCls} h-20 py-2`} maxLength={200} value={alt[images[info]] ?? ""} onChange={(e) => onAlt(images[info], e.target.value)} autoFocus />
          </Field>
        </Modal>
      )}

      <Modal
        open={picking}
        onClose={() => setPicking(false)}
        title="Select existing photos"
        footer={
          <Btn variant="primary" onClick={() => setPicking(false)}>
            Done
          </Btn>
        }
      >
        <p className="mb-3 text-[13px] text-muted">Photos already in the store. Tap to add or remove.</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {(isOurs() ? storePhotos : []).map((src) => {
            const on = images.includes(src);
            return (
              <button
                key={src}
                type="button"
                aria-pressed={on}
                onClick={() => onChange(on ? images.filter((x) => x !== src) : [...images, src])}
                className={`a-press relative rounded-xl p-0.5 ${on ? "shadow-[0_0_0_2px_var(--blue)]" : "shadow-[0_0_0_0.5px_rgba(0,0,0,0.1)]"}`}
              >
                <Thumb image={src} name="" size={96} />
                {on && (
                  <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-blue text-white">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden>
                      <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </Modal>
    </Card>
  );
}

/** Options (Colour, Size…) and the variants they make, each with its own price and quantity. */
function Variants({ p, onChange }: { p: AdminProduct; onChange: (options: ProductOption[] | undefined, variants: Variant[] | undefined) => void }) {
  const options = p.options ?? [];
  const variants = p.variants ?? [];
  const [editing, setEditing] = useState<number | null>(null);

  // rebuild the variant list from the options, keeping prices and stock of combinations that still exist
  const update = (next: ProductOption[]) => {
    const keep = new Map(variants.map((v) => [v.values.join(" / "), v]));
    const made = combos(next).map((values, i) => {
      const old = keep.get(values.join(" / "));
      return old ?? { id: `v${Date.now()}${i}`, values, price: p.price, stock: 0, sku: "" };
    });
    onChange(next.length ? next : undefined, made.length ? made : undefined);
  };
  const setOption = (i: number, o: ProductOption) => update(options.map((x, j) => (j === i ? o : x)));
  const setVariant = (id: string, change: Partial<Variant>) =>
    onChange(
      options,
      variants.map((v) => (v.id === id ? { ...v, ...change } : v)),
    );
  const [photoFor, setPhotoFor] = useState<Variant | null>(null);
  const photos = p.images ?? [];

  return (
    <Card title="Variants" flush={variants.length > 0}>
      <div className={variants.length ? "px-4 pb-1 md:px-5" : ""}>
        {options.map((o, i) =>
          editing === i ? (
            <OptionEditor
              key={i}
              option={o}
              taken={options.filter((_, j) => j !== i).map((x) => x.name)}
              onChange={(x) => setOption(i, x)}
              onDone={() => setEditing(null)}
              onDelete={() => (setEditing(null), update(options.filter((_, j) => j !== i)))}
            />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => setEditing(i)}
              className="mb-2 flex w-full items-center gap-3 rounded-xl bg-surface px-3 py-2.5 text-left transition-colors active:bg-black/[0.06]"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold">{o.name || "Option"}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {o.values.filter(Boolean).map((v) => (
                    <span key={v} className="rounded-full bg-black/[0.07] px-2 py-0.5 text-[12.5px] dark:bg-white/10">
                      {v}
                    </span>
                  ))}
                </span>
              </span>
              <span className="text-[13px] font-medium text-blue">Edit</span>
            </button>
          ),
        )}
        {options.length < 3 && editing === null && (
          <button
            type="button"
            onClick={() => {
              const name = optionNames.find((n) => !options.some((o) => o.name === n)) ?? "";
              update([...options, { name, values: [""] }]);
              setEditing(options.length);
            }}
            className="flex items-center gap-2 rounded-lg py-1 text-[14px] font-semibold text-blue"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
            {options.length ? "Add another option" : "Add options like size or colour"}
          </button>
        )}
      </div>

      {variants.length > 0 && (
        <div className="mt-3 border-t border-line">
          <div className="grid grid-cols-[40px_1fr_96px_72px] gap-2 px-4 py-2 text-[12.5px] text-muted md:px-5">
            <span />
            <span>Variant</span>
            <span>Price</span>
            <span>Quantity</span>
          </div>
          <ul className="divide-y divide-[var(--line)] border-t border-line">
            {variants.map((v) => (
              <li key={v.id} className="grid grid-cols-[40px_1fr_96px_72px] items-center gap-2 px-4 py-2 md:px-5">
                <button type="button" onClick={() => setPhotoFor(v)} aria-label={`Photo for ${v.values.join(" / ")}`} className="a-press rounded-[10px]">
                  {v.image ? (
                    <Thumb image={v.image} name="" size={40} />
                  ) : (
                    <span className="grid h-10 w-10 place-items-center rounded-[10px] border border-dashed border-[var(--line)] text-muted dark:border-white/20">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
                        <path d="M4 17l4.5-5 3.5 4 2.5-3L20 17M4 5h16v14H4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}
                </button>
                <span className="min-w-0 truncate text-[14px] font-medium">{v.values.join(" / ")}</span>
                <NumberInput
                  className={`${inputCls} !h-9 !px-2 tabular-nums`}
                  aria-label={`Price for ${v.values.join(" / ")}`}
                  blankZero
                  value={v.price}
                  onChange={(n) => setVariant(v.id, { price: n ?? 0 })}
                />
                <NumberInput
                  kind="whole"
                  className={`${inputCls} !h-9 !px-2 tabular-nums`}
                  aria-label={`Quantity for ${v.values.join(" / ")}`}
                  value={v.stock}
                  onChange={(n) => setVariant(v.id, { stock: n ?? 0 })}
                />
              </li>
            ))}
          </ul>
          <p className="border-t border-line px-4 py-2.5 text-[12.5px] text-muted md:px-5">
            {variants.length} variant{variants.length === 1 ? "" : "s"} · {variants.reduce((s, v) => s + v.stock, 0)} in stock
          </p>
        </div>
      )}
      {photoFor && (
        <Modal open onClose={() => setPhotoFor(null)} title={`Photo for ${photoFor.values.join(" / ")}`}>
          {photos.length === 0 ? (
            <p className="text-[14px] text-muted">Add photos under Media first, then pick one for each variant.</p>
          ) : (
            <>
              <p className="mb-3 text-[13px] text-muted">Shoppers see this photo when they choose this variant.</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {photos.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => (setVariant(photoFor.id, { image: src }), setPhotoFor(null))}
                    className={`a-press rounded-xl p-0.5 ${photoFor.image === src ? "shadow-[0_0_0_2px_var(--blue)]" : "shadow-[0_0_0_0.5px_rgba(0,0,0,0.1)]"}`}
                  >
                    <Thumb image={src} name="" size={96} />
                  </button>
                ))}
              </div>
              {photoFor.image && (
                <Btn variant="ghost" className="mt-3" onClick={() => (setVariant(photoFor.id, { image: undefined }), setPhotoFor(null))}>
                  No photo
                </Btn>
              )}
            </>
          )}
        </Modal>
      )}
    </Card>
  );
}

function OptionEditor({ option, taken, onChange, onDone, onDelete }: { option: ProductOption; taken: string[]; onChange: (o: ProductOption) => void; onDone: () => void; onDelete: () => void }) {
  // there's always one empty box at the end to type the next value into
  const values = option.values[option.values.length - 1] === "" ? option.values : [...option.values, ""];
  const dupName = taken.includes(option.name.trim());
  const filled = values.filter((v) => v.trim());
  return (
    <div className="mb-3 rounded-xl bg-surface p-3">
      <Field label="Option name">
        <input className={inputCls} value={option.name} onChange={(e) => onChange({ ...option, name: e.target.value })} placeholder="e.g. Colour" list="t2b-option-names" autoFocus />
        <datalist id="t2b-option-names">
          {optionNames.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
      </Field>
      {dupName && <p className="mt-1 text-[12.5px] text-[#d70015]">You already have an option called {option.name}.</p>}
      <p className="mb-1.5 mt-3 text-[13px] font-medium">Values</p>
      <div className="space-y-2">
        {values.map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className={inputCls}
              value={v}
              placeholder={i === values.length - 1 ? (i ? "Add another value" : "e.g. Black") : ""}
              onChange={(e) => {
                const next = [...values];
                next[i] = e.target.value;
                onChange({ ...option, values: next });
              }}
            />
            {i < values.length - 1 && (
              <button
                type="button"
                aria-label={`Remove ${v}`}
                onClick={() => onChange({ ...option, values: values.filter((_, j) => j !== i) })}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:bg-black/[0.05] hover:text-ink"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden>
                  <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-between">
        <Btn variant="danger" onClick={onDelete}>
          Delete
        </Btn>
        <Btn variant="primary" onClick={onDone} disabled={!option.name.trim() || !filled.length || dupName}>
          Done
        </Btn>
      </div>
    </div>
  );
}

/** Tags: type and press Enter (or comma) to add; tap × to remove. */
function Tags({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim().replace(/,$/, "");
    if (t && !tags.some((x) => x.toLowerCase() === t.toLowerCase())) onChange([...tags, t]);
    setDraft("");
  };
  return (
    <div>
      <input
        className={inputCls}
        value={draft}
        placeholder="e.g. gift, fast-charge"
        onChange={(e) => (e.target.value.endsWith(",") ? (setDraft(e.target.value), setTimeout(add)) : setDraft(e.target.value))}
        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
        onBlur={add}
      />
      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 rounded-full bg-black/[0.06] py-0.5 pl-2.5 pr-1 text-[13px] dark:bg-white/10">
              {t}
              <button
                type="button"
                aria-label={`Remove tag ${t}`}
                onClick={() => onChange(tags.filter((x) => x !== t))}
                className="grid h-5 w-5 place-items-center rounded-full text-muted hover:text-ink"
              >
                <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" aria-hidden>
                  <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** How the product shows up on Google, with a preview. */
function SeoCard({ p, set }: { p: AdminProduct; set: <K extends keyof AdminProduct>(k: K, v: AdminProduct[K]) => void }) {
  const [open, setOpen] = useState(false);
  const title = p.seoTitle || p.name || "Product title";
  const desc = p.seoDescription || p.about || "Add a description to see how this product might show up in search results.";
  const handle = p.handle || slug(p.name) || "product";
  return (
    <Card
      title="Search engine listing"
      action={
        <Btn variant="ghost" onClick={() => setOpen((o) => !o)}>
          {open ? "Done" : "Edit"}
        </Btn>
      }
    >
      <div className="text-[13px]">
        <p className="text-[12.5px] text-muted">
          {isOurs() ? "tech2buddy.co.za › store" : `${fileName()}.tech2buddy.co.za › products`} › {handle}
        </p>
        <p className="mt-0.5 truncate text-[16px] text-[#1a0dab] dark:text-[#8ab4f8]">{title}</p>
        <p className="line-clamp-2 text-muted">{desc}</p>
      </div>
      {open && (
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          <Field label="Page title" hint={`${(p.seoTitle ?? "").length} of 70 characters`}>
            <input className={inputCls} maxLength={70} value={p.seoTitle ?? ""} onChange={(e) => set("seoTitle", e.target.value || undefined)} placeholder={p.name} />
          </Field>
          <Field label="Meta description" hint={`${(p.seoDescription ?? "").length} of 160 characters`}>
            <textarea className={`${inputCls} h-20 py-2`} maxLength={160} value={p.seoDescription ?? ""} onChange={(e) => set("seoDescription", e.target.value || undefined)} />
          </Field>
          <Field label="URL handle">
            <input className={inputCls} value={p.handle ?? ""} onChange={(e) => set("handle", slug(e.target.value) || undefined)} placeholder={slug(p.name)} />
          </Field>
        </div>
      )}
    </Card>
  );
}
