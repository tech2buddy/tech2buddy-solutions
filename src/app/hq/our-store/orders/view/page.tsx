import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import OrderView from "@/components/admin/OrderView";

export const metadata: Metadata = { title: "Order" };

export default function Page() {
  return (
    <Screen>
      <OrderView />
    </Screen>
  );
}
