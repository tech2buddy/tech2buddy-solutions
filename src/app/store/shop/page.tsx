import type { Metadata } from "next";
import Shop from "@/components/Shop";

export const metadata: Metadata = {
  title: "Shop",
  description: "The full Tech2Buddy range: chargers, power banks, audio, cables and cases. Build one basket and order on WhatsApp.",
};

export default function ShopPage() {
  return (
    <div className="pb-40 md:pb-48">
      <Shop />
    </div>
  );
}
