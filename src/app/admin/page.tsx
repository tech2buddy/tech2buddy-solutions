import type { Metadata } from "next";
import Screen from "@/components/admin/Screen";
import Home from "@/components/admin/Home";

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return (
    <Screen>
      <Home />
    </Screen>
  );
}
