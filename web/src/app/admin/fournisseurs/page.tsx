import type { Metadata } from "next";
import { AdminSuppliers } from "@/components/pages/admin-suppliers";

export const metadata: Metadata = { title: "Fournisseurs" };

export default function Page() {
  return <AdminSuppliers />;
}
