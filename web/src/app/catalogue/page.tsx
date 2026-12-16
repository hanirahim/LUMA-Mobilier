import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalogue } from "@/components/pages/catalogue";
import { categoryLabel } from "@/lib/format";
import type { CategoryId } from "@/lib/types";

const descriptions: Record<CategoryId, string> = {
  chaises: "Chaises LUMA en bois, cannage, velours et cuir, pour la salle à manger et la réception.",
  fauteuils: "Fauteuils LUMA bouclés, en velours ou en bois, pour le salon et le coin lecture.",
  tables: "Tables contemporaines françaises LUMA, pour manger, travailler et recevoir.",
  tabourets: "Tabourets contemporains LUMA, pour le comptoir, le salon et le bureau.",
  lits: "Lits et chevets LUMA, en bois massif ou tapissés, pour des chambres calmes et confortables.",
  matelas: "Matelas LUMA à ressorts ensachés, en latex ou à mémoire de forme.",
  canapes: "Canapés LUMA : canapés d'angle, deux et trois places et banquettes, pour le salon.",
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}): Promise<Metadata> {
  const { categorie } = await searchParams;
  const category = categorie && categorie in descriptions ? (categorie as CategoryId) : null;
  return {
    title: category ? categoryLabel[category] : "Mobilier contemporain français",
    description: category
      ? descriptions[category]
      : "Chaises, fauteuils, canapés, tabourets, tables, lits et matelas. Mobilier LUMA pour la maison et les projets professionnels.",
  };
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[40vh]" />}>
      <Catalogue />
    </Suspense>
  );
}
