import type { Metadata } from "next";
import { AdminEurope } from "@/components/pages/admin-europe";

export const metadata: Metadata = { title: "Vendables en Europe" };

export default function Page() {
  return <AdminEurope />;
}
