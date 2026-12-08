import type { Metadata } from "next";
import Store from "@/components/Store";

export const metadata: Metadata = { title: "Store", description: "Tech accessories for students, teams and offices. Order on WhatsApp or request a bulk quote." };

export default function StorePage() {
  return (
    <div className="pb-28 md:pb-36">
      <Store />
    </div>
  );
}
