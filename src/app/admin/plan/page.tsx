import type { Metadata } from "next";
import Screen from "@/components/admin/Screen";
import PlanPage from "@/components/admin/Plan";

export const metadata: Metadata = { title: "Plan" };

export default function Page() {
  return (
    <Screen>
      <PlanPage />
    </Screen>
  );
}
