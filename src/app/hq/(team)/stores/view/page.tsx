import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import StoreView from "@/components/hq/StoreView";

export const metadata: Metadata = { title: "Store" };

export default function Page() {
  return (
    <Screen>
      <StoreView />
    </Screen>
  );
}
