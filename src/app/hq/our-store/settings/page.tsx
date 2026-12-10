import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Settings from "@/components/admin/Settings";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <Screen>
      <Settings />
    </Screen>
  );
}
