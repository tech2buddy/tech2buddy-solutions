import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Stores from "@/components/hq/Stores";

export const metadata: Metadata = { title: "Stores" };

export default function Page() {
  return (
    <Screen>
      <Stores />
    </Screen>
  );
}
