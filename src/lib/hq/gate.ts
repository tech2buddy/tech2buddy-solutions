import { createHash, timingSafeEqual } from "node:crypto";

/**
 * The lock on HQ until it has real logins: one PIN for the team.
 * TEMPORARY: the PIN is in the code, so anyone who can read the code can get in. That's only fine while
 * HQ holds made-up data. Set HQ_PASSWORD where the site is hosted to replace it.
 */
export const hqPin = () => process.env.HQ_PASSWORD || "200325";

/** Whether the browser sent the right PIN. It arrives as "name:PIN"; any name will do. */
export function mayEnter(pin: string, authorization: string | null) {
  const [kind, value] = (authorization ?? "").split(" ");
  if (!pin || kind.toLowerCase() !== "basic" || !value) return false;
  const sent = Buffer.from(value, "base64").toString("utf8");
  const at = sent.indexOf(":");
  return at >= 0 && same(sent.slice(at + 1), pin);
}

// hashed first, so the time it takes gives nothing away
const same = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));
const hash = (x: string) => createHash("sha256").update(x).digest();
