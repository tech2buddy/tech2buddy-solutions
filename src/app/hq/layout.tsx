import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Smooth from "@/components/admin/Smooth";
import { gate } from "@/lib/hq/gate";

// Tech2Buddy's own team only. Until it has real logins and its own address (hq.tech2buddy.co.za),
// the live site asks for HQ_PASSWORD first (src/proxy.ts). Without that password set, HQ isn't built at all.
export const metadata: Metadata = {
  title: { default: "HQ", template: "%s · Tech2Buddy HQ" },
  robots: { index: false, follow: false },
};

export default function HqLayout({ children }: LayoutProps<"/hq">) {
  if (process.env.NODE_ENV === "production" && gate(process.env.HQ_PASSWORD, null) === "closed") notFound();
  return (
    <div className="panel-root">
      <Smooth />
      {children}
    </div>
  );
}
