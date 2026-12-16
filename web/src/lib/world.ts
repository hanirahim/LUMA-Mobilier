import type { Product } from "./types";

export type StyleId = "minimaliste" | "naturel" | "contemporain" | "elegant" | "chaleureux";

export const styles: { id: StyleId; label: string }[] = [
  { id: "minimaliste", label: "Minimaliste" },
  { id: "naturel", label: "Naturel" },
  { id: "contemporain", label: "Contemporain" },
  { id: "elegant", label: "Élégant" },
  { id: "chaleureux", label: "Chaleureux" },
];

export function stylesOf(product: Product): StyleId[] {
  const found = new Set<StyleId>(["contemporain"]);
  if (product.materials.some((item) => /bois|chêne|chene|noyer|rotin|lin|hêtre|hetre/i.test(item))) found.add("naturel");
  if (product.materials.some((item) => /velours|boucl|cuir|tissu/i.test(item))) found.add("chaleureux");
  if (product.price >= 1500) found.add("elegant");
  if (product.colors.some((item) => item.name === "Noir")) found.add("minimaliste");
  return [...found];
}

/** Rooms composed with real pieces of the catalogue; the photo comes from one of them. */
export const scenes: {
  slug: string;
  title: string;
  room: string;
  line: string;
  cover: { id: string; image: number };
  items: { id: string; quantity: number }[];
}[] = [
  {
    slug: "salle-a-manger",
    title: "Salle à manger cannage",
    room: "Salle à manger",
    line: "Quatre chaises en cannage et deux fauteuils en bout de table.",
    cover: { id: "chaise-cannage-lin", image: 4 },
    items: [
      { id: "chaise-cannage-lin", quantity: 4 },
      { id: "fauteuil-repas-noyer", quantity: 2 },
    ],
  },
  {
    slug: "salon",
    title: "Salon douceur",
    room: "Salon",
    line: "Un canapé d'angle gris et un fauteuil bouclé.",
    cover: { id: "canape-angle-gris", image: 1 },
    items: [
      { id: "canape-angle-gris", quantity: 1 },
      { id: "fauteuil-agneau", quantity: 1 },
    ],
  },
  {
    slug: "terrasse",
    title: "Terrasse tressée",
    room: "Extérieur",
    line: "Un salon de jardin en corde tressée, pour les soirs d'été.",
    cover: { id: "canape-jardin-corde", image: 1 },
    items: [{ id: "canape-jardin-corde", quantity: 1 }],
  },
  {
    slug: "comptoir",
    title: "Comptoir en bois",
    room: "Cuisine",
    line: "Trois tabourets de bar en bois autour de l'îlot.",
    cover: { id: "tabouret-vintage-bois", image: 1 },
    items: [{ id: "tabouret-vintage-bois", quantity: 3 }],
  },
  {
    slug: "reception",
    title: "Réception et mariage",
    room: "Événement",
    line: "Vingt chaises en bois et un canapé courbe pour les mariés.",
    cover: { id: "chaise-rotin-retro", image: 2 },
    items: [
      { id: "chaise-rotin-retro", quantity: 20 },
      { id: "canape-courbe-vert", quantity: 1 },
    ],
  },
];

/** The photo of a scene, taken from the product it names. */
export function sceneImage(scene: (typeof scenes)[number], products: Product[]) {
  const product = products.find((item) => item.id === scene.cover.id);
  return product?.images[scene.cover.image] ?? product?.images[0] ?? "";
}

export const stories = [
  {
    slug: "lumiere-du-soir",
    title: "La lumière du soir",
    theme: "Décoration",
    text: "Une table ronde, des chaises qui se parlent, et assez d'espace pour que la pièce respire. C'est souvent là que commence un intérieur LUMA.",
  },
  {
    slug: "choisir-une-chaise",
    title: "Choisir une chaise",
    theme: "Guide d'achat",
    text: "Regardez la hauteur du dossier, la matière sous la main, et le temps que vous passez à table. Une bonne chaise se fait oublier, puis se fait remarquer.",
  },
  {
    slug: "matieres-qui-vivent",
    title: "Des matières qui vivent",
    theme: "Tendances",
    text: "Chêne, lin, velours, bouclé. Rien qui brille trop fort. Tout ce qui se patine et reste beau après les années.",
  },
];

export const serviceFaq = [
  { q: "Livraison", a: "En France métropolitaine. L'atelier livre en 5 à 10 jours, l'express en 2 à 4 jours. Offerte dès 800 € pour la livraison atelier." },
  { q: "Paiement", a: "Carte bancaire ou virement. Le numéro complet de la carte n'est pas enregistré." },
  { q: "Retours", a: "14 jours pour changer d'avis, pièce non utilisée, dans son emballage. L'atelier organise l'enlèvement." },
  { q: "Garantie", a: "Deux ans sur la structure. Les tissus et les bois se patinent, ils ne sont pas couverts comme un défaut." },
  { q: "Entretien", a: "Un chiffon doux, de l'eau claire. Pas de solvant. Le bois aime une huile de temps en temps." },
  { q: "Disponibilité", a: "En stock, la pièce part de l'atelier. Sur commande, le délai est indiqué au devis." },
  { q: "Commandes professionnelles", a: "Restaurants, hôtels, bureaux, architectes : écrivez à LUMA PRO. Nous répondons avec une proposition claire." },
];

export function ratingOf(reviews: { rating: number }[]) {
  if (!reviews.length) return 0;
  return Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10;
}
