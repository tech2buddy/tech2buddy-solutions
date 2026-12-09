import Crossroads from "@/components/Crossroads";
import type { Metadata } from "next";
import Store from "@/components/Store";

export const metadata: Metadata = { title: "Store", description: "Tech accessories for students, teams and offices. Order online or request a bulk quote." };

export default function StorePage() {
  return (
    <>
      <div className="pb-16 md:pb-24">
        <Store />
      </div>
      <Crossroads current="store" />
    </>
  );
}
