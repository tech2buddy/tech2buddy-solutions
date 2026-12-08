import { createHash } from "node:crypto";

/**
 * PayFast (payfast.io), the South African payment gateway: cards, Instant EFT, SnapScan, Zapper and more.
 * Server-only: this file holds the merchant secrets.
 *
 * Settings come from environment variables (see .env.example). With none set, it runs against
 * PayFast's public SANDBOX test merchant, so nothing real is charged.
 */

// PayFast's shared public sandbox account (the older 10000100 test account rejects signed payments)
const SANDBOX = { id: "10004002", key: "q1cd2rdny4a53", passphrase: "payfast" };

export function payfastConfig() {
  const id = process.env.PAYFAST_MERCHANT_ID;
  const live = !!id && process.env.PAYFAST_SANDBOX !== "true";
  return {
    live,
    merchantId: id || SANDBOX.id,
    merchantKey: process.env.PAYFAST_MERCHANT_KEY || SANDBOX.key,
    passphrase: id ? (process.env.PAYFAST_PASSPHRASE ?? "") : SANDBOX.passphrase,
    host: live ? "https://www.payfast.co.za" : "https://sandbox.payfast.co.za",
  };
}

/** PHP's urlencode(): what PayFast signs with (spaces as +, uppercase hex, !'()* encoded). */
function phpEncode(v: string) {
  return encodeURIComponent(v)
    .replace(/[!'()*~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, "+");
}

const md5 = (s: string) => createHash("md5").update(s).digest("hex");

// The order PayFast expects checkout fields in (the signature is over this order).
const FIELD_ORDER = [
  "merchant_id",
  "merchant_key",
  "return_url",
  "cancel_url",
  "notify_url",
  "name_first",
  "name_last",
  "email_address",
  "cell_number",
  "m_payment_id",
  "amount",
  "item_name",
  "item_description",
  "custom_str1",
  "custom_str2",
  "custom_str3",
  "custom_str4",
  "custom_str5",
  "email_confirmation",
  "confirmation_address",
] as const;
export type CheckoutFields = Partial<Record<(typeof FIELD_ORDER)[number], string>>;

/** Fields + signature for the form the browser posts to PayFast. Empty fields are left out, as PayFast requires. */
export function signCheckout(input: CheckoutFields) {
  const cfg = payfastConfig();
  const data: CheckoutFields = { ...input, merchant_id: cfg.merchantId, merchant_key: cfg.merchantKey };
  const fields: [string, string][] = [];
  for (const k of FIELD_ORDER) {
    const v = data[k]?.trim();
    if (v) fields.push([k, v]);
  }
  let str = fields.map(([k, v]) => `${k}=${phpEncode(v)}`).join("&");
  if (cfg.passphrase) str += `&passphrase=${phpEncode(cfg.passphrase.trim())}`;
  return { action: `${cfg.host}/eng/process`, fields: [...fields, ["signature", md5(str)]] as [string, string][] };
}

/**
 * Checks a payment notification (ITN) really came from PayFast:
 * the signature matches, and PayFast's own server confirms it as VALID.
 */
export async function verifyNotification(posted: [string, string][]) {
  const cfg = payfastConfig();
  const pairs: string[] = [];
  let signature = "";
  for (const [k, v] of posted) {
    if (k === "signature") {
      signature = v;
      break;
    }
    pairs.push(`${k}=${phpEncode(v)}`);
  }
  const paramString = pairs.join("&");
  const expected = md5(cfg.passphrase ? `${paramString}&passphrase=${phpEncode(cfg.passphrase)}` : paramString);
  if (!signature || signature !== expected) return { ok: false, reason: "bad signature" };

  const res = await fetch(`${cfg.host}/eng/query/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: paramString,
  });
  const text = (await res.text()).trim();
  return text === "VALID" ? { ok: true as const } : { ok: false, reason: `PayFast said ${text}` };
}
