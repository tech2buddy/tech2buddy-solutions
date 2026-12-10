import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Reports from "@/components/admin/Reports";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return (
    <Screen>
      <Reports />
    </Screen>
  );
}
