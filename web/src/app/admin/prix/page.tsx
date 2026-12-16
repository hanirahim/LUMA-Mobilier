import type { Metadata } from "next";
import { AdminPricing } from "@/components/pages/admin-pricing";

export const metadata: Metadata = { title: "Prix et frais" };

export default function Page() {
  return <AdminPricing />;
}
