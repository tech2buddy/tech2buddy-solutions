import Crossroads from "@/components/Crossroads";
import type { Metadata } from "next";
import Services from "@/components/Services";
import Process from "@/components/Process";
import { HomeCTA } from "@/components/HomeSections";

export const metadata: Metadata = { title: "Services", description: "Websites, apps and business systems, with fixed prices and clear contracts." };

export default function ServicesPage() {
  return (
    <>
      <Services />
      <Process />
      <HomeCTA />
      <Crossroads current="studio" />
    </>
  );
}
