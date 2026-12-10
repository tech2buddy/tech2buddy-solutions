import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Leads from "@/components/hq/Leads";

export const metadata: Metadata = { title: "Leads" };

export default function Page() {
  return (
    <Screen>
      <Leads />
    </Screen>
  );
}
