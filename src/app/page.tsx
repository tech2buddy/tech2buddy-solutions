import Hero from "@/components/Hero";
import { Paths, FeaturedWork, Promises, HomeCTA } from "@/components/HomeSections";

export default function Home() {
  return (
    <>
      <Hero />
      <Paths />
      <FeaturedWork />
      <Promises />
      <HomeCTA />
    </>
  );
}
