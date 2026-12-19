import type { Metadata } from "next";
import { AdminReliability } from "@/components/pages/admin-reliability";

export const metadata: Metadata = { title: "Fiabilité fournisseurs" };

export default function Page() {
  return <AdminReliability />;
}
