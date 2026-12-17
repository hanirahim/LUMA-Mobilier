import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CollectionPage } from "@/components/pages/experience";
import { collections } from "@/lib/catalog";

const titles: Record<string, string> = Object.fromEntries(collections.map((item) => [item.id, `${item.name} — collection LUMA`]));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return {
    title: titles[id] ?? "Collection",
    description: collections.find((item) => item.id === id)?.line ?? "Mobilier LUMA : chaises, fauteuils, canapés, lits et matelas.",
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!titles[id]) {
    // Old collection links (living, dining…) lead to the shop.
    if (["living", "dining", "comfort", "event"].includes(id)) redirect("/catalogue");
    notFound();
  }
  return <CollectionPage id={id} />;
}
