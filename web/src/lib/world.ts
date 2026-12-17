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
    slug: "salon-douceur",
    title: "Salon douceur",
    room: "Salon",
    line: "Un canapé courbe crème et un fauteuil bouclé, pour un salon tout en rondeur.",
    cover: { id: "prd_ddb256c9", image: 1 },
    items: [
      { id: "prd_ddb256c9", quantity: 1 },
      { id: "prd_29f57328", quantity: 1 },
    ],
  },
  {
    slug: "salon-cognac",
    title: "Salon cuir cognac",
    room: "Salon",
    line: "Un grand canapé en cuir et un fauteuil bois et cuir, chaleureux comme un club.",
    cover: { id: "prd_ec893d7d", image: 1 },
    items: [
      { id: "prd_ec893d7d", quantity: 1 },
      { id: "prd_32af3d8d", quantity: 1 },
    ],
  },
  {
    slug: "chambre-chene",
    title: "Chambre en chêne",
    room: "Chambre",
    line: "Un lit en chêne blanc massif et un matelas hybride, pour des nuits simples et douces.",
    cover: { id: "prd_4ca11a2e", image: 0 },
    items: [
      { id: "prd_4ca11a2e", quantity: 1 },
      { id: "prd_69280040", quantity: 1 },
    ],
  },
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
    slug: "salon-velours",
    title: "Salon velours vert",
    room: "Salon",
    line: "Un canapé en velours vert profond et un fauteuil orange pour réveiller la pièce.",
    cover: { id: "prd_e8a27b11", image: 0 },
    items: [
      { id: "prd_e8a27b11", quantity: 1 },
      { id: "prd_d00711c7", quantity: 1 },
    ],
  },
  {
    slug: "reception",
    title: "Réception et mariage",
    room: "Événement",
    line: "Vingt chaises dorées et un canapé courbe pour les mariés.",
    cover: { id: "chaise-galbee-doree", image: 1 },
    items: [
      { id: "chaise-galbee-doree", quantity: 20 },
      { id: "prd_b61e0bb5", quantity: 1 },
    ],
  },
];

/** Scenes whose pieces are all still in the catalogue: a removed piece must not leave an empty room on the site. */
export function liveScenes(products: Product[]) {
  const ids = new Set(products.map((product) => product.id));
  return scenes.filter((scene) => ids.has(scene.cover.id) && scene.items.every((item) => ids.has(item.id)));
}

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
