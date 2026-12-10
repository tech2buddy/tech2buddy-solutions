"use client";

import { sum } from "../money";
import { useEffect, useState } from "react";
import { abroad, cities, rng, weighted } from "./seed";
import { clientProducts } from "./client";
import { isOurs } from "./place";
import type { Order } from "./types";

/**
 * DEMO visitors. Simulates people browsing the store right now so Live View can be tried.
 * When the database is connected, each page view is logged with the country and city Vercel
 * provides (no raw IP addresses stored) and this hook reads the last few minutes instead.
 */

export type Stage = "browsing" | "cart" | "checkout" | "purchased";
export type Visitor = {
  id: string;
  city?: string;
  province?: string;
  country: string;
  lat?: number;
  lon?: number;
  page: string;
  stage: Stage;
  device: "Phone" | "Computer" | "Tablet";
  source: string;
  seen: number; // ms timestamp
};

const clientPages = ["/", "/shop", "/shop?c=tees", "/shop?c=hoodies", "/cart"];
const ourPages = ["/store", "/store/shop", "/store/shop?c=audio", "/store/shop?c=power", "/store/checkout", "/", "/services"];
const sources = [
  { s: "Direct", w: 30 },
  { s: "Instagram", w: 24 },
  { s: "Google", w: 22 },
  { s: "WhatsApp", w: 14 },
  { s: "TikTok", w: 10 },
];

let counter = 0;
const ourNames = ["Buddy Buds", "GaN Brick 65W", "MagCharge 10K", "Braided USB-C, 2m", "Clear Armour Case", "Laptop Sleeve 14\""];
const clientNames = clientProducts("").map((p) => p.name);

function visitor(r = Math.random): Visitor {
  const pages = isOurs() ? ourPages : clientPages;
  const inSA = r() < 0.9;
  const c = weighted(cities, r());
  const stageRoll = r();
  const stage: Stage = stageRoll < 0.72 ? "browsing" : stageRoll < 0.88 ? "cart" : stageRoll < 0.96 ? "checkout" : "purchased";
  return {
    id: `v${++counter}`,
    ...(inSA ? { city: c.city, province: c.province, country: "South Africa", lat: c.lat, lon: c.lon } : { country: weighted(abroad, r()).country }),
    page: stage === "checkout" ? (isOurs() ? "/store/checkout" : "/checkout") : pages[Math.floor(r() * (pages.length - 1))],
    stage,
    device: r() < 0.74 ? "Phone" : r() < 0.9 ? "Computer" : "Tablet",
    source: weighted(sources, r()).s,
    seen: Date.now() - r() * 5 * 60_000,
  };
}

export type LiveEvent = { id: string; at: number; text: string; place: string; kind: Stage | "arrived" };

const where = (v: Visitor) => v.city ?? v.country;
const pickProduct = () => {
  const names = isOurs() ? ourNames : clientNames;
  return names[Math.floor(Math.random() * names.length)];
};

/** People on the site in the last 5 minutes, and a running feed of what they do. */
export function useLiveVisitors() {
  const [state, setState] = useState<{ visitors: Visitor[]; events: LiveEvent[] }>({ visitors: [], events: [] });
  useEffect(() => {
    const t0 = setTimeout(() => {
      const visitors = Array.from({ length: 10 + Math.floor(Math.random() * 6) }, () => visitor());
      const events: LiveEvent[] = visitors
        .filter((v) => v.stage !== "browsing")
        .map((v) => ({
          id: `e${v.id}`,
          at: v.seen,
          place: where(v),
          kind: v.stage,
          text: v.stage === "cart" ? `added ${pickProduct()} to cart` : v.stage === "checkout" ? "started checkout" : `bought ${pickProduct()}`,
        }))
        .sort((a, b) => b.at - a.at);
      setState({ visitors, events });
    }, 0);
    const t = setInterval(() => {
      setState(({ visitors, events }) => {
        const now = Date.now();
        const fresh: LiveEvent[] = [];
        const kept = visitors.filter((v) => v.seen > now - 5 * 60_000 && Math.random() > 0.1);
        const moved = kept.map((v) => {
          if (Math.random() >= 0.1 || v.stage === "purchased") return v;
          const stage: Stage = v.stage === "browsing" ? "cart" : v.stage === "cart" ? "checkout" : "purchased";
          fresh.push({
            id: `e${v.id}-${now}`,
            at: now,
            place: where(v),
            kind: stage,
            text: stage === "cart" ? `added ${pickProduct()} to cart` : stage === "checkout" ? "started checkout" : `bought ${pickProduct()}`,
          });
          return { ...v, stage, seen: now };
        });
        const arrivals = Math.random() < 0.65 ? Array.from({ length: 1 + Math.floor(Math.random() * 2) }, () => ({ ...visitor(), stage: "browsing" as Stage, seen: now })) : [];
        arrivals.forEach((v) => fresh.push({ id: `e${v.id}`, at: now, place: where(v), kind: "arrived", text: `arrived from ${v.source}` }));
        return { visitors: [...moved, ...arrivals].slice(-28), events: [...fresh, ...events].slice(0, 30) };
      });
    }, 3500);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, []);
  return state;
}

/** Sessions per day for the last N days, made to line up with the demo orders (about 2–3% convert). */
export function dailySessions(orders: Order[], days: number) {
  const r = rng(77);
  const out: { day: string; sessions: number; orders: number; sales: number; carts: number; checkouts: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString("en-CA"); // 2026-12-10, the local day (not UTC, which is still yesterday at midnight here)
    const todays = orders.filter((o) => o.status !== "cancelled" && new Date(o.createdAt).toDateString() === d.toDateString());
    const n = todays.length;
    const sessions = Math.round(55 + n * 38 + r() * 40);
    out.push({
      day: key,
      sessions,
      orders: n,
      sales: sum(todays.flatMap((o) => [o.total, -o.refunded])),
      carts: Math.round(sessions * (0.09 + r() * 0.03)),
      checkouts: Math.max(n, Math.round(sessions * (0.04 + r() * 0.015))),
    });
  }
  return out;
}

/** Where sessions come from over the period (demo split). */
export const trafficSources = [
  { label: "Instagram", share: 0.31 },
  { label: "Direct", share: 0.26 },
  { label: "Google search", share: 0.2 },
  { label: "WhatsApp", share: 0.15 },
  { label: "TikTok", share: 0.08 },
];
export const devices = [
  { label: "Phone", share: 0.76 },
  { label: "Computer", share: 0.19 },
  { label: "Tablet", share: 0.05 },
];
