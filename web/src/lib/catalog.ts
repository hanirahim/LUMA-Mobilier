import type { CategoryId, CollectionId, Product, ProductColor } from "./types";

/** Order in which the shop shows its departments. */
export const categoryOrder: CategoryId[] = ["chaises", "fauteuils", "canapes", "tabourets", "tables", "lits", "matelas"];

export const categoryIntro: Record<CategoryId, string> = {
  chaises: "Pour la table du quotidien comme pour les grands repas.",
  fauteuils: "Une assise profonde, pour lire, recevoir, se poser.",
  canapes: "La pièce maîtresse du salon.",
  tabourets: "Pour l'îlot, le comptoir ou le bar.",
  tables: "Le cœur de la pièce.",
  lits: "Des chambres qui respirent.",
  matelas: "Ressorts ensachés, latex, mémoire de forme : le confort de la nuit.",
};

export type Collection = {
  id: CollectionId;
  name: string;
  line: string;
  description: string;
};

/** Three collections, so that pieces that look alike are shown together. */
export const collections: Collection[] = [
  {
    id: "bois-nature",
    name: "Bois & nature",
    line: "Bois massif, cannage, rotin et tons naturels.",
    description: "Des pièces en bois clair ou foncé, du cannage et des fibres tressées. Une maison chaleureuse, simple, qui vieillit bien.",
  },
  {
    id: "douceur-couleur",
    name: "Douceur & couleur",
    line: "Bouclé, velours, tissus doux et couleurs franches.",
    description: "Des assises enveloppantes, des tissus doux au toucher, et quelques couleurs pour réveiller le salon.",
  },
  {
    id: "reception",
    name: "Réception",
    line: "Mariages, restaurants, salles qui reçoivent.",
    description: "Chaises empilables, assises dorées, canapés courbes. Le mobilier des grandes tablées et des jours de fête, aussi à la pièce.",
  },
];

export function collectionOf(product: Product): CollectionId {
  if (product.collection) return product.collection;
  const text = `${product.name} ${product.materials.join(" ")}`.toLowerCase();
  if (/velours|boucl|agneau|tissu|cuir/.test(text) && !/bois massif|rotin|cannage/.test(text)) return "douceur-couleur";
  return "bois-nature";
}

/** Departments that hold at least one piece, in shop order. */
export function categoriesInUse(products: Product[]): CategoryId[] {
  const used = new Set(products.map((product) => product.category));
  return categoryOrder.filter((id) => used.has(id));
}

export type ColorFamily = "bois" | "neutres" | "couleurs";

export const colorFamilies: { id: ColorFamily; label: string; swatch: string }[] = [
  { id: "neutres", label: "Blanc, crème, gris, noir", swatch: "linear-gradient(135deg,#F4F2EE 0 33%,#9A9A96 33% 66%,#1F1F1F 66%)" },
  { id: "bois", label: "Bois et tons chauds", swatch: "linear-gradient(135deg,#C8A27A 0 33%,#9A5B32 33% 66%,#6B4A33 66%)" },
  { id: "couleurs", label: "Couleurs", swatch: "linear-gradient(135deg,#D1A43C 0 25%,#1F6B52 25% 50%,#1E8A8A 50% 75%,#B5652E 75%)" },
];

const woodTones = /noyer|chêne|chene|bois|cognac|marron|doré|dore|naturel/i;
const neutralTones = /blanc|crème|creme|gris|noir|ardoise|ivoire|beige/i;

export function familyOf(color: ProductColor): ColorFamily {
  if (woodTones.test(color.name)) return "bois";
  if (neutralTones.test(color.name)) return "neutres";
  return "couleurs";
}

export function familiesOf(product: Product): ColorFamily[] {
  return [...new Set(product.colors.map(familyOf))];
}
