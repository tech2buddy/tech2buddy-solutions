import type { Metadata } from "next";
import Checkout from "@/components/Checkout";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Pay for your Tech2Buddy order securely with PayFast: card, Instant EFT and more.",
  robots: { index: false },
};

export default function CheckoutPage() {
  return <Checkout />;
}
