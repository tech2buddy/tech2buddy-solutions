import Crossroads from "@/components/Crossroads";
import type { Metadata } from "next";
import Procurement from "@/components/Procurement";
import { HomeCTA } from "@/components/HomeSections";

export const metadata: Metadata = { title: "For business", description: "Quotations, contracts, RFQs and tenders. Easy to buy from, easy to work with." };

export default function BusinessPage() {
  return (
    <>
      <Procurement />
      <HomeCTA />
      <Crossroads current="business" />
    </>
  );
}
