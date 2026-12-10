import { createHash, timingSafeEqual } from "node:crypto";

/**
 * The lock on HQ until it has real logins: one password, set as HQ_PASSWORD where the site is hosted.
 * "closed": no password is set (or it's too short to be safe), so HQ doesn't exist for anyone.
 */
export const shortest = 12;

export function gate(password: string | undefined, authorization: string | null): "open" | "ask" | "closed" {
  if (!password || password.length < shortest) return "closed";
  const [kind, value] = (authorization ?? "").split(" ");
  if (kind.toLowerCase() !== "basic" || !value) return "ask";
  const sent = Buffer.from(value, "base64").toString("utf8");
  // "name:password". Any name will do; the password may itself contain a colon
  const at = sent.indexOf(":");
  return at >= 0 && same(sent.slice(at + 1), password) ? "open" : "ask";
}

// hashed first, so the time it takes gives nothing away about the password or its length
const same = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));
const hash = (x: string) => createHash("sha256").update(x).digest();
