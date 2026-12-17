import type { Metadata } from "next";
import { AdminProposals } from "@/components/pages/admin-proposals";

export const metadata: Metadata = { title: "Propositions" };

export default function Page() {
  return <AdminProposals />;
}
