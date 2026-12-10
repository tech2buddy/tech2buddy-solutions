import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Discounts from "@/components/admin/Discounts";

export const metadata: Metadata = { title: "Discounts" };

export default function Page() {
  return (
    <Screen>
      <Discounts />
    </Screen>
  );
}
