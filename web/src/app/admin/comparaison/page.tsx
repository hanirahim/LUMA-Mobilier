import type { Metadata } from "next";
import { AdminComparison } from "@/components/pages/admin-comparison";

export const metadata: Metadata = { title: "Comparaison des prix" };

export default function Page() {
  return <AdminComparison />;
}
