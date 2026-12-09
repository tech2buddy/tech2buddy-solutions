import { toCents } from "@/lib/money";
import { priceOrder, saMobile, isEmail, provinces, type Method } from "@/lib/order";
import { signCheckout } from "@/lib/payfast";
import { formatRand } from "@/lib/products";
import { site } from "@/lib/site";

/**
 * Turns a basket + customer details into a signed PayFast payment.
 * Prices are worked out here from the catalogue: the browser only says what and how many.
 */

type Body = {
  basket?: Record<string, number>;
  customer?: { firstName?: string; lastName?: string; email?: string; phone?: string };
  method?: Method;
  address?: { street?: string; suburb?: string; city?: string; postalCode?: string; province?: string };
  notes?: string;
};

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const bad = (error: string) => Response.json({ error }, { status: 400 });

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return bad("Something went wrong sending your order. Please try again.");
  }

  const method: Method = body.method === "collect" ? "collect" : "delivery";
  const order = priceOrder(body.basket ?? {}, method);
  if (!order.lines.length) return bad("Your basket is empty.");

  const c = body.customer ?? {};
  const firstName = (c.firstName ?? "").trim();
  const lastName = (c.lastName ?? "").trim();
  const email = (c.email ?? "").trim();
  const phone = saMobile(c.phone ?? "");
  if (!firstName || !lastName) return bad("Please add your first and last name.");
  if (!isEmail(email)) return bad("Please check your email address.");
  if (!phone) return bad("Please add a South African cellphone number, e.g. 082 123 4567.");

  let where = "Collect";
  if (method === "delivery") {
    const a = body.address ?? {};
    const street = (a.street ?? "").trim();
    const suburb = (a.suburb ?? "").trim();
    const city = (a.city ?? "").trim();
    const postalCode = (a.postalCode ?? "").trim();
    const province = (a.province ?? "").trim();
    if (!street || !city || !/^\d{4}$/.test(postalCode) || !provinces.includes(province)) return bad("Please complete your delivery address.");
    where = `Deliver: ${[street, suburb, city, postalCode, province].filter(Boolean).join(", ")}`;
  }

  const id = `T2B-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 36 ** 2).toString(36).toUpperCase().padStart(2, "0")}`;
  const origin = process.env.SITE_URL?.replace(/\/$/, "") || new URL(request.url).origin;
  const items = order.lines.map((l) => `${l.n}x ${l.p.name} (${l.p.code})`).join(", ");

  const payment = signCheckout({
    return_url: `${origin}/store/checkout/done?order=${id}`,
    cancel_url: `${origin}/store/checkout?cancelled=1`,
    notify_url: `${origin}/api/payfast/notify`,
    name_first: clip(firstName, 100),
    name_last: clip(lastName, 100),
    email_address: clip(email, 100),
    cell_number: phone,
    m_payment_id: id,
    amount: (toCents(order.total) / 100).toFixed(2), // PayFast wants Rand with exactly two decimals
    item_name: `Tech2Buddy order ${id}`,
    item_description: clip(`${items}${order.shipping ? ` + delivery ${formatRand(order.shipping)}` : ""}`, 255),
    // shown to you in the PayFast dashboard and payment emails
    custom_str1: clip(where, 255),
    custom_str2: clip(`Phone ${phone}`, 255),
    custom_str3: clip((body.notes ?? "").trim(), 255),
    // PayFast also emails the order to you
    email_confirmation: "1",
    confirmation_address: process.env.ORDERS_EMAIL || site.email,
  });

  return Response.json({ id, ...payment });
}
