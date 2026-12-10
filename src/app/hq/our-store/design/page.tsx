import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Design from "@/components/admin/Design";

export const metadata: Metadata = { title: "Design" };

export default function Page() {
  return (
    <Screen>
      <Design />
    </Screen>
  );
}
