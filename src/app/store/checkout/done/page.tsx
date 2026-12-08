import type { Metadata } from "next";
import OrderDone from "@/components/OrderDone";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default function OrderDonePage() {
  return <OrderDone />;
}
