import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Support from "@/components/hq/Support";

export const metadata: Metadata = { title: "Support" };

export default function Page() {
  return (
    <Screen>
      <Support />
    </Screen>
  );
}
