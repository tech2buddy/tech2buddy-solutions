import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Features from "@/components/hq/Features";

export const metadata: Metadata = { title: "Features" };

export default function Page() {
  return (
    <Screen>
      <Features />
    </Screen>
  );
}
