import type { Metadata } from "next";
import Proposal from "@/components/Proposal";

export const metadata: Metadata = { title: "Start a project", description: "Tell us what you're building. We reply within 24 hours." };

export default function ContactPage() {
  return <Proposal />;
}
