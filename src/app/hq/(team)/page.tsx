import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Home from "@/components/hq/Home";

export const metadata: Metadata = { title: { absolute: "Tech2Buddy HQ" } };

export default function Page() {
  return (
    <Screen>
      <Home />
    </Screen>
  );
}
