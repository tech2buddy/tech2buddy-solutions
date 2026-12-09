/**
 * The admin's data shapes. They mirror the database tables we'll create later
 * (products, categories, orders, discounts, staff, activity), so the screens won't change when the
 * demo data is swapped for the real database.
 */

export type ProductStatus = "active" | "draft" | "archived";

export type AdminProduct = {
  code: string; // also the SKU
  name: string;
  spec: string;
  category: string; // category id
  price: number; // what the shopper pays now (Rand)
  compareAt?: number; // the "was" price; set higher than price to show a special
  saleStart?: string; // ISO date; empty = the special is on now
  saleEnd?: string; // ISO date; empty = no end
  cost?: number; // what we paid, for margin (never shown in the shop)
  stock: number;
  lowStockAt: number;
  status: ProductStatus;
  badge?: "New" | "Best seller" | "Low stock";
  image?: string; // the main photo (always the first of `images`)
  images?: string[]; // every photo, in the order shoppers see them
  about: string;
  updatedAt: string;
  // the rest mirrors Shopify's product page
  barcode?: string; // ISBN, UPC, GTIN…
  trackStock?: boolean; // default on
  sellWhenOut?: boolean; // keep selling at 0 (back-orders)
  physical?: boolean; // default on; needs delivery
  weight?: number; // kg, for courier rates
  chargeVat?: boolean; // default on; prices include 15% VAT
  type?: string; // e.g. "Charger"
  vendor?: string; // brand or supplier
  tags?: string[];
  options?: ProductOption[]; // e.g. Colour: Black, White
  variants?: Variant[]; // one per combination of option values
  seoTitle?: string;
  seoDescription?: string;
  handle?: string; // the product's web address, e.g. "gan-brick-65w"
  alt?: Record<string, string>; // photo → description for screen readers and Google
};

export type ProductOption = { name: string; values: string[] };
export type Variant = { id: string; values: string[]; price: number; stock: number; sku: string; image?: string };

export type Category = { id: string; name: string; description: string };

/** Shopify keeps money and parcel apart: an order can be paid but not sent, or sent and later refunded. */
export type PaymentStatus = "pending" | "paid" | "partially_paid" | "partially_refunded" | "refunded" | "voided";
export type FulfilmentStatus = "unfulfilled" | "ready" | "shipped" | "delivered" | "collected";
export type OrderStatus = "open" | "archived" | "cancelled";
export type PayMethod = "Card" | "Instant EFT" | "Apple Pay" | "SnapScan" | "Capitec Pay" | "EFT (manual)" | "Cash" | "Card machine" | "Gift card";

export type OrderLine = { code: string; name: string; price: number; qty: number; image?: string };
export type TimelineEvent = { at: string; text: string; by?: string; comment?: boolean };

export type Order = {
  id: string; // order number shown to staff and customers, e.g. "1042"
  createdAt: string;
  customer: { name: string; email: string; phone: string };
  method: "delivery" | "collect";
  address?: { street: string; suburb: string; city: string; province: string; postal: string };
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  shipping: number;
  total: number;
  refunded: number;
  payment: PaymentStatus;
  payMethod: PayMethod;
  pfPaymentId?: string; // PayFast's id for the payment, used for refunds
  fulfilment: FulfilmentStatus;
  tracking?: { carrier: string; number: string };
  status: OrderStatus;
  note: string;
  tags: string[];
  timeline: TimelineEvent[]; // newest first
  source?: "online" | "manual"; // manual = created by staff (WhatsApp, walk-in, phone)
  owing?: number; // after an edit: more than 0 = the customer owes us; less than 0 = we owe them
  returns?: OrderReturn[];
  giftCard?: { code: string; amount: number }; // part (or all) of the total paid with a gift card
  points?: { used: number; value: number }; // loyalty points spent on this order; their Rand value is part of `discount`
};

/** A gift card: a code with money on it that pays for orders until it runs out. */
export type GiftCard = {
  id: string;
  code: string; // e.g. GIFT-7K2M-9QXP
  initial: number;
  balance: number;
  createdAt: string;
  expiresAt?: string;
  to?: string; // who it's for
  note: string;
  active: boolean;
  uses: { at: string; orderId: string; amount: number }[];
};

export type OrderReturn = {
  id: string;
  at: string;
  lines: { code: string; name: string; qty: number; price: number }[];
  reason: string;
  status: "open" | "received" | "closed";
};

export type DiscountKind = "percent" | "amount" | "free_shipping" | "bxgy";
export type Discount = {
  id: string;
  code: string; // the code shoppers type; for automatic discounts, the title shown in the cart
  auto?: boolean; // automatic: applies by itself when the order qualifies, no code needed
  kind: DiscountKind;
  value: number; // percent or Rand; ignored for free shipping; for buy X get Y, the percent off the free items (100 = free)
  appliesTo?: "all" | "products" | "categories"; // which items count (default all)
  targets?: string[]; // product codes or category ids
  buyQty?: number; // buy X get Y: how many to buy…
  getQty?: number; // …and how many get the discount (the cheapest ones)
  minSpend: number;
  limit?: number; // total uses allowed
  used: number;
  startsAt: string;
  endsAt?: string;
  active: boolean;
};

export type Role = "Owner" | "Manager" | "Packer";
export type Staff = { id: string; name: string; email: string; role: Role; twoFA: boolean; lastActive: string };
export type Activity = { at: string; who: string; text: string };

export type Settings = {
  payfast: { mode: "test" | "live"; merchantId: string; keySet: boolean; passphraseSet: boolean; lastNotification?: string };
  store: { name: string; email: string; phone: string; vatNumber: string; address: string };
  delivery: { fee: number; freeFrom: number; eta: string; collectAddress: string };
  alerts?: { sound: boolean; email: boolean }; // new-order alerts
  loyalty?: { on: boolean; earnPer: number; pointValue: number }; // 1 point per R earnPer spent; each point is worth R pointValue
  offline?: { eft: boolean; bank: { holder: string; bank: string; account: string; branch: string }; cashOnCollect: boolean };
  plan?: import("./plans").PlanId; // the package this store is on (Tech2Buddy itself: Pro)
};

export type StockReason = "Sold" | "Received" | "Returned" | "Damaged" | "Counted" | "Correction" | "Order edited";
/** One change to stock, so missing stock can be traced. */
export type StockMove = { at: string; code: string; sku?: string; name: string; change: number; after: number; reason: StockReason; note?: string; by: string };

/** What the shop knows about a customer beyond their orders. */
export type CustomerInfo = { note: string; tags: string[]; marketing: boolean; erasedAt?: string; pointsUsed?: number };

/** Someone who filled in checkout but didn't pay. */
export type Checkout = {
  id: string;
  at: string;
  customer: { name: string; email: string; phone: string };
  lines: OrderLine[];
  subtotal: number;
  marketing: boolean; // ticked "send me offers" at checkout
  remindedAt?: string;
  recovered?: string; // the order number if they came back and paid
};

export type EmailKind = "confirmation" | "shipped" | "ready" | "refund" | "abandoned" | "staff";
export type EmailTemplate = { subject: string; body: string };

/** Words on the shop that staff can change without code. */
export type SiteContent = {
  announcement: { on: boolean; text: string; link: string };
  hero: { headline: string; sub: string; button: string; link: string };
  poweredBy?: boolean; // "Powered by Tech2Buddy" in the shop footer; only Pro can switch it off
};

export type AdminState = {
  version: 1;
  seededAt: string;
  products: AdminProduct[];
  categories: Category[];
  orders: Order[];
  discounts: Discount[];
  staff: Staff[];
  activity: Activity[]; // newest first
  settings: Settings;
  stockLog: StockMove[]; // newest first
  customers: Record<string, CustomerInfo>; // by customerKey()
  checkouts: Checkout[];
  emails: Record<EmailKind, EmailTemplate>;
  content: SiteContent;
  giftCards: GiftCard[];
  viewAs?: Role; // demo only: see the admin as a manager or packer would
};
