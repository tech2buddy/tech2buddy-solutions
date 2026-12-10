import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import Smooth from "@/components/admin/Smooth";

// Staff only: kept out of search engines. A real login comes with the database.
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin | Tech2Buddy" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="panel-root">
      <Smooth />
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
