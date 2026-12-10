import { products as techCatalogue } from "../products";
import { newSection, type TradeId, type BrandKit, type FontId, type Corners, type Section, type SectionSettings, type SectionType, type ThemeId } from "./brand";

/**
 * Starting points by what a seller sells. Picking one sets the look, the words, the sections
 * and the sample products the preview shows until the seller adds their own. After that it's
 * theirs to change however they like.
 */

export type { TradeId };

export type Sample = { name: string; price: number; compareAt?: number; image?: string; category: string };

type Starter = {
  id: TradeId;
  group?: "clothing"; // clothing is one choice first, then the kind of clothes
  name: string;
  hint: string;
  look: { theme: ThemeId; color: string; font: FontId; corners: Corners };
  categories: { id: string; name: string }[];
  samples: Sample[];
  /** Words for each section, in the order they show. */
  sections: { [K in SectionType]?: Partial<SectionSettings[K]> } & { order: SectionType[] };
};

/* ---------- simple drawings for sample products (no downloads, a few hundred bytes each) ---------- */

const draw = (d: string, fill: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="${fill}" stroke="#2b2b30" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`,
  );

const art = {
  tshirt: "M22 10l-12 6 4 10 6-3v29h24V23l6 3 4-10-12-6c-1 4-5 7-10 7s-9-3-10-7z",
  dress: "M26 8h12l-2 12 10 34H18l10-34z",
  sneaker: "M6 44v-4c0-6 4-10 8-10l10-8 8 6c6 4 14 6 22 6 4 0 6 3 6 6v4z",
  cap: "M10 38c0-12 9-20 20-20s20 8 20 20zM30 38h26c0 3-3 5-8 5H10",
  bag: "M14 22h36l-3 34H17zM24 22v-4a8 8 0 0 1 16 0v4",
  serum: "M28 6h8v8h-8zM24 14h16v6l4 4v32H20V24l4-4z",
  lipstick: "M26 30h12v26H26zM28 30V16l8-6v20",
  jar: "M16 26h32v26a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4zM14 18h36v8H14z",
  hair: "M32 8c-12 0-18 9-18 20v26h8V30c4 0 14-4 18-12 2 6 6 10 8 12v24h8V28C56 17 44 8 32 8z",
  cake: "M12 34h40v20H12zM32 34v-8M32 22c-2-2-2-4 0-6 2 2 2 4 0 6",
  cookie: "M32 8a24 24 0 1 0 0 48 24 24 0 1 0 0-48zM24 24h1M38 22h1M30 34h1M42 38h1M22 42h1",
  cup: "M14 22h30v18a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12zM44 26h4a6 6 0 0 1 0 12h-4",
  meal: "M10 26h44v24a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4zM8 20h48v6H8z",
  lamp: "M22 8h20l8 22H14zM32 30v20M22 54h20",
  plant: "M20 38h24l-3 18H23zM32 38V22M32 26c-8 0-12-6-12-12 8 0 12 6 12 12zM32 30c8 0 12-6 12-12-8 0-12 6-12 12z",
  cushion: "M12 14c6 4 34 4 40 0-4 6-4 30 0 36-6-4-34-4-40 0 4-6 4-30 0-36z",
  mug: "M14 18h30v26a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8zM44 24h4a6 6 0 0 1 0 12h-4",
  gift: "M10 24h44v10H10zM14 34h36v22H14zM32 24v32M32 24c-4-10-14-10-12-2 2 4 12 2 12 2zm0 0c4-10 14-10 12-2-2 4-12 2-12 2z",
  candle: "M22 26h20v30H22zM32 26v-6M32 20c-3-3-3-7 0-12 3 5 3 9 0 12z",
  card: "M10 16h44v32H10zM10 16l22 18 22-18",
  hoodie: "M20 10c2 6 6 8 12 8s10-2 12-8l12 8-4 12-6-3v27H18V27l-6 3-4-12zM26 12c0 6 2 10 6 10s6-4 6-10",
  cargo: "M18 8h28l2 48H38l-6-32-6 32H16zM20 30h6M38 30h6",
  blazer: "M20 8l12 14 12-14 10 6v42H10V14zM32 22v34M20 8l-2 20 8 4M44 8l2 20-8 4",
  shirt: "M22 8l10 8 10-8 12 8-4 10-4-2v32H18V24l-4 2-4-10zM32 16v40",
  tie: "M28 8h8l-2 6 6 30-8 10-8-10 6-30z",
  leggings: "M20 8h24l2 48H36l-4-30-4 30H18z",
  top: "M18 12h6c2 6 14 6 16 0h6l4 14-6 4v8H20v-8l-6-4z",
  bottle: "M26 6h12v6l4 6v38H22V18l4-6z",
  onesie: "M24 8h16l12 10-6 8-4-4v10l6 22H22l6-22V22l-4 4-6-8z",
  wrap: "M12 36c0-14 9-24 20-24s20 10 20 24c-6-4-14-6-20-6s-14 2-20 6zM40 14c6-6 14-2 12 6",
  jacket: "M20 8l12 8 12-8 10 8v40H40V30M24 30v26H10V16zM32 16v40",
};

/* ---------- the starters ---------- */

const common = {
  delivery: [
    { title: "Delivery across South Africa", text: "2 to 4 working days, with tracking" },
    { title: "Safe checkout", text: "Pay by card or Instant EFT" },
    { title: "Easy returns", text: "Within 7 days if it's not right" },
  ],
};

export const starters: Starter[] = [
  {
    id: "tech",
    name: "Tech and gadgets",
    hint: "Phones, chargers, audio, accessories",
    look: { theme: "clean", color: "#2f5bff", font: "modern", corners: "soft" },
    categories: [
      { id: "power", name: "Power" },
      { id: "charging", name: "Charging" },
      { id: "audio", name: "Audio" },
      { id: "cables", name: "Cables" },
      { id: "protection", name: "Protection" },
    ],
    samples: techCatalogue.slice(0, 8).map((p) => ({ name: p.name, price: p.price, image: p.image, category: p.category.toLowerCase() })),
    sections: {
      order: ["hero", "categories", "featured", "imageText", "reviews", "delivery", "text", "faq"],
      hero: { layout: "colour", eyebrow: "New in", headline: "Tech that keeps you going.", sub: "Chargers, power, audio and accessories, fairly priced and delivered fast." },
      featured: { title: "Best sellers" },
      imageText: { title: "Made to last", text: "We test everything we sell, so you get gear that works on day one and on day 500." },
      text: { title: "About us", text: "We sell good-quality tech accessories at fair prices, delivered fast anywhere in South Africa." },
    },
  },
  {
    id: "street",
    group: "clothing",
    name: "Streetwear",
    hint: "Tees, hoodies, cargos, caps, drops",
    look: { theme: "street", color: "#ff3b1f", font: "statement", corners: "square" },
    categories: [
      { id: "tees", name: "Tees" },
      { id: "hoodies", name: "Hoodies" },
      { id: "bottoms", name: "Bottoms" },
      { id: "headwear", name: "Headwear" },
    ],
    samples: [
      { name: "Heavyweight box tee", price: 449, image: draw(art.tshirt, "#ffffff"), category: "tees" },
      { name: "Washed black hoodie", price: 899, compareAt: 1099, image: draw(art.hoodie, "#3a3a3a"), category: "hoodies" },
      { name: "Utility cargo pants", price: 799, image: draw(art.cargo, "#9a9a7a"), category: "bottoms" },
      { name: "Six-panel cap", price: 349, image: draw(art.cap, "#ff6a4d"), category: "headwear" },
      { name: "Graphic tee", price: 399, image: draw(art.tshirt, "#e8e8e8"), category: "tees" },
      { name: "Zip hoodie, grey", price: 949, image: draw(art.hoodie, "#bdbdbd"), category: "hoodies" },
    ],
    sections: {
      order: ["slides", "collections", "featured", "lookbook", "countdown", "newsletter", "faq"],
      slides: {
        slides: [
          { focus: { x: 50, y: 50 }, eyebrow: "Drop 04", headline: "Out now", button: { label: "Shop the drop", href: "/shop" } },
          { focus: { x: 50, y: 50 }, eyebrow: "Heavyweight", headline: "Built for the block", button: { label: "Shop tees", href: "/shop?c=tees" } },
        ],
      },
      collections: {
        title: "Shop by category",
        tiles: [
          { label: "Tees", focus: { x: 50, y: 50 }, href: "/shop?c=tees" },
          { label: "Hoodies", focus: { x: 50, y: 50 }, href: "/shop?c=hoodies" },
          { label: "Bottoms", focus: { x: 50, y: 50 }, href: "/shop?c=bottoms" },
          { label: "Headwear", focus: { x: 50, y: 50 }, href: "/shop?c=headwear" },
        ],
      },
      featured: { title: "Just dropped", count: 6 },
      lookbook: { title: "The lookbook" },
      countdown: { title: "Next drop", text: "Limited pieces. When they're gone, they're gone.", button: { label: "Get notified", href: "/shop" } },
      newsletter: { title: "Get drop alerts", text: "Be first in line when the next drop lands.", button: "Notify me" },
      faq: { items: [
        { q: "Will you restock?", a: "Most drops are limited. Some best sellers come back, so sign up for drop alerts." },
        { q: "How do your sizes fit?", a: "Our tees and hoodies are cut oversized. Go one size down for a regular fit." },
        { q: "How long does delivery take?", a: "2 to 4 working days in main centres, a little longer elsewhere." },
      ] },
    },
  },
  {
    id: "formal",
    group: "clothing",
    name: "Formal and office",
    hint: "Suits, shirts, workwear, tailoring",
    look: { theme: "clean", color: "#1f2a44", font: "classic", corners: "soft" },
    categories: [
      { id: "suits", name: "Suits" },
      { id: "shirts", name: "Shirts" },
      { id: "trousers", name: "Trousers" },
      { id: "accessories", name: "Ties and belts" },
    ],
    samples: [
      { name: "Slim-fit navy suit", price: 3499, compareAt: 3999, image: draw(art.blazer, "#2c3a5c"), category: "suits" },
      { name: "White poplin shirt", price: 549, image: draw(art.shirt, "#ffffff"), category: "shirts" },
      { name: "Charcoal blazer", price: 1899, image: draw(art.blazer, "#55585f"), category: "suits" },
      { name: "Tailored chinos", price: 699, image: draw(art.cargo, "#c9b99a"), category: "trousers" },
      { name: "Silk tie, burgundy", price: 299, image: draw(art.tie, "#7a1f2b"), category: "accessories" },
      { name: "Light blue shirt", price: 549, image: draw(art.shirt, "#cfe0f5"), category: "shirts" },
    ],
    sections: {
      order: ["hero", "collections", "featured", "imageText", "text", "reviews", "delivery", "faq"],
      hero: { layout: "colour", eyebrow: "Tailored", headline: "Dressed for the boardroom.", sub: "Suits, shirts and workwear that fit well and last." },
      collections: {
        title: "Shop the wardrobe",
        tiles: [
          { label: "Suits", focus: { x: 50, y: 50 }, href: "/shop?c=suits" },
          { label: "Shirts", focus: { x: 50, y: 50 }, href: "/shop?c=shirts" },
          { label: "Trousers", focus: { x: 50, y: 50 }, href: "/shop?c=trousers" },
        ],
      },
      featured: { title: "Office essentials" },
      imageText: { title: "Need it to fit just right?", text: "Book a fitting and we'll take your measurements. Hemming and small changes are included with every suit.", button: { label: "Book a fitting", href: "/contact" } },
      text: { title: "Finding your size", text: "Every item has a size chart. Not sure? Send us your chest, waist and height and we'll tell you what to order.", tint: true },
      faq: { items: [
        { q: "Do you do alterations?", a: "Yes. Hemming and small changes are free on suits. Bigger changes are quoted before we start." },
        { q: "Can I swap the size?", a: "Yes, within 7 days if it's unworn with the tags on." },
        { q: "Do you dress groups for weddings or work?", a: "Yes. Message us with the number of people and your date." },
      ] },
    },
  },
  {
    id: "boutique",
    group: "clothing",
    name: "Ladies boutique",
    hint: "Dresses, two-pieces, going-out outfits",
    look: { theme: "soft", color: "#b5655b", font: "classic", corners: "round" },
    categories: [
      { id: "dresses", name: "Dresses" },
      { id: "sets", name: "Two-pieces" },
      { id: "tops", name: "Tops" },
      { id: "bags", name: "Bags" },
    ],
    samples: [
      { name: "Satin slip dress", price: 649, image: draw(art.dress, "#e8c3b0"), category: "dresses" },
      { name: "Ribbed two-piece set", price: 799, compareAt: 899, image: draw(art.top, "#d8c7e8"), category: "sets" },
      { name: "Puff-sleeve top", price: 399, image: draw(art.shirt, "#f6e3d6"), category: "tops" },
      { name: "Wrap midi dress", price: 749, image: draw(art.dress, "#cfe3d4"), category: "dresses" },
      { name: "Mini shoulder bag", price: 449, image: draw(art.bag, "#e9d3b0"), category: "bags" },
      { name: "Bodycon dress, black", price: 599, image: draw(art.dress, "#3a3a3a"), category: "dresses" },
    ],
    sections: {
      order: ["slides", "featured", "lookbook", "collections", "reviews", "delivery", "faq"],
      slides: {
        slides: [
          { focus: { x: 50, y: 50 }, eyebrow: "New this week", headline: "Your weekend look is here", button: { label: "Shop new in", href: "/shop" } },
          { focus: { x: 50, y: 50 }, eyebrow: "Two-pieces", headline: "Matching, made easy", button: { label: "Shop sets", href: "/shop?c=sets" } },
        ],
      },
      featured: { title: "New in this week" },
      lookbook: { title: "Styled by us" },
      collections: {
        title: "Shop by style",
        tiles: [
          { label: "Dresses", focus: { x: 50, y: 50 }, href: "/shop?c=dresses" },
          { label: "Two-pieces", focus: { x: 50, y: 50 }, href: "/shop?c=sets" },
          { label: "Tops", focus: { x: 50, y: 50 }, href: "/shop?c=tops" },
          { label: "Bags", focus: { x: 50, y: 50 }, href: "/shop?c=bags" },
        ],
      },
      faq: { items: [
        { q: "How do your sizes run?", a: "True to size. Each item has measurements, and we're happy to help on WhatsApp." },
        { q: "Can I swap for another size?", a: "Yes, within 7 days if it's unworn with the tags on." },
        { q: "How long does delivery take?", a: "2 to 4 working days in main centres, a little longer elsewhere." },
      ] },
    },
  },
  {
    id: "traditional",
    group: "clothing",
    name: "Traditional and African print",
    hint: "Shweshwe, ankara, wedding, heritage",
    look: { theme: "soft", color: "#b4441c", font: "statement", corners: "soft" },
    categories: [
      { id: "women", name: "Women" },
      { id: "men", name: "Men" },
      { id: "wedding", name: "Wedding" },
      { id: "headwraps", name: "Headwraps" },
    ],
    samples: [
      { name: "Shweshwe flared dress", price: 950, image: draw(art.dress, "#3b5ba5"), category: "women" },
      { name: "Ankara two-piece", price: 1150, image: draw(art.top, "#f2a33a"), category: "women" },
      { name: "Men's print shirt", price: 650, image: draw(art.shirt, "#d9572b"), category: "men" },
      { name: "Umembeso outfit", price: 2400, image: draw(art.dress, "#c23b5a"), category: "wedding" },
      { name: "Doek headwrap", price: 180, compareAt: 220, image: draw(art.wrap, "#f2c94c"), category: "headwraps" },
      { name: "Couple's matching set", price: 2200, image: draw(art.shirt, "#2f8a5f"), category: "wedding" },
    ],
    sections: {
      order: ["hero", "collections", "featured", "text", "imageText", "reviews", "faq"],
      hero: { layout: "colour", eyebrow: "Made to order", headline: "Wear your heritage with pride.", sub: "Shweshwe, ankara and wedding wear, made to your size." },
      collections: {
        title: "Shop by occasion",
        tiles: [
          { label: "Women", focus: { x: 50, y: 50 }, href: "/shop?c=women" },
          { label: "Men", focus: { x: 50, y: 50 }, href: "/shop?c=men" },
          { label: "Wedding", focus: { x: 50, y: 50 }, href: "/shop?c=wedding" },
          { label: "Headwraps", focus: { x: 50, y: 50 }, href: "/shop?c=headwraps" },
        ],
      },
      featured: { title: "Ready to order" },
      text: { title: "Made to your size", text: "Most pieces are made to order. Add your measurements at checkout and allow 10 to 14 working days. Need it for a date? Tell us when.", tint: true },
      imageText: { title: "Dressing the whole family", text: "Weddings, umembeso, heritage day and church. We make matching outfits for couples, families and groups.", button: { label: "Ask for a group quote", href: "/contact" } },
      faq: { items: [
        { q: "How long does a made-to-order outfit take?", a: "10 to 14 working days from payment. Rush orders are possible, so ask us first." },
        { q: "How do I send my measurements?", a: "Add them at checkout, or send them to us and we'll add them to your order." },
        { q: "Can I choose my own fabric?", a: "Yes. Message us and we'll send photos of what we have in stock." },
      ] },
    },
  },
  {
    id: "sport",
    group: "clothing",
    name: "Sportswear and gym",
    hint: "Leggings, sets, running, training",
    look: { theme: "bold", color: "#16a34a", font: "statement", corners: "soft" },
    categories: [
      { id: "gym", name: "Gym" },
      { id: "running", name: "Running" },
      { id: "yoga", name: "Yoga" },
      { id: "gear", name: "Gear" },
    ],
    samples: [
      { name: "High-waist leggings", price: 499, compareAt: 599, image: draw(art.leggings, "#2b2b30"), category: "gym" },
      { name: "Sports bra", price: 349, image: draw(art.top, "#a7e3b9"), category: "gym" },
      { name: "Running tee", price: 299, image: draw(art.tshirt, "#d4f0ff"), category: "running" },
      { name: "Yoga set", price: 799, image: draw(art.top, "#e3d4f0"), category: "yoga" },
      { name: "Water bottle, 1 L", price: 199, image: draw(art.bottle, "#c9f2d6"), category: "gear" },
      { name: "Training hoodie", price: 699, image: draw(art.hoodie, "#9fb4c9"), category: "gym" },
    ],
    sections: {
      order: ["hero", "collections", "featured", "imageText", "reviews", "delivery", "faq"],
      hero: { layout: "colour", eyebrow: "New season", headline: "Train hard. Look good doing it.", sub: "Gym, running and yoga wear that moves with you." },
      collections: {
        title: "Shop by activity",
        tiles: [
          { label: "Gym", focus: { x: 50, y: 50 }, href: "/shop?c=gym" },
          { label: "Running", focus: { x: 50, y: 50 }, href: "/shop?c=running" },
          { label: "Yoga", focus: { x: 50, y: 50 }, href: "/shop?c=yoga" },
          { label: "Gear", focus: { x: 50, y: 50 }, href: "/shop?c=gear" },
        ],
      },
      featured: { title: "Best sellers" },
      imageText: { title: "Squat-proof, sweat-ready", text: "Every set is tested in real workouts before we sell it." },
    },
  },
  {
    id: "kids",
    group: "clothing",
    name: "Kids and baby",
    hint: "Baby clothes, kids' outfits, school wear",
    look: { theme: "soft", color: "#f08a24", font: "friendly", corners: "round" },
    categories: [
      { id: "baby", name: "Baby (0 to 2)" },
      { id: "kids", name: "Kids (3 to 7)" },
      { id: "big", name: "Big kids (8 to 13)" },
      { id: "school", name: "School" },
    ],
    samples: [
      { name: "Cotton baby onesie, 3 pack", price: 249, image: draw(art.onesie, "#fde2c8"), category: "baby" },
      { name: "Dino print tee", price: 149, image: draw(art.tshirt, "#c9f2d6"), category: "kids" },
      { name: "Party dress", price: 299, compareAt: 349, image: draw(art.dress, "#f6c7d8"), category: "kids" },
      { name: "Kids' hoodie", price: 279, image: draw(art.hoodie, "#cfe0f5"), category: "big" },
      { name: "School shirt, 2 pack", price: 199, image: draw(art.shirt, "#ffffff"), category: "school" },
      { name: "Baby sleepsuit", price: 179, image: draw(art.onesie, "#e3d4f0"), category: "baby" },
    ],
    sections: {
      order: ["hero", "collections", "featured", "text", "reviews", "delivery", "faq"],
      hero: { layout: "colour", eyebrow: "Soft and cosy", headline: "Little outfits, big smiles.", sub: "Comfy, easy-wash clothes for babies and kids." },
      collections: {
        title: "Shop by age",
        tiles: [
          { label: "Baby", focus: { x: 50, y: 50 }, href: "/shop?c=baby" },
          { label: "Kids", focus: { x: 50, y: 50 }, href: "/shop?c=kids" },
          { label: "Big kids", focus: { x: 50, y: 50 }, href: "/shop?c=big" },
          { label: "School", focus: { x: 50, y: 50 }, href: "/shop?c=school" },
        ],
      },
      featured: { title: "Parents' favourites" },
      text: { title: "Not sure of the size?", text: "Sizes go by age. If your little one is between sizes, go up so it lasts longer. Swaps are free within 7 days.", tint: true },
    },
  },
  {
    id: "thrift",
    group: "clothing",
    name: "Thrift and pre-loved",
    hint: "Second-hand, vintage, one of each",
    look: { theme: "clean", color: "#8a5a2b", font: "tech", corners: "soft" },
    categories: [
      { id: "jackets", name: "Jackets" },
      { id: "denim", name: "Denim" },
      { id: "tees", name: "Tees" },
      { id: "shoes", name: "Shoes" },
    ],
    samples: [
      { name: "Vintage denim jacket, size M", price: 380, image: draw(art.jacket, "#7d9cc4"), category: "jackets" },
      { name: "90s windbreaker, size L", price: 320, image: draw(art.jacket, "#3f8f7a"), category: "jackets" },
      { name: "Straight-leg jeans, 32", price: 250, image: draw(art.cargo, "#5b7aa6"), category: "denim" },
      { name: "Band tee, size S", price: 180, image: draw(art.tshirt, "#3a3a3a"), category: "tees" },
      { name: "Retro sneakers, size 8", price: 450, compareAt: 550, image: draw(art.sneaker, "#f2efe9"), category: "shoes" },
      { name: "Plain tee, size XL", price: 120, image: draw(art.tshirt, "#e9dcc9"), category: "tees" },
    ],
    sections: {
      order: ["hero", "featured", "collections", "text", "newsletter", "faq"],
      hero: { layout: "colour", eyebrow: "Pre-loved", headline: "One of each. Gone when it's sold.", sub: "Hand-picked second-hand and vintage, checked and washed." },
      featured: { title: "Just listed", count: 8 },
      collections: {
        title: "Dig through",
        tiles: [
          { label: "Jackets", focus: { x: 50, y: 50 }, href: "/shop?c=jackets" },
          { label: "Denim", focus: { x: 50, y: 50 }, href: "/shop?c=denim" },
          { label: "Tees", focus: { x: 50, y: 50 }, href: "/shop?c=tees" },
          { label: "Shoes", focus: { x: 50, y: 50 }, href: "/shop?c=shoes" },
        ],
      },
      text: { title: "How thrift works here", text: "Every piece is one of a kind, checked and washed. The size and any marks are in each listing. If you love it, grab it: it won't come back.", tint: true },
      newsletter: { title: "First pick of new stock", text: "We drop new pieces every Friday. Get the list first.", button: "Sign up" },
      faq: { items: [
        { q: "What condition are the clothes in?", a: "Good to great. Any marks or wear are shown in the photos and written in the listing." },
        { q: "Can I return thrift items?", a: "Only if it's not as described. Check the size and measurements before you buy." },
        { q: "Do you buy clothes?", a: "Sometimes. Message us photos of what you have." },
      ] },
    },
  },
  {
    id: "beauty",
    name: "Hair and beauty",
    hint: "Wigs, hair care, skincare, make-up",
    look: { theme: "soft", color: "#b83b6e", font: "classic", corners: "round" },
    categories: [
      { id: "hair", name: "Hair and wigs" },
      { id: "skin", name: "Skincare" },
      { id: "makeup", name: "Make-up" },
      { id: "sets", name: "Gift sets" },
    ],
    samples: [
      { name: "Body wave wig, 18 inch", price: 2499, compareAt: 2899, image: draw(art.hair, "#e9d3c2"), category: "hair" },
      { name: "Vitamin C serum", price: 329, image: draw(art.serum, "#ffe6b8"), category: "skin" },
      { name: "Shea body butter", price: 189, image: draw(art.jar, "#f3e6da"), category: "skin" },
      { name: "Matte lipstick", price: 149, image: draw(art.lipstick, "#f2b8c6"), category: "makeup" },
      { name: "Hair growth oil", price: 219, image: draw(art.serum, "#d7ead2"), category: "hair" },
      { name: "Glow gift set", price: 499, compareAt: 599, image: draw(art.gift, "#f6d9e4"), category: "sets" },
    ],
    sections: {
      order: ["hero", "featured", "categories", "imageText", "reviews", "text", "delivery", "faq"],
      hero: { layout: "colour", eyebrow: "Glow season", headline: "Look good, feel better.", sub: "Hair, skincare and beauty that works for our skin and our hair." },
      featured: { title: "Customer favourites" },
      categories: { title: "Shop by need" },
      imageText: { title: "Tried on real skin", text: "We only stock what we've used ourselves, so you can buy with confidence." },
      text: { title: "Need help choosing?", text: "Tell us your hair or skin type and we'll suggest what to try first.", tint: true },
      faq: { items: [
        { q: "Are the wigs real human hair?", a: "Yes, unless it says synthetic in the name. Each listing shows the hair type and length." },
        { q: "Can I return beauty products?", a: "For hygiene reasons we can only take back items that are unopened and sealed." },
        { q: "How long does delivery take?", a: "2 to 4 working days in main centres, a little longer elsewhere." },
      ] },
    },
  },
  {
    id: "food",
    name: "Food and baking",
    hint: "Cakes, treats, meals, coffee",
    look: { theme: "soft", color: "#d9572b", font: "friendly", corners: "round" },
    categories: [
      { id: "cakes", name: "Cakes" },
      { id: "treats", name: "Treats" },
      { id: "meals", name: "Meals" },
      { id: "drinks", name: "Drinks" },
    ],
    samples: [
      { name: "Chocolate celebration cake", price: 450, image: draw(art.cake, "#e9c9a8"), category: "cakes" },
      { name: "Choc chip cookies, 12", price: 120, image: draw(art.cookie, "#f1d9a7"), category: "treats" },
      { name: "Beef lasagne for 4", price: 280, image: draw(art.meal, "#f4c7a1"), category: "meals" },
      { name: "Red velvet cupcakes, 6", price: 150, compareAt: 180, image: draw(art.cake, "#f2b8b8"), category: "cakes" },
      { name: "Cold brew coffee", price: 45, image: draw(art.cup, "#d9c2a7"), category: "drinks" },
      { name: "Weekly meal box", price: 650, image: draw(art.meal, "#d7ead2"), category: "meals" },
    ],
    sections: {
      order: ["hero", "featured", "text", "categories", "reviews", "delivery", "faq"],
      hero: { layout: "colour", eyebrow: "Baked fresh", headline: "Made fresh, delivered to your door.", sub: "Order by 12:00 for next-day delivery, or collect from us." },
      featured: { title: "This week's menu" },
      categories: { title: "What are you craving?" },
      text: { title: "Order times", text: "Order by 12:00 for next-day delivery. Cakes need 2 days' notice. We deliver Tuesday to Saturday.", tint: true },
      delivery: { items: [
        { title: "Made to order", text: "Baked fresh for you, never frozen" },
        { title: "Local delivery or collection", text: "Choose at checkout" },
        { title: "Safe checkout", text: "Pay by card or Instant EFT" },
      ] },
      faq: { items: [
        { q: "Where do you deliver?", a: "We deliver in our area and surrounds. Pop your address in at checkout to see if we reach you." },
        { q: "Can you do custom cakes?", a: "Yes. Message us at least 5 days before and tell us the occasion, size and flavour." },
        { q: "Do you cater for allergies?", a: "Each item lists what's in it. We bake in a kitchen that handles nuts, gluten and dairy." },
      ] },
    },
  },
  {
    id: "home",
    name: "Home and décor",
    hint: "Décor, kitchen, plants, furniture",
    look: { theme: "clean", color: "#5f7d63", font: "classic", corners: "soft" },
    categories: [
      { id: "decor", name: "Décor" },
      { id: "kitchen", name: "Kitchen" },
      { id: "plants", name: "Plants" },
      { id: "lighting", name: "Lighting" },
    ],
    samples: [
      { name: "Linen scatter cushion", price: 299, image: draw(art.cushion, "#e8e1d3"), category: "decor" },
      { name: "Ceramic mug", price: 129, image: draw(art.mug, "#dfe8df"), category: "kitchen" },
      { name: "Potted fiddle leaf fig", price: 549, image: draw(art.plant, "#e9dcc9"), category: "plants" },
      { name: "Rattan table lamp", price: 899, compareAt: 1099, image: draw(art.lamp, "#efe3c8"), category: "lighting" },
      { name: "Soy candle", price: 189, image: draw(art.candle, "#f3ece0"), category: "decor" },
      { name: "Stoneware mug set", price: 399, image: draw(art.mug, "#e4e0ea"), category: "kitchen" },
    ],
    sections: {
      order: ["hero", "categories", "featured", "imageText", "reviews", "delivery", "faq"],
      hero: { layout: "colour", eyebrow: "New season", headline: "Make home feel like you.", sub: "Pieces for every room, picked to last and easy to love." },
      categories: { title: "Shop by room" },
      featured: { title: "Bestsellers" },
      imageText: { title: "Thoughtfully made", text: "Natural materials and local makers wherever we can." },
    },
  },
  {
    id: "gifts",
    name: "Gifts and crafts",
    hint: "Handmade, candles, cards, hampers",
    look: { theme: "soft", color: "#7c4dbd", font: "friendly", corners: "round" },
    categories: [
      { id: "hampers", name: "Hampers" },
      { id: "candles", name: "Candles" },
      { id: "cards", name: "Cards" },
      { id: "handmade", name: "Handmade" },
    ],
    samples: [
      { name: "Birthday gift hamper", price: 650, image: draw(art.gift, "#eadcf5"), category: "hampers" },
      { name: "Hand-poured candle", price: 159, image: draw(art.candle, "#f5e6c8"), category: "candles" },
      { name: "Handmade greeting card", price: 45, image: draw(art.card, "#f6dede"), category: "cards" },
      { name: "Personalised tote", price: 249, compareAt: 299, image: draw(art.bag, "#dcebe2"), category: "handmade" },
      { name: "Self-care box", price: 499, image: draw(art.gift, "#f6d9e4"), category: "hampers" },
      { name: "Name mug", price: 179, image: draw(art.mug, "#e2e6f5"), category: "handmade" },
    ],
    sections: {
      order: ["hero", "featured", "categories", "text", "reviews", "delivery", "faq"],
      hero: { layout: "colour", eyebrow: "Made with love", headline: "Gifts they'll actually keep.", sub: "Handmade and personalised, wrapped and ready to give." },
      featured: { title: "Popular gifts" },
      categories: { title: "Find the perfect gift" },
      text: { title: "Personalise it", text: "Add a name or message at checkout. Personalised orders take 3 to 5 working days.", tint: true },
    },
  },
];

export const starterOf = (id: string | undefined) => starters.find((s) => s.id === id) ?? starters[0];

/** The first question: clothing shows as one choice, then the kind of clothes. */
export const clothing = starters.filter((s) => s.group === "clothing");

/** The sections a starter begins with, filled with its own words. */
export function starterSections(id: TradeId): Section[] {
  const st = starterOf(id);
  return st.sections.order.map((type) => {
    const sec = newSection(type, type);
    const words = (st.sections as Record<string, object | undefined>)[type];
    if (type === "delivery" && !words) return { ...sec, s: { items: common.delivery } } as Section;
    return words ? ({ ...sec, s: { ...sec.s, ...words } } as Section) : sec;
  });
}

/** Switch a kit to a starter. Keeps the seller's logo; the theme stays Clean on plans without themes. */
export function applyStarter(kit: BrandKit, id: TradeId, themesAllowed: boolean): BrandKit {
  const st = starterOf(id);
  return {
    ...kit,
    trade: id,
    ...st.look,
    theme: themesAllowed ? st.look.theme : "clean",
    sections: starterSections(id),
  };
}
