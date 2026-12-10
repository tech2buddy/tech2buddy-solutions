import { useEffect, useState } from "react";

/** Short confirmations at the bottom of the screen. Shared by the seller admin and HQ. */

export type Toast = { id: number; text: string };
let toastId = 0;
const toastListeners = new Set<(t: Toast) => void>();

export function notify(text: string) {
  const t = { id: ++toastId, text };
  toastListeners.forEach((fn) => fn(t));
}

export function useToasts() {
  const [list, setList] = useState<Toast[]>([]);
  useEffect(() => {
    const add = (t: Toast) => {
      setList((l) => [...l.slice(-2), t]);
      setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), 2800);
    };
    toastListeners.add(add);
    return () => {
      toastListeners.delete(add);
    };
  }, []);
  return list;
}
