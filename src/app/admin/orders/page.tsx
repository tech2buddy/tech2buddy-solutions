import type { Metadata } from "next";
import Screen from "@/components/admin/Screen";
import Orders from "@/components/admin/Orders";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return (
    <Screen>
      <Orders />
    </Screen>
  );
}
