import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import NewOrder from "@/components/admin/NewOrder";

export const metadata: Metadata = { title: "Create order" };

export default function Page() {
  return (
    <Screen>
      <NewOrder />
    </Screen>
  );
}
