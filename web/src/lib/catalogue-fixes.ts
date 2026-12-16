import type { Product, ProductColor } from "./types";

/**
 * Corrections found by comparing every piece with its Alibaba listing (16/12/2026).
 * - `colorImages`: the photo of each Alibaba variant, by colour name (swatch, and the colour check of an order).
 * - `size`: the one size LUMA sells when Alibaba offers several, written on the page as « Taille vendue ».
 * - `dimensions`: the measures of the size sold that the page did not have.
 * Applied once to the pieces already stored (FIXES_VERSION in firebase-store) and to the seed.
 */
type Fix = {
  colorImages?: Record<string, string>;
  size?: string;
  dimensions?: Product["dimensions"];
};

const kf = (name: string) => `https://sc04.alicdn.com/kf/${name}`;

export const catalogueFixes: Record<string, Fix> = {
  // Coloris : photo de la variante Alibaba.
  prd_b951ceaf: {
    colorImages: {
      "Vert kaki": kf("Hd1a0bcbf3c684f8e96ebafe2ea326bb8N.jpg"),
      "Bleu ciel": kf("H08b8f3d611d44b4e916589f0df055288E.jpg"),
      Rouge: kf("H6664351711594022b12945ace46b995fr.jpg"),
      Blanc: kf("H2d66d3f430094cc988feece51e739349M.jpg"),
      Noir: kf("H8ed13eec7c9c4fd8b0612d29a8355232k.jpg"),
      Chamois: kf("H1da8eb8d296146b098542a57e886426ef.jpg"),
    },
  },
  prd_ec186978: {
    colorImages: {
      "Vert olive": kf("H5bf3180fa4f0445b84009c5e696d161cp.png"),
      Jaune: kf("H1945bb42eef44ec1b1c727a5379f4199m.png"),
      Beige: kf("Hd1f1a2c52dbb4cdd8183520d490684faL.png"),
    },
  },
  prd_b50ecea0: {
    colorImages: {
      Gris: kf("HTB117LVq1uSBuNjSsplq6ze8pXaU.jpg"),
      Jaune: kf("HTB1j4bcftknBKNjSZKPq6x6OFXaa.jpg"),
      "Bleu ciel": kf("HTB1.CaQiOCYBuNkSnaVq6AMsVXar.jpg"),
    },
  },
  // Alibaba montre la même photo pour Vert et Rouille.
  prd_efa8eeb2: {
    colorImages: { Rouille: kf("H3b2389fa46d24fb88c3cbbe406cafe4bk.png"), Vert: kf("H3b2389fa46d24fb88c3cbbe406cafe4bk.png") },
  },
  prd_23649e19: { colorImages: { Beige: kf("Hefb22b6f0d1548aa804e0e5168630bff6.png") } },
  prd_bd59df17: { colorImages: { "Blanc cassé": kf("Hed44c0826cbe4e998554121b25506f82Q.jpg") } },
  prd_aa5ee653: { colorImages: { Turquoise: kf("H1a715ac6b66846efa63f2788fc15cb03j.png") } },
  prd_6f65dff3: { colorImages: { "Taupe et brun": kf("He631bf14f1334ce6b8ad5b98acd5f1b7x.jpg") } },

  // Tailles : Alibaba en propose plusieurs, LUMA en vend une.
  prd_ebbdc7b8: { size: "210 × 87 × 70 cm" },
  prd_2f601a13: { size: "210 × 90 × 70 cm" },
  prd_06dddc3d: { size: "360 × 163 × 70 cm", colorImages: { Blanc: kf("H5d2fd15f1a754d39bf2f479f3c4c39bfP.jpg") } },
  prd_dc723602: { size: "Deux places, 201 × 100 × 70 cm" },
  prd_b1b18477: { size: "Trois places, 280 cm de long", dimensions: { largeur: 280, hauteur: 0, profondeur: 0 } },
  "canape-cannage-chene": { size: "Trois places, 200 × 100 × 64 cm" },
  "table-ronde-geometrique": { size: "Ø 120 cm, hauteur 75 cm" },
  "console-sculptee": { size: "120 × 25 × 75 cm" },
  "lit-boucle-cintre": { size: "Queen, 188 × 234 × 122 cm" },
  "lit-heveas-noyer": { size: "Pour matelas 180 × 200 cm" },
  "lit-bois-massif": { size: "Pour matelas 180 × 200 cm" },
  "lit-coffre-riz": { size: "1800 (couchage de 180 cm)" },
  "matelas-latex-memoire": { size: "180 × 200 cm, 22 cm d'épaisseur", dimensions: { largeur: 180, hauteur: 22, profondeur: 200 } },
  "matelas-hybride-roule": { size: "180 × 200 cm, 30 cm d'épaisseur", dimensions: { largeur: 180, hauteur: 30, profondeur: 200 } },
};

function withColorImages(colors: ProductColor[], images: Record<string, string>) {
  return colors.map((color) => (images[color.name] && !color.image ? { ...color, image: images[color.name] } : color));
}

export function withFixes(product: Product): Product {
  const fix = catalogueFixes[product.id];
  if (!fix) return product;
  let next = { ...product };
  if (fix.colorImages) next.colors = withColorImages(product.colors, fix.colorImages);
  if (fix.dimensions) {
    // Only the measures the page did not have.
    const current = product.dimensions;
    next.dimensions = {
      largeur: current.largeur || fix.dimensions.largeur,
      hauteur: current.hauteur || fix.dimensions.hauteur,
      profondeur: current.profondeur || fix.dimensions.profondeur,
    };
  }
  if (fix.size) {
    // The listing of every Alibaba size (« Taille ») gives way to the one size sold.
    const specs = (product.specs ?? []).filter((spec) => spec.name !== "Taille" && spec.name !== "Taille vendue");
    next = { ...next, specs: [{ name: "Taille vendue", value: fix.size }, ...specs] };
  }
  return next;
}
