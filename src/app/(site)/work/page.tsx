import Crossroads from "@/components/Crossroads";
import type { Metadata } from "next";
import Work from "@/components/Work";
import { HomeCTA } from "@/components/HomeSections";

export const metadata: Metadata = { title: "Work", description: "Projects we've worked on, and the companies we work with." };

export default function WorkPage() {
  return (
    <>
      <Work />
      <HomeCTA />
      <Crossroads current="work" />
    </>
  );
}
