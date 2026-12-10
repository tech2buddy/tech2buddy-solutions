import type { Metadata } from "next";
import Screen from "@/components/hq/OwnScreen";
import Products from "@/components/admin/Products";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return (
    <Screen>
      <Products />
    </Screen>
  );
}
