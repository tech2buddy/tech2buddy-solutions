import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import GiftCards from "@/components/admin/GiftCards";

export const metadata: Metadata = { title: "Gift cards" };

export default function Page() {
  return (
    <Screen>
      <GiftCards />
    </Screen>
  );
}
