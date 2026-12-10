import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Home from "@/components/admin/Home";

export const metadata: Metadata = { title: { absolute: "Our store · Tech2Buddy HQ" } };

export default function Page() {
  return (
    <Screen>
      <Home />
    </Screen>
  );
}
