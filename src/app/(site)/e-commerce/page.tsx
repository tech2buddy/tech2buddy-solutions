import type { Metadata } from "next";
import StorePlans from "@/components/StorePlans";
import EcommerceHero from "@/components/EcommerceHero";
import Crossroads from "@/components/Crossroads";

export const metadata: Metadata = {
  title: "E-commerce: online stores, plans and pricing",
  description: "A ready-made online shop for your business, priced in rand. Start free, or pay a flat monthly fee with nothing per sale.",
};

export default function EcommercePage() {
  return (
    <>
      <EcommerceHero />
      <StorePlans />
      <Crossroads current="studio" />
    </>
  );
}
