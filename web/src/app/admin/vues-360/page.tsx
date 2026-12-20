import type { Metadata } from "next";
import { AdminViews360 } from "@/components/pages/admin-views360";

export const metadata: Metadata = { title: "Vues 360°" };

export default function Page() {
  return <AdminViews360 />;
}
