"use client";

import { useSyncExternalStore } from "react";
import { notify } from "../toast";
import { defaultKit, migrateKit, type BrandKit } from "./brand";
import { demoClient } from "./client";
import { isOurs } from "./place";
import { applyStarter } from "./starters";

/** The store's saved look: its logo, colour and font. The shop, invoices and reports all read it from here. */

// our own shop and the demo client each keep their own design
const key = () => (isOurs() ? "t2b-brand-demo" : "t2b-client-brand-demo");
const firstKit = () => (isOurs() ? defaultKit : applyStarter(defaultKit, demoClient.trade, true));
const listeners = new Set<() => void>();
const cache = new Map<string, BrandKit>();

export function readKit(): BrandKit {
  const k = key();
  let kit = cache.get(k);
  if (!kit) {
    try {
      const raw = localStorage.getItem(k);
      kit = raw ? migrateKit(JSON.parse(raw)) : firstKit();
    } catch {
      kit = firstKit();
    }
    cache.set(k, kit);
  }
  return kit;
}

export function saveKit(k: BrandKit) {
  try {
    localStorage.setItem(key(), JSON.stringify(k));
    cache.set(key(), k);
    listeners.forEach((f) => f());
    notify("Published. Your shop has the new look.");
    return true;
  } catch {
    notify("Couldn't save: your photos are too big for this demo. Try smaller ones.");
    return false;
  }
}

export const useKit = () =>
  useSyncExternalStore(
    (f) => (listeners.add(f), () => listeners.delete(f)),
    readKit,
    () => defaultKit,
  );
