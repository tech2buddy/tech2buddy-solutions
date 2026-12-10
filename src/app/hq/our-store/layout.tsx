import AdminShell from "@/components/admin/AdminShell";

/** Tech2Buddy's own store, run from HQ with the same tools our clients get. */
export default function OurStoreLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell ours>{children}</AdminShell>;
}
