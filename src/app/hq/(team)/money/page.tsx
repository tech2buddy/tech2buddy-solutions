import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Money from "@/components/hq/Money";

export const metadata: Metadata = { title: "Money" };

export default function Page() {
  return (
    <Screen>
      <Money />
    </Screen>
  );
}
