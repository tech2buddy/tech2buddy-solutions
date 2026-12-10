import type { Metadata } from "next";
import PinBox from "@/components/hq/PinBox";

export const metadata: Metadata = { title: "HQ", robots: { index: false, follow: false } };

// Shown in place of any HQ page until the PIN is entered (src/proxy.ts)
export default function Page() {
  return <PinBox />;
}
