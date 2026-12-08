// PLACEHOLDER catalogue: replace with your real products, specs and prices.
export type Product = {
  code: string;
  name: string;
  spec: string;
  category: "Power" | "Charging" | "Audio" | "Cables" | "Protection";
  price: number; // Rand
  badge?: "New" | "Best seller" | "Low stock";
  image?: string; // transparent cutout in /public/store
};

export const products: Product[] = [
  { code: "T2B-P01", name: "MagCharge 10K", spec: "10 000 mAh · Magnetic · 20W", category: "Power", price: 349, badge: "Best seller" },
  { code: "T2B-C01", name: "GaN Brick 65W", spec: "2× USB-C · 1× USB-A · Foldable", category: "Charging", price: 399, image: "/store/t2b-c01.webp" },
  { code: "T2B-A01", name: "Buddy Buds", spec: "ANC · 30h case · USB-C", category: "Audio", price: 449, badge: "New", image: "/store/t2b-a01.webp" },
  { code: "T2B-X01", name: "Braided USB-C, 2m", spec: "100W · 480 Mbps · Nylon", category: "Cables", price: 99, image: "/store/t2b-x01.webp" },
  { code: "T2B-S01", name: "Laptop Sleeve 14\"", spec: "Felt · Vegan leather · Pocket", category: "Protection", price: 249, image: "/store/t2b-s01.webp" },
  { code: "T2B-S02", name: "Clear Armour Case", spec: "Drop-tested · MagSafe ring", category: "Protection", price: 129, badge: "Low stock", image: "/store/t2b-s02.webp" },
];

export const formatRand = (n: number) => `R${n.toLocaleString("en-ZA")}`;
