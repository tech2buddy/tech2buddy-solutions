import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import NewStore from "@/components/hq/NewStore";

export const metadata: Metadata = { title: "Add a store" };

export default function Page() {
  return (
    <Screen>
      <NewStore />
    </Screen>
  );
}
