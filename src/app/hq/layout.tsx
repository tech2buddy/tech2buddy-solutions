import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Smooth from "@/components/hq/Smooth";

// Tech2Buddy's own team only. It stays off the live site until it has its own login and address
// (hq.tech2buddy.co.za): build with HQ_PREVIEW=on to open it on a private test deployment.
export const metadata: Metadata = {
  title: { default: "HQ", template: "%s · Tech2Buddy HQ" },
  robots: { index: false, follow: false },
};

export default function HqLayout({ children }: LayoutProps<"/hq">) {
  if (process.env.NODE_ENV === "production" && process.env.HQ_PREVIEW !== "on") notFound();
  return (
    <div className="hq-root">
      <Smooth />
      {children}
    </div>
  );
}
