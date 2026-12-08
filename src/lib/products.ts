// PLACEHOLDER catalogue: replace with your real products, specs, prices and warranty terms.
// Every detail below shows in the product pop-up, so check each one against the real item before going live.
export type Product = {
  code: string;
  name: string;
  spec: string; // one line under the name on the card
  category: "Power" | "Charging" | "Audio" | "Cables" | "Protection";
  price: number; // Rand
  badge?: "New" | "Best seller" | "Low stock";
  image?: string; // transparent cutout in /public/store
  gallery?: string[]; // extra real photos (any background) in /public/store, shown after the main one
  about: string; // the description
  highlights: string[]; // what makes it worth buying, short
  specs: [string, string][]; // label, value
  inBox: string[];
  warranty: string; // e.g. "6-month"
  pairsWith?: string[]; // codes of products to suggest with it
};

export const products: Product[] = [
  {
    code: "T2B-P01",
    name: "MagCharge 10K",
    spec: "10 000 mAh · Magnetic · 20W",
    category: "Power",
    price: 349,
    badge: "Best seller",
    about:
      "A slim magnetic power bank that snaps onto the back of your phone and charges it without a cable, or tops up anything over USB-C at 20W. Roughly two full phone charges, small enough for a jeans pocket.",
    highlights: ["Snaps on magnetically (MagSafe phones and cases)", "20W USB-C fast charging, in and out", "Charge two devices at once", "LED battery level"],
    specs: [
      ["Capacity", "10 000 mAh"],
      ["Wireless", "Magnetic, up to 15W"],
      ["USB-C", "20W in and out (PD)"],
      ["Recharge time", "About 3 hours at 20W"],
      ["Size", "105 × 68 × 17 mm"],
      ["Weight", "About 200 g"],
    ],
    inBox: ["MagCharge 10K", "USB-C to USB-C cable (30 cm)", "Quick-start card"],
    warranty: "6-month",
    pairsWith: ["T2B-S02", "T2B-C01", "T2B-X01"],
  },
  {
    code: "T2B-C01",
    name: "GaN Brick 65W",
    spec: "2× USB-C · 1× USB-A · Foldable",
    category: "Charging",
    price: 399,
    image: "/store/t2b-c01.webp",
    about:
      "One small charger for your laptop, phone and earbuds at the same time. GaN keeps it cool and about half the size of a normal laptop brick, and the prongs fold away for your bag.",
    highlights: ["Charges a laptop at full speed (65W)", "Three devices at once", "Runs cool and compact (GaN)", "Foldable prongs"],
    specs: [
      ["Total output", "65W"],
      ["Ports", "2× USB-C, 1× USB-A"],
      ["Fast charging", "USB-C Power Delivery 3.0, Quick Charge"],
      ["Input", "100–240V AC"],
      ["Size", "About 52 × 52 × 30 mm"],
    ],
    inBox: ["GaN Brick 65W", "Quick-start card"],
    warranty: "6-month",
    pairsWith: ["T2B-X01", "T2B-S01", "T2B-P01"],
  },
  {
    code: "T2B-A01",
    name: "Buddy Buds",
    spec: "ANC · 30h case · USB-C",
    category: "Audio",
    price: 449,
    badge: "New",
    image: "/store/t2b-a01.webp",
    about:
      "Wireless earbuds with active noise cancelling for loud res rooms, taxis and open-plan offices. Switch to transparency mode to hear what's around you, and get up to 30 hours with the case.",
    highlights: ["Active noise cancelling", "Transparency mode", "Up to 30 hours with the case", "Touch controls and voice assistant"],
    specs: [
      ["Battery", "6 h buds, 30 h with case"],
      ["Bluetooth", "5.3"],
      ["Charging", "USB-C"],
      ["Water resistance", "IPX4 (sweat and splashes)"],
      ["Controls", "Touch"],
    ],
    inBox: ["Buddy Buds and charging case", "Ear tips (S, M, L)", "USB-C cable"],
    warranty: "6-month",
    pairsWith: ["T2B-C01", "T2B-X01", "T2B-P01"],
  },
  {
    code: "T2B-X01",
    name: "Braided USB-C, 2m",
    spec: "100W · 480 Mbps · Nylon",
    category: "Cables",
    price: 99,
    image: "/store/t2b-x01.webp",
    about:
      "A long, tough USB-C cable that can fast-charge a laptop, not just a phone. Nylon braiding and strong ends mean it survives bags, desks and being yanked out of the wall.",
    highlights: ["Charges laptops (up to 100W)", "2 m: reaches the bed or the couch", "Braided nylon, reinforced ends", "Works with phones, tablets and laptops"],
    specs: [
      ["Length", "2 m"],
      ["Power", "Up to 100W (USB-C PD)"],
      ["Data", "480 Mbps (USB 2.0)"],
      ["Connectors", "USB-C to USB-C"],
      ["Jacket", "Braided nylon"],
    ],
    inBox: ["Cable", "Strap tie"],
    warranty: "6-month",
    pairsWith: ["T2B-C01", "T2B-P01", "T2B-A01"],
  },
  {
    code: "T2B-S01",
    name: "Laptop Sleeve 14\"",
    spec: "Felt · Vegan leather · Pocket",
    category: "Protection",
    price: 249,
    image: "/store/t2b-s01.webp",
    about:
      "A soft felt sleeve that keeps your laptop safe from scratches and bumps in your backpack, with a vegan leather flap and a front pocket for your charger and cable.",
    highlights: ["Fits laptops up to 14 inches", "Thick felt cushions bumps", "Front pocket for charger and cable", "Vegan leather flap"],
    specs: [
      ["Fits", "Laptops up to 14\""],
      ["Material", "Felt with vegan leather trim"],
      ["Closure", "Flap"],
      ["Pocket", "Front, fits a charger and cable"],
    ],
    inBox: ["Laptop sleeve"],
    warranty: "6-month",
    pairsWith: ["T2B-C01", "T2B-X01", "T2B-P01"],
  },
  {
    code: "T2B-S02",
    name: "Clear Armour Case",
    spec: "Drop-tested · MagSafe ring",
    category: "Protection",
    price: 129,
    badge: "Low stock",
    image: "/store/t2b-s02.webp",
    about:
      "A clear case that shows off your phone and protects it properly: cushioned corners, raised edges around the screen and camera, and a built-in magnetic ring for MagSafe chargers and mounts.",
    highlights: ["Cushioned, drop-tested corners", "Built-in magnetic ring", "Raised edges protect screen and camera", "Stays clear (anti-yellowing)"],
    specs: [
      ["Fits", "Popular iPhone and Samsung models: tell us yours"],
      ["Material", "Clear polycarbonate back, TPU edges"],
      ["Magnetic", "Yes, MagSafe compatible"],
      ["Wireless charging", "Works through the case"],
    ],
    inBox: ["Case"],
    warranty: "6-month",
    pairsWith: ["T2B-P01", "T2B-C01", "T2B-X01"],
  },
];

export const formatRand = (n: number) => `R${n.toLocaleString("en-ZA")}`;
export const productByCode = (code: string) => products.find((p) => p.code === code);
