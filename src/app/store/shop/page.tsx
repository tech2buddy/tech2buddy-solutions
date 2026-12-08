import Crossroads from "@/components/Crossroads";
import type { Metadata } from "next";
import Shop from "@/components/Shop";

export const metadata: Metadata = {
  title: "Shop",
  description: "The full Tech2Buddy range: chargers, power banks, audio, cables and cases. Build one basket and order online.",
};

export default function ShopPage() {
  return (
    <div className="pb-24">
      <div className="pb-16 md:pb-24">
        <Shop />
      </div>
      <Crossroads current="store" />
    </div>
  );
}
