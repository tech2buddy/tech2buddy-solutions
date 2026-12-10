import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Launch from "@/components/hq/Launch";

export const metadata: Metadata = { title: "Before we open" };

export default function Page() {
  return (
    <Screen>
      <Launch />
    </Screen>
  );
}
