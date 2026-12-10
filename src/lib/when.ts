/** Dates the way people say them. Shared by the seller admin and HQ. */

export function ago(isoDate: string) {
  const s = (Date.now() - new Date(isoDate).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return new Date(isoDate).toLocaleDateString("en-ZA", { day: "numeric", month: "short" });
}

export const dateTime = (isoDate: string) =>
  new Date(isoDate).toLocaleString("en-ZA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** "10 December 2026", for documents. */
export const longDate = (date: string | Date) => new Date(date).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });
