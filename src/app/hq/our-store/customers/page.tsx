import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Customers from "@/components/admin/Customers";

export const metadata: Metadata = { title: "Customers" };

export default function Page() {
  return (
    <Screen>
      <Customers />
    </Screen>
  );
}
