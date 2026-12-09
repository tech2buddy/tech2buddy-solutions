import type { Metadata } from "next";
import Screen from "@/components/admin/Screen";
import ProductEdit from "@/components/admin/ProductEdit";

export const metadata: Metadata = { title: "Edit product" };

export default function Page() {
  return (
    <Screen>
      <ProductEdit />
    </Screen>
  );
}
