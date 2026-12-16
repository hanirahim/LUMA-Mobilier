import type { Metadata } from "next";
import { AdminLinks } from "@/components/pages/admin";

export const metadata: Metadata = { title: "Liens produits" };

export default function Page() {
  return <AdminLinks />;
}
