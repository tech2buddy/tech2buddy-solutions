import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import System from "@/components/hq/System";

export const metadata: Metadata = { title: "System" };

export default function Page() {
  return (
    <Screen>
      <System />
    </Screen>
  );
}
