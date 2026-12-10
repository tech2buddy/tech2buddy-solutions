import type { Metadata } from "next";
import Screen from "@/components/hq/Screen";
import Messages from "@/components/hq/Messages";

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return (
    <Screen>
      <Messages />
    </Screen>
  );
}
