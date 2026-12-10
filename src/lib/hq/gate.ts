import { createHash, timingSafeEqual } from "node:crypto";

/**
 * The lock on HQ until it has real logins: one 6-digit PIN for the team.
 * TEMPORARY: the PIN is in the code, so anyone who can read the code can get in. That's only fine while
 * HQ holds made-up data. Set HQ_PIN where the site is hosted to replace it.
 */
export const hqPin = () => process.env.HQ_PIN || "200325";

/** The cookie that remembers this browser entered the PIN. A new PIN makes old ones useless. */
export const pass = "t2b-hq";
export const passFor = (pin: string) => hash(`Tech2Buddy HQ ${pin}`).toString("hex");

export const rightPin = (sent: unknown, pin = hqPin()) => typeof sent === "string" && same(sent, pin);
export const mayEnter = (cookie: string | undefined, pin = hqPin()) => !!cookie && same(cookie, passFor(pin));

// hashed first, so the time it takes gives nothing away
const same = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));
const hash = (x: string) => createHash("sha256").update(x).digest();
