import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Payouts from "@/components/admin/Payouts";

export const metadata: Metadata = { title: "Payouts" };

export default function Page() {
  return (
    <Screen>
      <Payouts />
    </Screen>
  );
}
