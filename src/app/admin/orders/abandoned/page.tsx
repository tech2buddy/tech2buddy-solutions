import type { Metadata } from "next";
import Screen from "@/components/admin/Screen";
import Abandoned from "@/components/admin/Abandoned";

export const metadata: Metadata = { title: "Abandoned checkouts" };

export default function Page() {
  return (
    <Screen>
      <Abandoned />
    </Screen>
  );
}
