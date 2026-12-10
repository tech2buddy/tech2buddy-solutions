import type { Metadata } from "next";
import Smooth from "@/components/admin/Smooth";

// Tech2Buddy's own team only. Until it has real logins and its own address (hq.tech2buddy.co.za),
// the live site asks for a PIN first (src/proxy.ts).
export const metadata: Metadata = {
  title: { default: "HQ", template: "%s · Tech2Buddy HQ" },
  robots: { index: false, follow: false },
};

export default function HqLayout({ children }: LayoutProps<"/hq">) {
  return (
    <div className="panel-root">
      <Smooth />
      {children}
    </div>
  );
}
