import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import BulkEdit from "@/components/admin/BulkEdit";

export const metadata: Metadata = { title: "Bulk editor" };

export default function Page() {
  return (
    <Screen>
      <BulkEdit />
    </Screen>
  );
}
