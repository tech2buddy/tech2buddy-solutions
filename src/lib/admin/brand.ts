/**
 * A store's look: a theme (the layout and feel) with the seller's brand kit on top
 * (logo, colour, fonts, corners, which sections show and in what order).
 * Saved as one small settings object per store. One storefront reads it, so every store
 * looks different but all of them get every improvement we make to a theme.
 */

export type ThemeId = "clean" | "bold" | "soft" | "luxe" | "street";
export type FontId = "modern" | "statement" | "classic" | "friendly" | "tech";
export type Corners = "round" | "soft" | "square";
export type Link = { label: string; href: string };
export type Focus = { x: number; y: number };

/** Settings for each kind of section. Every section can also be scheduled (from/until). */
export type SectionSettings = {
  hero: {
    layout: "photo" | "split" | "spotlight" | "colour"; // photo behind words, photo beside, product cut-out, plain brand colour
    image?: string;
    focus: { x: number; y: number }; // % of the photo that must stay in view when it's cropped
    overlay: number; // 0–70, darkens the photo so the words stay readable
    height: "short" | "medium" | "tall";
    align: "left" | "center";
    eyebrow: string;
    headline: string;
    sub: string;
    primary: Link;
    secondary?: Link;
  };
  slides: { slides: { image?: string; focus: Focus; eyebrow: string; headline: string; button: Link }[]; height: "medium" | "tall"; overlay: number };
  categories: { title: string; ids: string[] }; // empty = all
  collections: { title: string; tiles: { label: string; image?: string; focus: Focus; href: string }[] };
  featured: { title: string; from: string; count: 2 | 4 | 6 | 8; picks: string[] }; // from: "all" | "sale" | "picked" | category id
  lookbook: { title: string; photos: { image?: string; focus: Focus; caption: string }[] };
  imageText: { image?: string; focus: { x: number; y: number }; side: "left" | "right"; title: string; text: string; button?: Link };
  text: { title: string; text: string; align: "left" | "center"; tint: boolean };
  countdown: { title: string; text: string; ends: string; button?: Link };
  reviews: { title: string; items: { quote: string; who: string; stars: number }[] };
  delivery: { items: { title: string; text: string }[] };
  faq: { title: string; items: { q: string; a: string }[] };
  newsletter: { title: string; text: string; button: string };
};
export type SectionType = keyof SectionSettings;

export type Section<T extends SectionType = SectionType> = {
  [K in T]: { key: string; type: K; on: boolean; from?: string; until?: string; s: SectionSettings[K] };
}[T];

/** What the shop sells: picks the starting words, look and sample products. */
export type TradeId =
  | "tech"
  | "street"
  | "formal"
  | "boutique"
  | "traditional"
  | "sport"
  | "kids"
  | "thrift"
  | "beauty"
  | "food"
  | "home"
  | "gifts";

export type BrandKit = {
  trade: TradeId;
  theme: ThemeId;
  color: string; // the one brand colour, as #rrggbb
  font: FontId;
  corners: Corners;
  header: "left" | "center";
  sticky: boolean; // the header stays at the top while shoppers scroll
  logo?: string; // small data URL in the demo; a stored image later
  sections: Section[]; // in the order they show
};

export type Theme = {
  id: ThemeId;
  name: string;
  feel: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  dark?: boolean;
  tile?: string; // behind product photos; dark themes keep them light so colours stay true
  font: FontId; // suggested when the theme is picked
  corners: Corners;
  upper?: boolean; // headings in capitals
  heavy?: boolean; // extra-bold, tight headings
  grid?: boolean; // products edge to edge with hairline gaps, no card backgrounds
  marquee?: boolean; // the top announcement scrolls
};

export const themes: Theme[] = [
  { id: "clean", name: "Clean", feel: "White space, sharp and simple", bg: "#ffffff", surface: "#f4f4f6", ink: "#111114", muted: "#6b6b73", line: "rgba(0,0,0,.08)", font: "modern", corners: "soft" },
  { id: "bold", name: "Bold", feel: "Big photos, big type", bg: "#ffffff", surface: "#f2f2f2", ink: "#0a0a0a", muted: "#5f5f66", line: "rgba(0,0,0,.1)", font: "statement", corners: "square", upper: true },
  { id: "soft", name: "Soft", feel: "Rounded, warm and calm", bg: "#fbf7f3", surface: "#f3ebe3", ink: "#2b2420", muted: "#7a6e66", line: "rgba(60,40,20,.1)", font: "friendly", corners: "round" },
  { id: "street", name: "Street", feel: "Big photos, heavy type, edge to edge", bg: "#ffffff", surface: "#f1f1f1", ink: "#0a0a0a", muted: "#6a6a6a", line: "rgba(0,0,0,.12)", tile: "#efefef", font: "statement", corners: "square", upper: true, heavy: true, grid: true, marquee: true },
  { id: "luxe", name: "Luxe", feel: "Dark, elegant and spacious", bg: "#0e0e10", surface: "#1a1a1e", ink: "#f4f1ea", muted: "#a19d95", line: "rgba(255,255,255,.1)", dark: true, tile: "#ebe7df", font: "classic", corners: "square" },
];

export const fonts: { id: FontId; name: string; heading: string; body: string }[] = [
  { id: "modern", name: "Modern", heading: "var(--font-geist-sans), system-ui, sans-serif", body: "var(--font-geist-sans), system-ui, sans-serif" },
  { id: "statement", name: "Statement", heading: "var(--font-bricolage), var(--font-geist-sans), sans-serif", body: "var(--font-geist-sans), system-ui, sans-serif" },
  { id: "classic", name: "Classic", heading: "Georgia, 'Times New Roman', serif", body: "var(--font-geist-sans), system-ui, sans-serif" },
  { id: "friendly", name: "Friendly", heading: "ui-rounded, 'SF Pro Rounded', 'Nunito', var(--font-geist-sans), sans-serif", body: "ui-rounded, 'SF Pro Rounded', 'Nunito', var(--font-geist-sans), sans-serif" },
  { id: "tech", name: "Tech", heading: "var(--font-geist-mono), ui-monospace, monospace", body: "var(--font-geist-sans), system-ui, sans-serif" },
];

export const radius: Record<Corners, { card: string; button: string; name: string }> = {
  round: { card: "22px", button: "999px", name: "Round" },
  soft: { card: "12px", button: "10px", name: "Soft" },
  square: { card: "0px", button: "0px", name: "Square" },
};

export const sectionInfo: Record<SectionType, { name: string; hint: string; basic: boolean; many: boolean }> = {
  hero: { name: "Banner", hint: "A big photo or colour block with your headline and buttons", basic: true, many: true },
  slides: { name: "Slideshow", hint: "Up to 4 big photos that swipe, each with its own headline and button", basic: false, many: false },
  categories: { name: "Categories", hint: "Tiles for each kind of product", basic: true, many: false },
  collections: { name: "Collection tiles", hint: "Big photo tiles that open a category: Tees, Dresses, New drop", basic: true, many: true },
  featured: { name: "Products", hint: "Products you pick, the newest, a category or what's on sale", basic: true, many: true },
  lookbook: { name: "Lookbook", hint: "A grid of outfit or lifestyle photos that shows your style", basic: false, many: true },
  imageText: { name: "Image with text", hint: "A photo beside a short story, with a button", basic: true, many: true },
  text: { name: "Text", hint: "A heading and a few lines: about you, a promise, a message", basic: true, many: true },
  countdown: { name: "Sale countdown", hint: "A timer to the end of a sale, so shoppers don't wait", basic: false, many: false },
  reviews: { name: "Reviews", hint: "What customers say, with stars", basic: false, many: false },
  delivery: { name: "Delivery and payment", hint: "How you deliver and that checkout is safe", basic: false, many: false },
  faq: { name: "Questions", hint: "Answers to the usual questions, opening on tap", basic: false, many: false },
  newsletter: { name: "Email sign-up", hint: "Collect emails for specials and new stock", basic: false, many: false },
};

const inDays = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

/** A new section of a kind, filled with sensible words so it never looks empty. */
/** A fresh id for a section, unique on the page. */
export const newKey = (type: SectionType) => type + "-" + Math.random().toString(36).slice(2, 7);

/** Milliseconds since the page opened: used to group quick edits into one undo step. */
export const clock = () => performance.now();

export function newSection(type: SectionType, key = newKey(type)): Section {
  const make = <K extends SectionType>(t: K, s: SectionSettings[K]) => ({ key, type: t, on: true, s }) as Section;
  switch (type) {
    case "hero":
      return make("hero", {
        layout: "colour",
        focus: { x: 50, y: 50 },
        overlay: 35,
        height: "medium",
        align: "left",
        eyebrow: "New in",
        headline: "Tech that keeps you going.",
        sub: "Chargers, power, audio and accessories, fairly priced and delivered fast.",
        primary: { label: "Shop now", href: "/shop" },
      });
    case "categories":
      return make("categories", { title: "Shop by category", ids: [] });
    case "featured":
      return make("featured", { title: "Best sellers", from: "all", count: 4, picks: [] });
    case "slides":
      return make("slides", {
        height: "tall",
        overlay: 30,
        slides: [
          { focus: { x: 50, y: 50 }, eyebrow: "New drop", headline: "The new collection", button: { label: "Shop now", href: "/shop" } },
          { focus: { x: 50, y: 50 }, eyebrow: "Best sellers", headline: "Back in stock", button: { label: "Shop now", href: "/shop" } },
        ],
      });
    case "collections":
      return make("collections", {
        title: "Shop the collections",
        tiles: [
          { label: "New in", focus: { x: 50, y: 50 }, href: "/shop" },
          { label: "Best sellers", focus: { x: 50, y: 50 }, href: "/shop" },
        ],
      });
    case "lookbook":
      return make("lookbook", { title: "The lookbook", photos: [0, 1, 2, 3].map(() => ({ focus: { x: 50, y: 50 }, caption: "" })) });
    case "imageText":
      return make("imageText", { focus: { x: 50, y: 50 }, side: "left", title: "Made to last", text: "We test everything we sell, so you get gear that works on day one and on day 500.", button: { label: "Our story", href: "/about" } });
    case "text":
      return make("text", { title: "About us", text: "We sell good-quality tech accessories at fair prices, delivered fast anywhere in South Africa.", align: "left", tint: true });
    case "countdown":
      return make("countdown", { title: "Weekend sale ends soon", text: "Up to 30% off chargers and power banks.", ends: inDays(3), button: { label: "Shop the sale", href: "/shop?sale=1" } });
    case "reviews":
      return make("reviews", {
        title: "What customers say",
        items: [
          { quote: "Fast delivery and exactly as shown. Will buy again.", who: "Thandi, Durban", stars: 5 },
          { quote: "Great quality for the price. Checkout was easy.", who: "Kyle, Cape Town", stars: 5 },
        ],
      });
    case "delivery":
      return make("delivery", {
        items: [
          { title: "Delivery across South Africa", text: "2 to 4 working days, with tracking" },
          { title: "Safe checkout", text: "Pay by card or Instant EFT" },
          { title: "Easy returns", text: "Within 7 days if it's not right" },
        ],
      });
    case "faq":
      return make("faq", {
        title: "Questions",
        items: [
          { q: "How long does delivery take?", a: "2 to 4 working days in main centres, a little longer elsewhere. You get a tracking link by email." },
          { q: "Can I return something?", a: "Yes, within 7 days if it's unused and in its box." },
          { q: "Is paying online safe?", a: "Yes. Payments go through a secure, bank-grade checkout. We never see your card details." },
        ],
      });
    case "newsletter":
      return make("newsletter", { title: "Get the specials first", text: "One email when there's a sale or new stock. No spam.", button: "Sign up" });
  }
}

export const defaultSections = (): Section[] =>
  (["hero", "categories", "featured", "imageText", "reviews", "delivery", "text", "faq"] as SectionType[]).map((t) => newSection(t, t));

/** Brand colours that look good on every theme; sellers can also pick their own. */
export const swatches = ["#2f5bff", "#111114", "#e11d48", "#f97316", "#16a34a", "#0d9488", "#7c3aed", "#c2410c", "#b08d57", "#db2777"];

export const defaultKit: BrandKit = {
  trade: "tech",
  theme: "clean",
  color: "#2f5bff",
  font: "modern",
  corners: "soft",
  header: "left",
  sticky: true,
  sections: defaultSections(),
};

/** Fill gaps in a saved kit (older saves, new settings added since). */
export function migrateKit(raw: unknown): BrandKit {
  const k = (raw && typeof raw === "object" ? raw : {}) as Partial<BrandKit>;
  const ok = Array.isArray(k.sections) && k.sections.every((x) => x && typeof x === "object" && "type" in x && x.type in sectionInfo && "s" in x);
  const sections = ok ? (k.sections as Section[]).map((x) => (x.type === "featured" && !Array.isArray(x.s.picks) ? ({ ...x, s: { ...x.s, picks: [] } } as Section) : x)) : defaultSections();
  const trade = (k.trade as string) === "fashion" ? "street" : k.trade; // clothing was one kind before it was split
  return { ...defaultKit, ...k, trade: trade ?? defaultKit.trade, sections };
}

/** Is a section showing on this day (its schedule allows it)? Dates are YYYY-MM-DD. */
export function isLive(sec: Pick<Section, "from" | "until">, today = new Date().toISOString().slice(0, 10)) {
  return (!sec.from || today >= sec.from) && (!sec.until || today <= sec.until);
}

/* ---------- colour ---------- */

export const isHex = (s: string) => /^#[0-9a-f]{6}$/i.test(s);

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");

/** Blend two colours; t = 0 gives a, t = 1 gives b. */
export function mix(a: string, b: string, t: number) {
  const x = rgb(a);
  const y = rgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

/** WCAG relative luminance. */
function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1 to 21. 4.5 is the minimum for normal text. */
export function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/**
 * Everything the shop needs from one brand colour: the colour, readable text on it,
 * a soft tint for backgrounds, and a version that is readable as text on the page.
 */
export function palette(color: string, theme: Theme) {
  const brand = isHex(color) ? color.toLowerCase() : defaultKit.color;
  const onBrand = contrast(brand, "#ffffff") >= contrast(brand, "#111114") ? "#ffffff" : "#111114";
  const soft = mix(brand, theme.bg, theme.dark ? 0.82 : 0.9);
  // as text on the page background: darken (light themes) or lighten (dark themes) until readable
  let text = brand;
  for (let i = 1; i <= 10 && contrast(text, theme.bg) < 4.5; i++) text = mix(brand, theme.dark ? "#ffffff" : "#000000", i * 0.08);
  return { brand, onBrand, soft, text };
}

/** CSS variables for the storefront, so every part of it follows the brand. */
export function cssVars(kit: BrandKit): Record<string, string> {
  const theme = themes.find((t) => t.id === kit.theme) ?? themes[0];
  const p = palette(kit.color, theme);
  const f = fonts.find((x) => x.id === kit.font) ?? fonts[0];
  const r = radius[kit.corners];
  return {
    "--s-bg": theme.bg,
    "--s-surface": theme.surface,
    "--s-tile": theme.tile ?? theme.surface,
    "--s-ink": theme.ink,
    "--s-muted": theme.muted,
    "--s-line": theme.line,
    "--s-brand": p.brand,
    "--s-on-brand": p.onBrand,
    "--s-soft": p.soft,
    "--s-brand-text": p.text,
    "--s-card": r.card,
    "--s-button": r.button,
    "--s-font-h": f.heading,
    "--s-font-b": f.body,
  };
}

/** Sections shoppers see: switched on, on their plan, and inside their schedule. */
export const visibleSections = (kit: BrandKit, allSections: boolean, today?: string) =>
  kit.sections.filter((x) => x.on && (allSections || sectionInfo[x.type].basic) && isLive(x, today));
