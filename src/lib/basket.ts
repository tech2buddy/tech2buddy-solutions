"use client";

import { useEffect, useState } from "react";
import { productByCode } from "./products";

/** The basket, kept on this device (same key the shop uses), so it follows you from the store page to the shop. */
export const BASKET_KEY = "t2b-basket";
export type Basket = Record<string, number>; // product code -> quantity

export function useBasket() {
  const [basket, setBasket] = useState<Basket>({});
  const [ready, setReady] = useState(false); // false until the saved basket has been read
  useEffect(() => {
    const load = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(BASKET_KEY) || "{}") as Basket;
        setBasket(Object.fromEntries(Object.entries(saved).filter(([c, n]) => productByCode(c) && n > 0)));
      } catch {}
      setReady(true);
    };
    const t = setTimeout(load, 0);
    window.addEventListener("storage", load);
    return () => {
      clearTimeout(t);
      window.removeEventListener("storage", load);
    };
  }, []);

  const setQty = (code: string, n: number) =>
    setBasket((b) => {
      const next = { ...b };
      if (n <= 0) delete next[code];
      else next[code] = Math.min(n, 99);
      try {
        localStorage.setItem(BASKET_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  const count = Object.values(basket).reduce((s, n) => s + n, 0);
  const clear = () => {
    setBasket({});
    try {
      localStorage.removeItem(BASKET_KEY);
    } catch {}
  };

  return { basket, setQty, count, ready, clear };
}
