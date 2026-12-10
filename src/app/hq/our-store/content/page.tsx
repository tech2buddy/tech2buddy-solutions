import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Content from "@/components/admin/Content";

export const metadata: Metadata = { title: "Content" };

export default function Page() {
  return (
    <Screen>
      <Content />
    </Screen>
  );
}
