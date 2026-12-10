import StoreScreen from "@/components/admin/Screen";
import Screen from "./Screen";

/** A page of our own store: first the HQ role must allow it, then it works like any store screen. */
export default function OwnScreen({ children }: { children: React.ReactNode }) {
  return (
    <Screen>
      <StoreScreen>{children}</StoreScreen>
    </Screen>
  );
}
