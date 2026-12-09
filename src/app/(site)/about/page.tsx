import Crossroads from "@/components/Crossroads";
import type { Metadata } from "next";
import About from "@/components/About";

export const metadata: Metadata = {
  title: "About",
  description: "How Tech2Buddy grew from a varsity tech store into a South African software studio, who runs it and where it's going.",
};

export default function AboutPage() {
  return (
    <>
      <About />
      <Crossroads current="about" />
    </>
  );
}
