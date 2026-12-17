import type { CategoryId, Product } from "./types";

/** A photo of a catalogue piece, chosen by hand because it shows the piece in a real room. */
export type Pick = { id: string; image: number };

/** Photos for the top of the home page, best first. A pick whose piece has left the catalogue is skipped. */
export const heroPicks: Pick[] = [
  { id: "prd_ddb256c9", image: 1 },
  { id: "prd_ec893d7d", image: 1 },
  { id: "prd_4ca11a2e", image: 0 },
  { id: "prd_d00711c7", image: 1 },
  { id: "prd_e8a27b11", image: 0 },
  { id: "prd_b96bf028", image: 1 },
];

/** Cover photo of each department, best first. */
export const categoryPicks: Partial<Record<CategoryId, Pick[]>> = {
  canapes: [{ id: "prd_b96bf028", image: 1 }, { id: "prd_0b0774f8", image: 1 }],
  fauteuils: [{ id: "prd_d00711c7", image: 1 }, { id: "prd_32af3d8d", image: 0 }],
  chaises: [{ id: "prd_16e25707", image: 0 }, { id: "prd_48a36f04", image: 0 }],
  lits: [{ id: "prd_2e26e534", image: 2 }, { id: "prd_4ca11a2e", image: 0 }],
  matelas: [{ id: "prd_d4167d9d", image: 2 }, { id: "prd_69280040", image: 2 }],
};

/** Cover photo of each collection, best first; else the collection's first piece with a room photo. */
export const collectionPicks: Record<string, Pick[]> = {
  "bois-nature": [{ id: "prd_32af3d8d", image: 0 }, { id: "chaise-cannage-lin", image: 4 }],
  "douceur-couleur": [{ id: "prd_b61e0bb5", image: 0 }, { id: "prd_e8a27b11", image: 0 }],
};

/** Rooms of the house, each gathering the departments that furnish it. */
export const rooms: { id: string; name: string; line: string; categories: CategoryId[]; picks: Pick[] }[] = [
  {
    id: "salon",
    name: "Le salon",
    line: "Canapés courbes, fauteuils enveloppants, cuir, bouclé et velours.",
    categories: ["canapes", "fauteuils"],
    picks: [{ id: "prd_e8a27b11", image: 0 }, { id: "prd_ddb256c9", image: 1 }],
  },
  {
    id: "chambre",
    name: "La chambre",
    line: "Lits en bois massif, têtes de lit douces et matelas qui soutiennent.",
    categories: ["lits", "matelas"],
    picks: [{ id: "prd_b55098f8", image: 3 }, { id: "prd_b69fe76f", image: 0 }, { id: "prd_4ca11a2e", image: 0 }],
  },
  {
    id: "salle-a-manger",
    name: "La salle à manger",
    line: "Chaises en bois, en cuir ou en velours, pour les repas qui durent.",
    categories: ["chaises", "tables", "tabourets"],
    picks: [{ id: "chaise-cannage-lin", image: 4 }, { id: "prd_48a36f04", image: 0 }],
  },
];

/** First pick still in the catalogue, else the first photo of the fallback pieces. */
export function pickPhoto(products: Product[], picks: Pick[], fallback: Product[] = []): { src: string; product: Product } | null {
  for (const pick of picks) {
    const product = products.find((item) => item.id === pick.id);
    const src = product?.images[pick.image] ?? product?.images[0];
    if (product && src) return { src, product };
  }
  const product = fallback.find((item) => item.images[0]);
  return product ? { src: product.images[0], product } : null;
}

/** Every pick still in the catalogue, without the same piece twice. */
export function pickPhotos(products: Product[], picks: Pick[]) {
  const seen = new Set<string>();
  return picks.flatMap((pick) => {
    const product = products.find((item) => item.id === pick.id);
    const src = product?.images[pick.image] ?? product?.images[0];
    if (!product || !src || seen.has(product.id)) return [];
    seen.add(product.id);
    return [{ src, product }];
  });
}

export function lowestPrice(products: Product[]) {
  return products.reduce((low, product) => (product.price > 0 && product.price < low ? product.price : low), Infinity);
}
