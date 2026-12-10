/**
 * The store screens run in two places: a client's admin (/admin) and our own store inside HQ
 * (/hq/our-store). Each has its own data and its own links, so nothing crosses over.
 */

export const ownBase = "/hq/our-store";
export const clientBase = "/admin";

/** Are we looking at our own store? HQ never opens a client's data, so anything under /hq is ours. */
export const isOurs = () => typeof window !== "undefined" && /^\/hq(\/|$)/.test(window.location.pathname);

/** A link to a store screen, in whichever place we are: to("/orders"). */
export const to = (path = "") => (isOurs() ? ownBase : clientBase) + path;

/** The same screen's address in a client's admin, which is how the role list names pages. */
export const asClient = (path: string) => (path === ownBase || path.startsWith(ownBase + "/") ? clientBase + path.slice(ownBase.length) : path);
