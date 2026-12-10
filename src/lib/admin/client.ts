import { percentOf } from "../money";
import { starterOf, type TradeId } from "./starters";
import type { AdminProduct, Category, SiteContent } from "./types";

/**
 * DEMO: the made-up client whose shop the clients' admin shows until real sellers sign in.
 * Our own store is not here; it lives in HQ.
 */
export const demoClient = {
  name: "Kasi Thread Co",
  trade: "street" as TradeId,
  owner: "Sipho Dlamini",
  email: "hello@kasithread.example",
  staff: "orders@kasithread.example",
};

const look = starterOf(demoClient.trade);
const stock = [24, 3, 17, 62, 9, 0]; // one runs low and one is sold out, so every screen has something in it

export const clientCategories: Category[] = look.categories.map((c) => ({ ...c, description: "" }));

export const clientProducts = (updatedAt: string): AdminProduct[] =>
  look.samples.map((s, i) => ({
    code: `KTC-${String(i + 1).padStart(2, "0")}`,
    name: s.name,
    spec: "",
    category: s.category,
    price: s.price,
    compareAt: s.compareAt,
    cost: percentOf(s.price, 45),
    stock: stock[i] ?? 10,
    lowStockAt: 5,
    status: "active",
    image: s.image,
    about: "",
    updatedAt,
  }));

export const clientContent: SiteContent = {
  announcement: { on: false, text: "Free delivery on orders over R1 000", link: "/shop" },
  hero: { headline: "Built for the block.", sub: "Heavyweight tees, hoodies and caps, made in small runs.", button: "Shop the drop", link: "/shop" },
};
