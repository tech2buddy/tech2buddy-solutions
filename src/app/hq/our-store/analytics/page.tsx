import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Analytics from "@/components/admin/Analytics";

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return (
    <Screen>
      <Analytics />
    </Screen>
  );
}
