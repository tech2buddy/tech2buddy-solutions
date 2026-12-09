import Hero from "@/components/Hero";
import ClientMarquee from "@/components/ClientMarquee";
import { Paths, FeaturedWork, Promises, HomeCTA } from "@/components/HomeSections";

export default function Home() {
  return (
    <>
      <Hero />
      <ClientMarquee />
      <Paths />
      <FeaturedWork />
      <Promises />
      <HomeCTA />
    </>
  );
}
