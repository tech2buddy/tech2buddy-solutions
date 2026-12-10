import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Team from "@/components/hq/Team";

export const metadata: Metadata = { title: "Team" };

export default function Page() {
  return (
    <Screen>
      <Team />
    </Screen>
  );
}
