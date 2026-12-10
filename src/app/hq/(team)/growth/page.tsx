import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Growth from "@/components/hq/Growth";

export const metadata: Metadata = { title: "Growth" };

export default function Page() {
  return (
    <Screen>
      <Growth />
    </Screen>
  );
}
