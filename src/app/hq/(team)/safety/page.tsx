import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Safety from "@/components/hq/Safety";

export const metadata: Metadata = { title: "Safety" };

export default function Page() {
  return (
    <Screen>
      <Safety />
    </Screen>
  );
}
